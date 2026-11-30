// Multi-step business operations. Each runs in a single transaction, validates its input,
// derives server-controlled values itself (ids of the actor, totals, numbers) and never trusts
// tenant or identity data from the request body.
const crypto = require('crypto');
const Joi = require('joi');
const pool = require('../db/pool');
const { withTransaction } = require('../db/pool');
const { validate } = require('../middleware/validate');
const { notFound, conflict, forbidden, unprocessable, badRequest } = require('../utils/AppError');
const { newId, today } = require('../utils/helpers');
const { nextNumber } = require('../utils/numbering');
const { logActivity } = require('./activity');
const billing = require('./billing');
const { hashPassword } = require('./auth');
const { registry } = require('../resources');

const ID = Joi.string().pattern(/^[A-Za-z0-9_-]{1,40}$/);
const DATE = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}/);
const URLISH = Joi.string().max(500).pattern(/^(https?:\/\/|\/|data:image\/)/i);

const tempPassword = () => `${crypto.randomBytes(9).toString('base64url')}#1`;
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');

async function mustExist(conn, table, id, organizationId, field = 'id') {
  const [rows] = await conn.query(`SELECT * FROM ${table} WHERE id = ? AND organization_id = ? LIMIT 1`, [
    id,
    organizationId,
  ]);
  if (!rows[0]) {
    throw unprocessable(`${field} does not reference an existing record`, 'INVALID_REFERENCE', [
      { field, message: 'does not reference an existing record' },
    ]);
  }
  return rows[0];
}

// ---- Enquiry -> admission ----------------------------------------------------------------------
const convertSchema = Joi.object({
  id: ID.optional(), // optional client-chosen id for the new student
  courseId: ID.required(),
  batchId: ID.allow(null, '').optional(),
  admissionFee: Joi.number().min(0).max(1e9).default(0),
  paymentMethod: Joi.string().valid('cash', 'upi', 'bank_transfer', 'card', 'other').default('cash'),
  transactionRef: Joi.string().max(100).allow('', null).optional(),
});

async function convertEnquiry(user, enquiryId, body) {
  const input = validate(convertSchema, body);
  const studentId = await withTransaction(async (conn) => {
    const [rows] = await conn.query('SELECT * FROM enquiries WHERE id = ? AND organization_id = ? FOR UPDATE', [
      enquiryId,
      user.organizationId,
    ]);
    const enquiry = rows[0];
    if (!enquiry) throw notFound('Enquiry not found');
    if (enquiry.status === 'converted' || enquiry.converted_student_id) {
      throw conflict('This enquiry has already been converted', 'ALREADY_CONVERTED');
    }
    const course = await mustExist(conn, 'courses', input.courseId, user.organizationId, 'courseId');
    if (input.batchId) await mustExist(conn, 'batches', input.batchId, user.organizationId, 'batchId');

    const id = input.id || newId();
    const code = await nextNumber(conn, user.organizationId, 'student');
    await conn.query(
      `INSERT INTO students
         (id, organization_id, student_code, full_name, email, phone, enrolled_course_id, enrolled_batch_id,
          admission_date, admission_status, status, purpose_of_joining)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'enrolled', 'active', ?)`,
      [
        id,
        user.organizationId,
        code,
        enquiry.name,
        enquiry.email || `${slug(enquiry.name) || 'student'}.${code.toLowerCase()}@student.invalid`,
        enquiry.phone,
        course.id,
        input.batchId || null,
        today(),
        enquiry.notes ? String(enquiry.notes).slice(0, 500) : null,
      ]
    );
    const invoice = await billing.insertTuitionInvoice(conn, user, id, course);
    if (input.admissionFee > 0) {
      await billing.insertPayment(conn, user, {
        invoiceId: invoice.id,
        amount: input.admissionFee,
        paymentMethod: input.paymentMethod,
        transactionReference: input.transactionRef || 'ADMISSION-TOKEN',
        notes: 'Initial admission fee payment',
        collectedBy: 'Admissions Office',
      });
    }
    await conn.query(
      "UPDATE enquiries SET status = 'converted', converted_student_id = ? WHERE id = ? AND organization_id = ?",
      [id, enquiryId, user.organizationId]
    );
    await logActivity(conn, user, 'Enquiry Converted to Admission', 'student', id, {
      studentName: enquiry.name,
      studentId: code,
      course: course.title,
    });
    return id;
  });
  return registry.students.findOne({ ...user, role: 'super_admin' }, studentId);
}

// ---- Attendance ---------------------------------------------------------------------------------
const attendanceSchema = Joi.object({
  batchId: ID.required(),
  date: DATE.required(),
  records: Joi.array()
    .items(
      Joi.object({
        studentId: ID.required(),
        status: Joi.string().valid('present', 'absent', 'late', 'leave').required(),
        remarks: Joi.string().max(255).allow('', null).optional(),
      })
    )
    .min(1)
    .max(500)
    .required(),
});

async function markAttendance(user, body) {
  const input = validate(attendanceSchema, body);
  const date = input.date.slice(0, 10);
  const unique = new Map(input.records.map((r) => [r.studentId, r])); // last one wins
  return withTransaction(async (conn) => {
    await mustExist(conn, 'batches', input.batchId, user.organizationId, 'batchId');
    const ids = [...unique.keys()];
    const [found] = await conn.query('SELECT id FROM students WHERE organization_id = ? AND id IN (?)', [
      user.organizationId,
      ids,
    ]);
    if (found.length !== ids.length) {
      throw unprocessable('One or more students do not exist', 'INVALID_REFERENCE', [
        { field: 'records', message: 'unknown studentId' },
      ]);
    }
    const values = [...unique.values()].map((r) => [
      newId(),
      user.organizationId,
      input.batchId,
      r.studentId,
      date,
      r.status,
      r.remarks || null,
      user.id,
    ]);
    await conn.query(
      `INSERT INTO attendance (id, organization_id, batch_id, student_id, date, status, remarks, recorded_by)
       VALUES ? ON DUPLICATE KEY UPDATE status = VALUES(status), remarks = VALUES(remarks), recorded_by = VALUES(recorded_by)`,
      [values]
    );
    await logActivity(conn, user, 'Attendance Marked', 'attendance', input.batchId, { date, count: values.length });
    return { batchId: input.batchId, date, count: values.length };
  });
}

// ---- Exam results ---------------------------------------------------------------------------------
const resultSchema = Joi.object({
  studentId: ID.required(),
  marksObtained: Joi.number().min(0).max(100000).required(),
  remarks: Joi.string().max(255).allow('', null).optional(),
});

async function recordExamResult(user, examinationId, body) {
  const input = validate(resultSchema, body);
  const id = await withTransaction(async (conn) => {
    const exam = await mustExist(conn, 'examinations', examinationId, user.organizationId, 'examinationId');
    await mustExist(conn, 'students', input.studentId, user.organizationId, 'studentId');
    if (input.marksObtained > exam.total_marks) {
      throw unprocessable(`Marks cannot exceed the total marks (${exam.total_marks})`, 'MARKS_EXCEED_TOTAL', [
        { field: 'marksObtained', message: `must not exceed ${exam.total_marks}` },
      ]);
    }
    const percentage = Math.round((input.marksObtained / (exam.total_marks || 100)) * 10000) / 100;
    const passed = input.marksObtained >= exam.passing_marks ? 1 : 0;
    const rid = newId();
    await conn.query(
      `INSERT INTO exam_results (id, organization_id, examination_id, student_id, marks_obtained, percentage, is_passed, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained), percentage = VALUES(percentage),
                               is_passed = VALUES(is_passed), remarks = VALUES(remarks)`,
      [rid, user.organizationId, examinationId, input.studentId, input.marksObtained, percentage, passed, input.remarks || null]
    );
    const [[row]] = await conn.query('SELECT id FROM exam_results WHERE examination_id = ? AND student_id = ?', [
      examinationId,
      input.studentId,
    ]);
    await logActivity(conn, user, 'Exam Result Recorded', 'exam_result', row.id, {
      studentId: input.studentId,
      marks: input.marksObtained,
    });
    return row.id;
  });
  return registry.examResults.findOne({ ...user, role: 'super_admin' }, id);
}

// ---- Assignment submissions -----------------------------------------------------------------------
const submitSchema = Joi.object({
  fileUrl: URLISH.required(),
  fileName: Joi.string().max(255).allow('', null).optional(),
  submissionText: Joi.string().max(20000).allow('', null).optional(),
});

async function submitAssignment(user, assignmentId, body) {
  if (!user.student) throw forbidden('Only students can submit assignments');
  const input = validate(submitSchema, body);
  const id = await withTransaction(async (conn) => {
    const [aRows] = await conn.query(
      `SELECT id FROM assignments WHERE id = ? AND organization_id = ? AND course_id <=> ?
          AND (batch_id IS NULL OR batch_id <=> ?)`,
      [assignmentId, user.organizationId, user.student.courseId, user.student.batchId]
    );
    if (!aRows[0]) throw notFound('Assignment not found');
    const [existing] = await conn.query(
      'SELECT id, status FROM submissions WHERE assignment_id = ? AND student_id = ? FOR UPDATE',
      [assignmentId, user.student.id]
    );
    if (existing[0] && existing[0].status === 'evaluated') {
      throw conflict('This submission has already been evaluated', 'ALREADY_EVALUATED');
    }
    let sid = existing[0] && existing[0].id;
    if (sid) {
      await conn.query(
        `UPDATE submissions SET file_url = ?, file_name = ?, submission_text = ?, status = 'submitted',
                submitted_at = UTC_TIMESTAMP() WHERE id = ?`,
        [input.fileUrl, input.fileName || null, input.submissionText || null, sid]
      );
    } else {
      sid = newId();
      await conn.query(
        `INSERT INTO submissions (id, organization_id, assignment_id, student_id, file_url, file_name, submission_text)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [sid, user.organizationId, assignmentId, user.student.id, input.fileUrl, input.fileName || null, input.submissionText || null]
      );
    }
    await logActivity(conn, user, 'Assignment Submitted', 'submission', sid, { assignmentId });
    return sid;
  });
  return registry.submissions.findOne({ ...user, role: 'super_admin' }, id);
}

const evaluateSchema = Joi.object({
  marksObtained: Joi.number().min(0).max(100000).required(),
  feedback: Joi.string().max(5000).allow('', null).optional(),
});

async function evaluateSubmission(user, submissionId, body) {
  const input = validate(evaluateSchema, body);
  await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      `SELECT s.id, a.total_marks FROM submissions s JOIN assignments a ON a.id = s.assignment_id
        WHERE s.id = ? AND s.organization_id = ? FOR UPDATE`,
      [submissionId, user.organizationId]
    );
    if (!rows[0]) throw notFound('Submission not found');
    if (input.marksObtained > rows[0].total_marks) {
      throw unprocessable(`Marks cannot exceed the total marks (${rows[0].total_marks})`, 'MARKS_EXCEED_TOTAL', [
        { field: 'marksObtained', message: `must not exceed ${rows[0].total_marks}` },
      ]);
    }
    await conn.query(
      `UPDATE submissions SET marks_obtained = ?, feedback = ?, status = 'evaluated', evaluated_by = ?,
              evaluated_at = UTC_TIMESTAMP() WHERE id = ?`,
      [input.marksObtained, input.feedback || null, user.fullName, submissionId]
    );
    await logActivity(conn, user, 'Submission Evaluated', 'submission', submissionId, { marks: input.marksObtained });
  });
  return registry.submissions.findOne({ ...user, role: 'super_admin' }, submissionId);
}

// ---- Certificates ----------------------------------------------------------------------------------
const certificateSchema = Joi.object({
  id: ID.optional(),
  studentId: ID.required(),
  courseId: ID.required(),
  grade: Joi.string().max(50).allow('', null).optional(),
});

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode = (len) =>
  Array.from(crypto.randomBytes(len), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');

async function issueCertificate(user, body) {
  const input = validate(certificateSchema, body);
  const id = await withTransaction(async (conn) => {
    await mustExist(conn, 'students', input.studentId, user.organizationId, 'studentId');
    await mustExist(conn, 'courses', input.courseId, user.organizationId, 'courseId');
    const [[org]] = await conn.query('SELECT code_prefix FROM organizations WHERE id = ?', [user.organizationId]);
    const cid = input.id || newId();
    const number = await nextNumber(conn, user.organizationId, 'certificate');
    await conn.query(
      `INSERT INTO certificates (id, organization_id, certificate_number, student_id, course_id, issue_date,
                                 verification_code, grade, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'issued')`,
      [cid, user.organizationId, number, input.studentId, input.courseId, today(), `${org.code_prefix}-CERT-${randomCode(8)}`, input.grade || 'A']
    );
    await logActivity(conn, user, 'Certificate Issued', 'certificate', cid, {
      certificateNumber: number,
      studentId: input.studentId,
    });
    return cid;
  });
  return registry.certificates.findOne({ ...user, role: 'super_admin' }, id);
}

// ---- Placements (student side) -------------------------------------------------------------------------
async function applyForJob(user, jobId, body) {
  if (!user.student) throw forbidden('Only students can apply for jobs');
  const resumeUrl = validate(Joi.object({ resumeUrl: URLISH.allow('', null).optional() }), body).resumeUrl || null;
  const id = await withTransaction(async (conn) => {
    const job = await mustExist(conn, 'jobs', jobId, user.organizationId, 'jobId');
    const [existing] = await conn.query('SELECT id FROM job_applications WHERE job_id = ? AND student_id = ?', [
      jobId,
      user.student.id,
    ]);
    if (existing[0]) return existing[0].id; // idempotent
    if (job.status !== 'open') throw unprocessable('This job is closed for applications', 'JOB_CLOSED');
    const aid = newId();
    await conn.query(
      'INSERT INTO job_applications (id, organization_id, job_id, student_id, resume_url) VALUES (?, ?, ?, ?, ?)',
      [aid, user.organizationId, jobId, user.student.id, resumeUrl]
    );
    await logActivity(conn, user, 'Job Application Submitted', 'job_application', aid, { jobId });
    return aid;
  });
  return registry.jobApplications.findOne({ ...user, role: 'super_admin' }, id);
}

// ---- Learning progress -------------------------------------------------------------------------------------
async function setLessonProgress(user, body) {
  const input = validate(
    Joi.object({ lessonId: ID.required(), isCompleted: Joi.boolean().required(), studentId: ID.optional() }),
    body
  );
  const studentId = user.role === 'student' ? user.student && user.student.id : input.studentId;
  if (!studentId) throw badRequest('studentId is required', 'STUDENT_REQUIRED');
  const id = await withTransaction(async (conn) => {
    await mustExist(conn, 'students', studentId, user.organizationId, 'studentId');
    await mustExist(conn, 'lessons', input.lessonId, user.organizationId, 'lessonId');
    await conn.query(
      `INSERT INTO lesson_progress (id, organization_id, student_id, lesson_id, is_completed, completed_at)
       VALUES (?, ?, ?, ?, ?, ${input.isCompleted ? 'UTC_TIMESTAMP()' : 'NULL'})
       ON DUPLICATE KEY UPDATE is_completed = VALUES(is_completed), completed_at = VALUES(completed_at)`,
      [newId(), user.organizationId, studentId, input.lessonId, input.isCompleted ? 1 : 0]
    );
    const [[row]] = await conn.query('SELECT id FROM lesson_progress WHERE student_id = ? AND lesson_id = ?', [
      studentId,
      input.lessonId,
    ]);
    return row.id;
  });
  return registry.lessonProgress.findOne({ ...user, role: 'super_admin' }, id);
}

// ---- Documents / notifications -------------------------------------------------------------------------------
async function verifyDocument(user, docId, body) {
  const input = validate(
    Joi.object({
      status: Joi.string().valid('verified', 'rejected').required(),
      rejectionReason: Joi.string().max(500).allow('', null).optional(),
    }),
    body
  );
  await withTransaction(async (conn) => {
    const [res] = await conn.query(
      `UPDATE student_documents SET status = ?, rejection_reason = ?, verified_at = ?
        WHERE id = ? AND organization_id = ?`,
      [
        input.status,
        input.status === 'rejected' ? input.rejectionReason || null : null,
        input.status === 'verified' ? new Date() : null,
        docId,
        user.organizationId,
      ]
    );
    if (res.affectedRows === 0) throw notFound('Document not found');
    await logActivity(conn, user, 'Document Verification Updated', 'document', docId, { status: input.status });
  });
  return registry.documents.get(user, docId);
}

async function markNotificationRead(user, notificationId) {
  await registry.notifications.get(user, notificationId); // 404 if not visible to the caller
  await pool.query('INSERT IGNORE INTO notification_reads (user_id, notification_id) VALUES (?, ?)', [
    user.id,
    notificationId,
  ]);
  return registry.notifications.get(user, notificationId);
}

// ---- Staff (users + staff rows) ----------------------------------------------------------------------------------
const STAFF_ROLE_VALUES = ['super_admin', 'admin', 'counsellor', 'accounts', 'faculty', 'placement_officer'];
const staffCreateSchema = Joi.object({
  id: ID.optional(),
  fullName: Joi.string().trim().max(200).required(),
  email: Joi.string().trim().email().max(255).required(),
  phone: Joi.string().max(50).allow('', null).optional(),
  designation: Joi.string().max(150).allow('', null).optional(),
  department: Joi.string().max(150).allow('', null).optional(),
  role: Joi.string().valid(...STAFF_ROLE_VALUES).required(),
  dateOfJoining: DATE.allow('', null).optional(),
  qualifications: Joi.string().max(500).allow('', null).optional(),
  isActive: Joi.boolean().default(true),
});
const staffUpdateSchema = Joi.object({
  fullName: Joi.string().trim().max(200),
  phone: Joi.string().max(50).allow('', null),
  designation: Joi.string().max(150).allow('', null),
  department: Joi.string().max(150).allow('', null),
  role: Joi.string().valid(...STAFF_ROLE_VALUES),
  dateOfJoining: DATE.allow('', null),
  qualifications: Joi.string().max(500).allow('', null),
  isActive: Joi.boolean(),
});

// Only a super admin may grant or modify the super_admin role.
const assertCanGrant = (user, role) => {
  if (role === 'super_admin' && user.role !== 'super_admin') {
    throw forbidden('Only a super admin can assign or change the super admin role');
  }
};

async function createStaff(user, body) {
  const input = validate(staffCreateSchema, body);
  assertCanGrant(user, input.role);
  const password = tempPassword();
  const id = await withTransaction(async (conn) => {
    const uid = newId();
    await conn.query(
      `INSERT INTO users (id, organization_id, email, password_hash, full_name, phone, role, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid, user.organizationId, input.email.toLowerCase(), await hashPassword(password), input.fullName, input.phone || null, input.role, input.isActive ? 1 : 0]
    );
    const sid = input.id || newId();
    await conn.query(
      `INSERT INTO staff (id, organization_id, user_id, staff_code, designation, department, date_of_joining, qualifications)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sid,
        user.organizationId,
        uid,
        await nextNumber(conn, user.organizationId, 'staff'),
        input.designation || null,
        input.department || null,
        input.dateOfJoining ? String(input.dateOfJoining).slice(0, 10) : today(),
        input.qualifications || null,
      ]
    );
    await logActivity(conn, user, 'Staff Account Created', 'staff', sid, { name: input.fullName, role: input.role });
    return sid;
  });
  const row = await registry.staff.get(user, id);
  // Returned once so an administrator can hand it over; the user should reset it via "Forgot password".
  return { ...row, temporaryPassword: password };
}

async function updateStaff(user, staffId, body) {
  const input = validate(staffUpdateSchema, body);
  if (Object.keys(input).length === 0) throw unprocessable('No updatable fields supplied', 'NO_FIELDS');
  await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      `SELECT t.id, t.user_id, u.role FROM staff t JOIN users u ON u.id = t.user_id
        WHERE t.id = ? AND t.organization_id = ? FOR UPDATE`,
      [staffId, user.organizationId]
    );
    const target = rows[0];
    if (!target) throw notFound('Staff member not found');
    if (target.role === 'super_admin' && user.role !== 'super_admin') {
      throw forbidden('Only a super admin can modify a super admin account');
    }
    if (input.role) assertCanGrant(user, input.role);
    if (target.user_id === user.id && ((input.role && input.role !== user.role) || input.isActive === false)) {
      throw unprocessable('You cannot change your own role or deactivate your own account', 'SELF_LOCKOUT');
    }
    const u = {};
    if (input.fullName !== undefined) u.full_name = input.fullName;
    if (input.phone !== undefined) u.phone = input.phone || null;
    if (input.role !== undefined) u.role = input.role;
    if (input.isActive !== undefined) u.is_active = input.isActive ? 1 : 0;
    if (Object.keys(u).length) {
      await conn.query(`UPDATE users SET ${Object.keys(u).map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [
        ...Object.values(u),
        target.user_id,
      ]);
    }
    const s = {};
    for (const k of ['designation', 'department', 'qualifications']) {
      if (input[k] !== undefined) s[k] = input[k] || null;
    }
    if (input.dateOfJoining !== undefined) s.date_of_joining = input.dateOfJoining ? String(input.dateOfJoining).slice(0, 10) : null;
    if (Object.keys(s).length) {
      await conn.query(`UPDATE staff SET ${Object.keys(s).map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [
        ...Object.values(s),
        staffId,
      ]);
    }
    await logActivity(conn, user, 'Staff Account Updated', 'staff', staffId, { fields: Object.keys(input) });
  });
  return registry.staff.get(user, staffId);
}

// Gives an existing student a portal login (the e-mail on the student record becomes the username).
async function createStudentPortalAccount(user, studentId) {
  const password = tempPassword();
  const email = await withTransaction(async (conn) => {
    const [rows] = await conn.query('SELECT * FROM students WHERE id = ? AND organization_id = ? FOR UPDATE', [
      studentId,
      user.organizationId,
    ]);
    const s = rows[0];
    if (!s) throw notFound('Student not found');
    if (s.profile_id) throw conflict('This student already has a portal account', 'ACCOUNT_EXISTS');
    const uid = newId();
    await conn.query(
      `INSERT INTO users (id, organization_id, email, password_hash, full_name, phone, avatar_url, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'student')`,
      [uid, user.organizationId, s.email.toLowerCase(), await hashPassword(password), s.full_name, s.phone, s.avatar_url]
    );
    await conn.query('UPDATE students SET profile_id = ? WHERE id = ?', [uid, studentId]);
    await logActivity(conn, user, 'Student Portal Account Created', 'student', studentId);
    return s.email.toLowerCase();
  });
  return { email, temporaryPassword: password };
}

// ---- Client-originated audit entries -----------------------------------------------------------------------------------
async function logClientActivity(user, body) {
  const input = validate(
    Joi.object({
      action: Joi.string().trim().max(255).required(),
      entityType: Joi.string().trim().max(50).required(),
      entityId: ID.allow(null, '').optional(),
      details: Joi.object().unknown(true).optional(),
    }),
    body
  );
  await logActivity(null, user, input.action, input.entityType, input.entityId || null, input.details);
}

// ---- Bootstrap: everything the signed-in role may read, in one round trip -----------------------------------------------------
async function bootstrap(user) {
  const result = {};
  const jobs = [];
  const add = (key, promise) => jobs.push(promise.then((v) => (result[key] = v)));

  for (const [key, res] of Object.entries(registry)) {
    if (key === 'lessons') continue; // nested into modules below
    if (!res.canRead(user)) {
      result[key] = [];
      continue;
    }
    add(key, res.listAll(user, key === 'activityLogs' ? 200 : 5000));
  }
  const [modules, lessons] = await Promise.all([
    registry.modules.listAll(user),
    registry.lessons.listAll(user),
  ]);
  await Promise.all(jobs);
  const byModule = new Map();
  for (const l of lessons) {
    if (!byModule.has(l.moduleId)) byModule.set(l.moduleId, []);
    byModule.get(l.moduleId).push(l);
  }
  result.modules = modules.map((m) => ({ ...m, lessons: byModule.get(m.id) || [] }));
  return result;
}

module.exports = {
  convertEnquiry,
  markAttendance,
  recordExamResult,
  submitAssignment,
  evaluateSubmission,
  issueCertificate,
  applyForJob,
  setLessonProgress,
  verifyDocument,
  markNotificationRead,
  createStaff,
  updateStaff,
  createStudentPortalAccount,
  logClientActivity,
  bootstrap,
};
