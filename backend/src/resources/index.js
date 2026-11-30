// Resource definitions (see core/crud.js for the meaning of each key).
// Role policy lives in the `access` blocks below.
const { createResource, f } = require('../core/crud');
const { STAFF_ROLES, ADMINS } = require('../middleware/auth');
const { nextNumber } = require('../utils/numbering');
const { today } = require('../utils/helpers');
const { forbidden } = require('../utils/AppError');
const billing = require('../services/billing');

const ANY = [...STAFF_ROLES, 'student'];
const FACULTY = [...ADMINS, 'faculty'];
const ADMISSIONS = [...ADMINS, 'counsellor'];
const FINANCE = [...ADMINS, 'accounts'];
const PLACEMENT = [...ADMINS, 'placement_officer'];

const label = (text) => (values) => `${text}${values.title || values.name ? `: ${values.title || values.name}` : ''}`;

// Rows a student may see: only their own.
const ownRows = (column) => (user) => ({ sql: `${column} = ?`, params: [user.student.id] });

// ---------------------------------------------------------------------------------------------
const courses = createResource({
  path: 'courses',
  table: 'courses',
  entity: 'course',
  label: 'Course',
  fields: {
    title: f.str(200, { required: true }),
    code: f.str(40, { required: true }),
    category: f.str(100),
    description: f.text(),
    durationWeeks: f.int({ max: 520 }),
    feeAmount: f.num(),
    thumbnailUrl: f.url(),
    syllabusUrl: f.url(),
    isActive: f.bool(),
  },
  select: `(SELECT COUNT(*) FROM course_modules m WHERE m.course_id = t.id) AS modules_count,
           (SELECT COUNT(*) FROM lessons l JOIN course_modules m2 ON m2.id = l.module_id WHERE m2.course_id = t.id) AS lessons_count`,
  search: ['t.title', 't.code', 't.category'],
  filters: { category: 't.category', isActive: 't.is_active' },
  sorts: { title: 't.title', createdAt: 't.created_at', feeAmount: 't.fee_amount' },
  defaultSort: 't.created_at DESC',
  access: { read: ANY, create: ADMINS, update: ADMINS, delete: ADMINS },
  logLabel: { create: (v) => `Course Created: ${v.title}`, update: (e) => `Course Updated: ${e.title}` },
});

const modules = createResource({
  path: 'modules',
  table: 'course_modules',
  entity: 'course_module',
  label: 'Module',
  fields: {
    courseId: f.ref('courses', { required: true }),
    title: f.str(200, { required: true }),
    description: f.text(),
    orderIndex: f.int(),
    durationHours: f.int(),
  },
  defaultSort: 't.course_id, t.order_index',
  access: { read: ANY, create: FACULTY, update: FACULTY, delete: FACULTY },
  async prepareCreate({ conn, user, values }) {
    if (values.orderIndex) return {};
    const [[row]] = await conn.query(
      'SELECT COUNT(*) AS n FROM course_modules WHERE course_id = ? AND organization_id = ?',
      [values.courseId, user.organizationId]
    );
    return { order_index: row.n + 1 };
  },
  logLabel: { create: label('Module Created') },
});

const lessons = createResource({
  path: 'lessons',
  table: 'lessons',
  entity: 'lesson',
  label: 'Lesson',
  fields: {
    moduleId: f.ref('course_modules', { required: true }),
    title: f.str(200, { required: true }),
    description: f.text(),
    videoUrl: f.url(),
    materialsUrl: f.url(),
    durationMinutes: f.int({ max: 100000 }),
    orderIndex: f.int(),
    isFreePreview: f.bool(),
  },
  defaultSort: 't.module_id, t.order_index',
  access: { read: ANY, create: FACULTY, update: FACULTY, delete: FACULTY },
  async prepareCreate({ conn, user, values }) {
    if (values.orderIndex) return {};
    const [[row]] = await conn.query('SELECT COUNT(*) AS n FROM lessons WHERE module_id = ? AND organization_id = ?', [
      values.moduleId,
      user.organizationId,
    ]);
    return { order_index: row.n + 1 };
  },
  logLabel: { create: label('Lesson Created') },
});

const batches = createResource({
  path: 'batches',
  table: 'batches',
  entity: 'batch',
  label: 'Batch',
  fields: {
    courseId: f.ref('courses', { required: true }),
    facultyId: f.ref('staff'),
    name: f.str(200, { required: true }),
    code: f.str(40, { required: true }),
    startDate: f.date({ required: true }),
    endDate: f.date(),
    timetable: f.str(255),
    capacity: f.int({ min: 1, max: 100000 }),
    status: f.oneOf(['upcoming', 'ongoing', 'completed']),
  },
  joins: `LEFT JOIN courses c ON c.id = t.course_id
          LEFT JOIN staff sf ON sf.id = t.faculty_id
          LEFT JOIN users fu ON fu.id = sf.user_id`,
  select: `c.title AS course_title, fu.full_name AS faculty_name,
           (SELECT COUNT(*) FROM students s WHERE s.enrolled_batch_id = t.id) AS enrolled_count,
           (SELECT COUNT(*) FROM students s2 WHERE s2.enrolled_batch_id = t.id) AS enrolled_students_count`,
  search: ['t.name', 't.code', 'c.title'],
  filters: { status: 't.status', courseId: 't.course_id' },
  sorts: { name: 't.name', startDate: 't.start_date', createdAt: 't.created_at' },
  defaultSort: 't.start_date DESC',
  studentScope: (user) => ({ sql: 't.id = ?', params: [user.student.batchId] }),
  access: { read: ANY, create: ADMINS, update: ADMINS, delete: ADMINS },
  logLabel: { create: label('Batch Created'), update: (e) => `Batch Updated: ${e.name}` },
});

const STUDENT_PORTAL_FIELDS = ['alternatePhone', 'address', 'area', 'city', 'state', 'pinCode'];

const students = createResource({
  path: 'students',
  table: 'students',
  entity: 'student',
  label: 'Student',
  fields: {
    fullName: f.str(200, { required: true }),
    email: f.email({ required: true }),
    phone: f.str(50, { required: true }),
    alternatePhone: f.str(50),
    dateOfBirth: f.date(),
    gender: f.str(20),
    avatarUrl: f.url(),
    address: f.str(500),
    area: f.str(150),
    city: f.str(100),
    state: f.str(100),
    pinCode: f.str(20),
    country: f.str(100),
    highestEducation: f.str(150),
    college: f.str(200),
    qualification: f.str(200),
    enrolledCourseId: f.ref('courses'),
    enrolledBatchId: f.ref('batches'),
    admissionDate: f.date(),
    admissionStatus: f.oneOf(['pending', 'under_review', 'approved', 'rejected', 'enrolled']),
    parentName: f.str(200),
    parentPhone: f.str(50),
    emergencyContact: f.str(100),
    referredBy: f.str(200),
    purposeOfJoining: f.str(500),
    status: f.oneOf(['active', 'completed', 'dropped', 'suspended']),
    notes: f.text(),
  },
  // `studentId` in the API is the human-readable code (e.g. ITH-2026-001); `id` is the primary key.
  select: `t.student_code AS student_id, c.title AS course_title, b.name AS batch_name,
           IFNULL(inv.paid, 0) AS total_paid, IFNULL(inv.due, 0) AS total_due,
           CASE WHEN inv.student_id IS NULL THEN 'pending'
                WHEN inv.due = 0 THEN 'paid'
                WHEN inv.overdue_cnt > 0 THEN 'overdue'
                WHEN inv.paid > 0 THEN 'partial'
                ELSE 'pending' END AS fees_status`,
  joins: `LEFT JOIN courses c ON c.id = t.enrolled_course_id
          LEFT JOIN batches b ON b.id = t.enrolled_batch_id
          LEFT JOIN (SELECT student_id, SUM(paid_amount) AS paid, SUM(balance_amount) AS due,
                            SUM(status IN ('pending','partially_paid') AND due_date < CURDATE()) AS overdue_cnt
                       FROM fee_invoices GROUP BY student_id) inv ON inv.student_id = t.id`,
  search: ['t.full_name', 't.email', 't.phone', 't.student_code'],
  filters: { status: 't.status', admissionStatus: 't.admission_status', courseId: 't.enrolled_course_id', batchId: 't.enrolled_batch_id' },
  sorts: { fullName: 't.full_name', createdAt: 't.created_at', admissionDate: 't.admission_date' },
  defaultSort: 't.created_at DESC',
  studentScope: ownRows('t.id'),
  restrictUpdate: (user) => (user.role === 'student' ? STUDENT_PORTAL_FIELDS : null),
  access: { read: ANY, create: ADMISSIONS, update: [...ADMISSIONS, 'student'], delete: ADMINS },
  async prepareCreate({ conn, user, values }) {
    return {
      student_code: await nextNumber(conn, user.organizationId, 'student'),
      admission_date: values.admissionDate || today(),
      admission_status: values.admissionStatus || 'enrolled',
    };
  },
  async afterCreate({ conn, user, values, id }) {
    if (!values.enrolledCourseId) return;
    const [[course]] = await conn.query('SELECT id, title, fee_amount FROM courses WHERE id = ? AND organization_id = ?', [
      values.enrolledCourseId,
      user.organizationId,
    ]);
    if (course) await billing.insertTuitionInvoice(conn, user, id, course);
  },
  logLabel: {
    create: (v) => `New Student Registered: ${v.fullName}`,
    update: (e) => `Student Updated: ${e.fullName}`,
    remove: (e) => `Student Archived/Deleted: ${e.fullName}`,
  },
});

const enquiries = createResource({
  path: 'enquiries',
  table: 'enquiries',
  entity: 'enquiry',
  label: 'Enquiry',
  fields: {
    name: f.str(200, { required: true }),
    email: f.email(),
    phone: f.str(50, { required: true }),
    courseId: f.ref('courses'),
    source: f.str(100),
    status: f.oneOf(['new', 'contacted', 'interested', 'follow_up', 'converted', 'not_interested']),
    counsellorId: f.ref('staff'),
    followUpDate: f.date(),
    notes: f.text(),
  },
  joins: `LEFT JOIN courses c ON c.id = t.course_id
          LEFT JOIN staff sf ON sf.id = t.counsellor_id
          LEFT JOIN users cu ON cu.id = sf.user_id`,
  select: 'c.title AS course_title, cu.full_name AS counsellor_name',
  search: ['t.name', 't.email', 't.phone'],
  filters: { status: 't.status', courseId: 't.course_id', counsellorId: 't.counsellor_id' },
  sorts: { name: 't.name', createdAt: 't.created_at', followUpDate: 't.follow_up_date' },
  defaultSort: 't.created_at DESC',
  access: { read: STAFF_ROLES, create: ADMISSIONS, update: ADMISSIONS, delete: ADMISSIONS },
  logLabel: {
    create: (v) => `New Enquiry Created: ${v.name}`,
    update: (e) => `Enquiry Updated: ${e.name}`,
    remove: (e) => `Enquiry Deleted: ${e.name}`,
  },
});

const staff = createResource({
  path: 'staff',
  table: 'staff',
  entity: 'staff',
  label: 'Staff member',
  fields: {},
  joins: 'JOIN users u ON u.id = t.user_id',
  select: `u.full_name, u.email, u.phone, u.role, u.is_active, u.avatar_url, t.user_id AS profile_id`,
  extraBools: ['isActive'],
  search: ['u.full_name', 'u.email', 't.staff_code'],
  filters: { role: 'u.role' },
  sorts: { fullName: 'u.full_name', createdAt: 't.created_at' },
  defaultSort: 't.created_at DESC',
  access: { read: STAFF_ROLES },
  shape: (row) => ({
    ...row,
    permissions: [],
    profile: {
      id: row.profileId,
      email: row.email,
      fullName: row.fullName,
      role: row.role,
      phone: row.phone,
      avatarUrl: row.avatarUrl,
      organizationId: row.organizationId,
      isActive: row.isActive,
    },
  }),
});

const attendance = createResource({
  path: 'attendance',
  table: 'attendance',
  entity: 'attendance',
  label: 'Attendance record',
  fields: {},
  joins: 'LEFT JOIN students s ON s.id = t.student_id',
  select: 's.full_name AS student_name, s.student_code AS student_code',
  filters: { batchId: 't.batch_id', studentId: 't.student_id', date: 't.date', status: 't.status' },
  sorts: { date: 't.date' },
  defaultSort: 't.date DESC',
  studentScope: ownRows('t.student_id'),
  access: { read: ANY },
});

const assignments = createResource({
  path: 'assignments',
  table: 'assignments',
  entity: 'assignment',
  label: 'Assignment',
  fields: {
    courseId: f.ref('courses', { required: true }),
    batchId: f.ref('batches'),
    title: f.str(200, { required: true }),
    description: f.text(),
    totalMarks: f.int({ min: 1, max: 100000 }),
    assignedDate: f.date(),
    dueDate: f.date({ required: true }),
    attachmentUrl: f.url(),
  },
  joins: 'LEFT JOIN courses c ON c.id = t.course_id LEFT JOIN batches b ON b.id = t.batch_id',
  select: `c.title AS course_title, b.name AS batch_name,
           (SELECT COUNT(*) FROM submissions sb WHERE sb.assignment_id = t.id) AS submissions_count`,
  search: ['t.title', 'c.title'],
  filters: { courseId: 't.course_id', batchId: 't.batch_id' },
  sorts: { dueDate: 't.due_date', createdAt: 't.created_at' },
  defaultSort: 't.created_at DESC',
  studentScope: (user) => ({
    sql: '(t.course_id = ? AND (t.batch_id IS NULL OR t.batch_id = ?))',
    params: [user.student.courseId, user.student.batchId],
  }),
  access: { read: ANY, create: FACULTY, update: FACULTY, delete: FACULTY },
  prepareCreate: ({ user, values }) => ({ created_by: user.id, assigned_date: values.assignedDate || today() }),
  logLabel: { create: label('Assignment Created') },
});

const submissions = createResource({
  path: 'submissions',
  table: 'submissions',
  entity: 'submission',
  label: 'Submission',
  fields: {},
  joins: 'LEFT JOIN students s ON s.id = t.student_id',
  select: 's.full_name AS student_name, s.student_code AS student_code',
  filters: { assignmentId: 't.assignment_id', studentId: 't.student_id', status: 't.status' },
  sorts: { submittedAt: 't.submitted_at' },
  defaultSort: 't.submitted_at DESC',
  studentScope: ownRows('t.student_id'),
  access: { read: ANY },
});

const examinations = createResource({
  path: 'examinations',
  table: 'examinations',
  entity: 'examination',
  label: 'Examination',
  fields: {
    courseId: f.ref('courses', { required: true }),
    batchId: f.ref('batches'),
    title: f.str(200, { required: true }),
    examDate: f.date({ required: true }),
    startTime: f.str(20),
    durationMinutes: f.int({ min: 1, max: 10000 }),
    totalMarks: f.int({ min: 1, max: 100000 }),
    passingMarks: f.int({ max: 100000 }),
    instructions: f.text(),
    isPublished: f.bool(),
  },
  joins: 'LEFT JOIN courses c ON c.id = t.course_id LEFT JOIN batches b ON b.id = t.batch_id',
  select: 'c.title AS course_title, b.name AS batch_name',
  search: ['t.title', 'c.title'],
  filters: { courseId: 't.course_id', batchId: 't.batch_id' },
  sorts: { examDate: 't.exam_date', createdAt: 't.created_at' },
  defaultSort: 't.exam_date DESC',
  studentScope: (user) => ({ sql: 't.course_id = ?', params: [user.student.courseId] }),
  access: { read: ANY, create: FACULTY, update: FACULTY, delete: FACULTY },
  logLabel: { create: label('Exam Scheduled') },
});

const examResults = createResource({
  path: 'exam-results',
  table: 'exam_results',
  entity: 'exam_result',
  label: 'Exam result',
  fields: {},
  joins: 'LEFT JOIN students s ON s.id = t.student_id',
  select: 's.full_name AS student_name, s.student_code AS student_code',
  extraBools: ['isPassed'],
  filters: { examinationId: 't.examination_id', studentId: 't.student_id' },
  defaultSort: 't.id',
  studentScope: ownRows('t.student_id'),
  access: { read: ANY },
});

const INVOICE_STATUS =
  "CASE WHEN t.status IN ('pending','partially_paid') AND t.due_date < CURDATE() THEN 'overdue' ELSE t.status END AS status";

const invoices = createResource({
  path: 'invoices',
  table: 'fee_invoices',
  entity: 'fee_invoice',
  label: 'Invoice',
  fields: {},
  joins: 'LEFT JOIN students s ON s.id = t.student_id LEFT JOIN courses c ON c.id = t.course_id',
  select: `${INVOICE_STATUS}, s.full_name AS student_name, s.student_code AS student_code, c.title AS course_title`,
  search: ['t.invoice_number', 't.title', 's.full_name', 's.student_code'],
  filters: { studentId: 't.student_id', courseId: 't.course_id' },
  sorts: { createdAt: 't.created_at', dueDate: 't.due_date', totalAmount: 't.total_amount' },
  defaultSort: 't.created_at DESC',
  studentScope: ownRows('t.student_id'),
  access: { read: [...FINANCE, 'counsellor', 'student'] },
});

const payments = createResource({
  path: 'payments',
  table: 'payments',
  entity: 'payment',
  label: 'Payment',
  fields: {},
  joins: 'LEFT JOIN students s ON s.id = t.student_id LEFT JOIN fee_invoices i ON i.id = t.invoice_id',
  select: 's.full_name AS student_name, s.student_code AS student_code, i.invoice_number AS invoice_number',
  search: ['t.receipt_number', 's.full_name', 't.transaction_reference'],
  filters: { studentId: 't.student_id', invoiceId: 't.invoice_id', paymentMethod: 't.payment_method' },
  sorts: { paymentDate: 't.payment_date', createdAt: 't.created_at' },
  defaultSort: 't.payment_date DESC, t.created_at DESC',
  studentScope: ownRows('t.student_id'),
  access: { read: [...FINANCE, 'counsellor', 'student'] },
});

const jobs = createResource({
  path: 'jobs',
  table: 'jobs',
  entity: 'job',
  label: 'Job',
  fields: {
    companyName: f.str(200, { required: true }),
    companyLogoUrl: f.url(),
    jobTitle: f.str(200, { required: true }),
    jobType: f.str(50),
    location: f.str(150),
    salaryRange: f.str(100),
    eligibilityCriteria: f.text(),
    jobDescription: f.text(),
    applicationDeadline: f.date({ required: true }),
    status: f.oneOf(['open', 'closed']),
  },
  select: '(SELECT COUNT(*) FROM job_applications ja WHERE ja.job_id = t.id) AS applications_count',
  search: ['t.company_name', 't.job_title', 't.location'],
  filters: { status: 't.status' },
  sorts: { applicationDeadline: 't.application_deadline', createdAt: 't.created_at' },
  defaultSort: 't.created_at DESC',
  access: { read: ANY, create: PLACEMENT, update: PLACEMENT, delete: PLACEMENT },
  logLabel: { create: (v) => `Job Opportunity Posted: ${v.jobTitle} at ${v.companyName}` },
});

const jobApplications = createResource({
  path: 'job-applications',
  table: 'job_applications',
  entity: 'job_application',
  label: 'Application',
  fields: {
    jobId: f.ref('jobs', { required: true }),
    studentId: f.ref('students', { required: true }),
    resumeUrl: f.url(),
    status: f.oneOf(['applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected']),
    feedback: f.str(500),
  },
  // Placement staff may only change the review outcome of an existing application.
  restrictUpdate: () => ['status', 'feedback'],
  joins: 'LEFT JOIN students s ON s.id = t.student_id LEFT JOIN jobs j ON j.id = t.job_id',
  select: 's.full_name AS student_name, s.student_code AS student_code, j.job_title AS job_title, j.company_name AS company_name',
  filters: { jobId: 't.job_id', studentId: 't.student_id', status: 't.status' },
  sorts: { appliedAt: 't.applied_at' },
  defaultSort: 't.applied_at DESC',
  studentScope: ownRows('t.student_id'),
  // Students apply through POST /jobs/:id/applications; placement staff can register an application on a student's behalf.
  access: { read: ANY, create: PLACEMENT, update: PLACEMENT },
  logLabel: { create: () => 'Job Application Registered', update: (e, v) => `Application Status Updated${v.status ? `: ${v.status}` : ''}` },
});

const interviews = createResource({
  path: 'interviews',
  table: 'interviews',
  entity: 'interview',
  label: 'Interview',
  fields: {
    jobApplicationId: f.ref('job_applications', { required: true }),
    interviewDate: f.date({ required: true }),
    interviewTime: f.str(20, { required: true }),
    mode: f.oneOf(['Online', 'In-Person']),
    meetingLink: f.url(),
    locationAddress: f.str(500),
    roundName: f.str(100, { required: true }),
    feedback: f.str(500),
    result: f.oneOf(['pending', 'passed', 'failed']),
  },
  joins: `LEFT JOIN job_applications ja ON ja.id = t.job_application_id
          LEFT JOIN students s ON s.id = ja.student_id LEFT JOIN jobs j ON j.id = ja.job_id`,
  select: 's.full_name AS student_name, j.company_name AS company_name, j.job_title AS job_title, ja.student_id AS student_id',
  filters: { jobApplicationId: 't.job_application_id', result: 't.result' },
  sorts: { interviewDate: 't.interview_date' },
  defaultSort: 't.interview_date DESC',
  studentScope: ownRows('ja.student_id'),
  access: { read: ANY, create: PLACEMENT, update: PLACEMENT, delete: PLACEMENT },
  async afterCreate({ conn, user, values }) {
    await conn.query(
      `UPDATE job_applications SET status = 'interview_scheduled'
        WHERE id = ? AND organization_id = ? AND status IN ('applied','shortlisted')`,
      [values.jobApplicationId, user.organizationId]
    );
  },
  logLabel: { create: (v) => `Interview Scheduled (${v.interviewDate})` },
});

const certificates = createResource({
  path: 'certificates',
  table: 'certificates',
  entity: 'certificate',
  label: 'Certificate',
  fields: { status: f.oneOf(['issued', 'revoked']), grade: f.str(50) },
  joins: 'LEFT JOIN students s ON s.id = t.student_id LEFT JOIN courses c ON c.id = t.course_id',
  select: 's.full_name AS student_name, s.student_code AS student_code, c.title AS course_title',
  search: ['t.certificate_number', 't.verification_code', 's.full_name'],
  filters: { studentId: 't.student_id', courseId: 't.course_id', status: 't.status' },
  sorts: { issueDate: 't.issue_date', createdAt: 't.created_at' },
  defaultSort: 't.issue_date DESC, t.created_at DESC',
  studentScope: ownRows('t.student_id'),
  access: { read: ANY, update: ADMINS },
  logLabel: { update: (e, v) => `Certificate ${e.certificateNumber} ${v.status || 'updated'}` },
});

const documents = createResource({
  path: 'documents',
  table: 'student_documents',
  entity: 'document',
  label: 'Document',
  fields: {
    studentId: f.ref('students', { required: true }),
    title: f.str(200, { required: true }),
    documentType: f.oneOf(['government_id', 'passport_photo', 'educational_certificate', 'resume', 'other']),
    filePath: f.url(),
  },
  filters: { studentId: 't.student_id', status: 't.status' },
  sorts: { uploadedAt: 't.uploaded_at' },
  defaultSort: 't.uploaded_at DESC',
  studentScope: ownRows('t.student_id'),
  access: { read: ANY, create: [...ADMISSIONS, 'student'], delete: [...ADMISSIONS, 'student'] },
  beforeCreate({ user, values }) {
    if (user.role === 'student') {
      if (!user.student) throw forbidden();
      values.studentId = user.student.id; // students can only upload for themselves
    }
  },
  prepareCreate: ({ values }) => ({
    file_path:
      values.filePath || `/uploads/${String(values.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80)}.pdf`,
  }),
  logLabel: { create: label('Document Uploaded') },
});

const notifications = createResource({
  path: 'notifications',
  table: 'notifications',
  entity: 'notification',
  label: 'Notification',
  fields: {
    title: f.str(200, { required: true }),
    message: f.text({ required: true }),
    type: f.oneOf(['announcement', 'course', 'fee', 'exam', 'placement', 'personal']),
    targetAudience: f.oneOf(['all', 'batch', 'course', 'individual']),
    targetId: f.str(40),
  },
  select: '(SELECT COUNT(*) FROM notification_reads nr WHERE nr.notification_id = t.id AND nr.user_id = ?) AS is_read',
  selectParams: (user) => [user.id],
  extraBools: ['isRead'],
  search: ['t.title', 't.message'],
  filters: { type: 't.type' },
  sorts: { createdAt: 't.created_at' },
  defaultSort: 't.created_at DESC',
  studentScope: (user) => ({
    sql: `(t.target_audience = 'all'
           OR (t.target_audience = 'batch' AND t.target_id = ?)
           OR (t.target_audience = 'course' AND t.target_id = ?)
           OR (t.target_audience = 'individual' AND t.target_id IN (?, ?)))`,
    params: [user.student.batchId, user.student.courseId, user.student.id, user.id],
  }),
  access: { read: ANY, create: STAFF_ROLES, delete: ADMINS },
  prepareCreate: ({ user }) => ({ created_by: user.fullName }),
  logLabel: { create: (v) => `Broadcast Notification: "${v.title}"` },
});

const activityLogs = createResource({
  path: 'activity-logs',
  table: 'activity_logs',
  entity: 'activity_log',
  label: 'Activity log',
  fields: {},
  jsonKeys: ['details'],
  search: ['t.action', 't.user_name'],
  filters: { entityType: 't.entity_type', userRole: 't.user_role' },
  sorts: { createdAt: 't.created_at' },
  defaultSort: 't.created_at DESC',
  access: { read: ADMINS },
});

const lessonProgress = createResource({
  path: 'lesson-progress',
  table: 'lesson_progress',
  entity: 'lesson_progress',
  label: 'Lesson progress',
  fields: {},
  filters: { studentId: 't.student_id', lessonId: 't.lesson_id' },
  defaultSort: 't.id',
  studentScope: ownRows('t.student_id'),
  access: { read: ANY },
});

// `key` is the property name used in /bootstrap and by the frontends' stores.
const registry = {
  courses,
  modules,
  lessons,
  batches,
  students,
  enquiries,
  staff,
  attendance,
  assignments,
  submissions,
  examinations,
  examResults,
  invoices,
  payments,
  jobs,
  jobApplications,
  interviews,
  certificates,
  documents,
  notifications,
  activityLogs,
  lessonProgress,
};

module.exports = { registry, ...registry };
