// Demo data loader. `npm run db:seed` seeds every dataset in ./data (one organization each);
// reseedOrganization(orgId) wipes and reloads a single organization (used by the demo-reset endpoint).
//
//   SEED_ADMIN_PASSWORD    password for seeded staff accounts   (default: Admin@1234)
//   SEED_STUDENT_PASSWORD  password for seeded student accounts (default: student123)
// These defaults are for local demos only; the script refuses to run in production unless
// SEED_ALLOW_PRODUCTION=true.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const config = require('../config');
const pool = require('../db/pool');
const { withTransaction } = require('../db/pool');
const { snake, toMysqlDateTime } = require('../utils/helpers');

const DATA_DIR = path.join(__dirname, 'data');

// col spec: 'camelKey' | 'camelKey:d' (date) | 'camelKey:t' (datetime) | 'camelKey:b' (bool) | ['camelKey','db_col']
const TABLES = [
  ['staff', 'staff', ['id', 'userId', 'staffCode', 'designation', 'department', 'dateOfJoining:d', 'qualifications']],
  ['courses', 'courses', ['id', 'title', 'code', 'category', 'description', 'durationWeeks', 'feeAmount', 'thumbnailUrl', 'syllabusUrl', 'isActive:b', 'createdAt:t']],
  ['modules', 'course_modules', ['id', 'courseId', 'title', 'description', 'orderIndex', 'durationHours']],
  ['lessons', 'lessons', ['id', 'moduleId', 'title', 'description', 'videoUrl', 'materialsUrl', 'durationMinutes', 'orderIndex', 'isFreePreview:b']],
  ['batches', 'batches', ['id', 'courseId', 'facultyId', 'name', 'code', 'startDate:d', 'endDate:d', 'timetable', 'capacity', 'status']],
  [
    'students',
    'students',
    [
      'id', 'profileId', ['studentId', 'student_code'], 'fullName', 'email', 'phone', 'alternatePhone', 'dateOfBirth:d', 'gender', 'avatarUrl',
      'address', 'area', 'city', 'state', 'pinCode', 'country', 'highestEducation', 'college', 'qualification',
      'enrolledCourseId', 'enrolledBatchId', 'admissionDate:d', 'admissionStatus', 'parentName', 'parentPhone',
      'emergencyContact', 'referredBy', 'purposeOfJoining', 'status', 'notes', 'createdAt:t', 'updatedAt:t',
    ],
  ],
  ['enquiries', 'enquiries', ['id', 'name', 'email', 'phone', 'courseId', 'source', 'status', 'counsellorId', 'followUpDate:d', 'notes', 'convertedStudentId', 'createdAt:t', 'updatedAt:t']],
  ['lessonProgress', 'lesson_progress', ['id', 'studentId', 'lessonId', 'isCompleted:b', 'completedAt:t']],
  ['documents', 'student_documents', ['id', 'studentId', 'title', 'documentType', 'filePath', 'status', 'rejectionReason', 'verifiedAt:t', 'uploadedAt:t']],
  ['attendance', 'attendance', ['id', 'batchId', 'studentId', 'date:d', 'status', 'remarks']],
  ['assignments', 'assignments', ['id', 'courseId', 'batchId', 'title', 'description', 'totalMarks', 'assignedDate:d', 'dueDate:d', 'attachmentUrl', 'createdAt:t']],
  ['submissions', 'submissions', ['id', 'assignmentId', 'studentId', 'fileUrl', 'fileName', 'submissionText', 'status', 'marksObtained', 'feedback', 'evaluatedBy', 'evaluatedAt:t', 'submittedAt:t']],
  ['examinations', 'examinations', ['id', 'courseId', 'batchId', 'title', 'examDate:d', 'startTime', 'durationMinutes', 'totalMarks', 'passingMarks', 'instructions', 'isPublished:b', 'createdAt:t']],
  ['examResults', 'exam_results', ['id', 'examinationId', 'studentId', 'marksObtained', 'percentage', 'isPassed:b', 'remarks']],
  ['invoices', 'fee_invoices', ['id', 'invoiceNumber', 'studentId', 'courseId', 'title', 'subtotalAmount', 'discountAmount', 'taxAmount', 'totalAmount', 'paidAmount', 'balanceAmount', 'status', 'dueDate:d', 'notes', 'createdAt:t']],
  ['payments', 'payments', ['id', 'receiptNumber', 'invoiceId', 'studentId', 'amount', 'paymentMethod', 'transactionReference', 'paymentDate:d', 'collectedBy', 'notes', 'createdAt:t']],
  ['jobs', 'jobs', ['id', 'companyName', 'companyLogoUrl', 'jobTitle', 'jobType', 'location', 'salaryRange', 'eligibilityCriteria', 'jobDescription', 'applicationDeadline:d', 'status', 'createdAt:t']],
  ['jobApplications', 'job_applications', ['id', 'jobId', 'studentId', 'resumeUrl', 'status', 'feedback', 'appliedAt:t']],
  ['interviews', 'interviews', ['id', 'jobApplicationId', 'interviewDate:d', 'interviewTime', 'mode', 'meetingLink', 'locationAddress', 'roundName', 'feedback', 'result', 'createdAt:t']],
  ['certificates', 'certificates', ['id', 'certificateNumber', 'studentId', 'courseId', 'issueDate:d', 'verificationCode', 'grade', 'fileUrl', 'status', 'createdAt:t']],
  ['notifications', 'notifications', ['id', 'title', 'message', 'type', 'targetAudience', 'targetId', 'createdBy', 'createdAt:t']],
  ['activityLogs', 'activity_logs', ['id', 'userId', 'userName', 'userRole', 'action', 'entityType', 'entityId', 'details:j', 'createdAt:t']],
];

// Deepest dependents first.
const DELETE_ORDER = [
  'activity_logs', 'notifications', 'certificates', 'interviews', 'job_applications', 'jobs', 'payments',
  'fee_invoices', 'exam_results', 'examinations', 'submissions', 'assignments', 'attendance', 'student_documents',
  'lesson_progress', 'enquiries', 'students', 'batches', 'lessons', 'course_modules', 'courses', 'staff', 'users',
];

function convert(value, kind) {
  if (value === undefined || value === null || value === '') return null;
  switch (kind) {
    case 'd':
      return String(value).slice(0, 10);
    case 't':
      return toMysqlDateTime(value);
    case 'b':
      return value ? 1 : 0;
    case 'j':
      return JSON.stringify(value);
    default:
      return value;
  }
}

async function insertRows(conn, organizationId, table, cols, rows) {
  if (!rows || rows.length === 0) return;
  const parsed = cols.map((c) => {
    if (Array.isArray(c)) return { key: c[0], col: c[1], kind: null };
    const [key, kind] = c.split(':');
    return { key, col: snake(key), kind: kind || null };
  });
  const names = ['organization_id', ...parsed.map((p) => p.col)];
  const values = rows.map((r) => [organizationId, ...parsed.map((p) => convert(r[p.key], p.kind))]);
  await conn.query(`INSERT INTO ${table} (${names.join(', ')}) VALUES ?`, [values]);
}

function loadDataset(file) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
}

function datasets() {
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json'))
    .map(loadDataset);
}

async function seedDataset(conn, ds) {
  const org = ds.organization;
  await conn.query(
    `INSERT INTO organizations (id, name, code_prefix, website, email, phone, address)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), code_prefix = VALUES(code_prefix), website = VALUES(website),
                             email = VALUES(email), phone = VALUES(phone), address = VALUES(address)`,
    [org.id, org.name, org.codePrefix, org.website, org.email, org.phone, org.address]
  );

  const passwords = {
    staff: bcrypt.hashSync(process.env.SEED_ADMIN_PASSWORD || 'Admin@1234', 10),
    student: bcrypt.hashSync(process.env.SEED_STUDENT_PASSWORD || 'student123', 10),
  };
  await insertRows(
    conn,
    org.id,
    'users',
    ['id', 'email', 'passwordHash', 'fullName', 'phone', 'avatarUrl', 'role'],
    ds.users.map((u) => ({ ...u, email: u.email.toLowerCase(), passwordHash: passwords[u.passwordKind] }))
  );
  for (const [key, table, cols] of TABLES) await insertRows(conn, org.id, table, cols, ds[key]);
}

async function wipeOrganization(conn, organizationId) {
  for (const table of DELETE_ORDER) {
    await conn.query(`DELETE FROM ${table} WHERE organization_id = ?`, [organizationId]);
  }
}

async function reseedOrganization(organizationId) {
  const ds = datasets().find((d) => d.organization.id === organizationId);
  if (!ds) {
    const { badRequest } = require('../utils/AppError');
    throw badRequest('No demo dataset exists for this organization', 'NO_DEMO_DATASET');
  }
  await withTransaction(async (conn) => {
    await wipeOrganization(conn, organizationId);
    await seedDataset(conn, ds);
  });
}

async function main() {
  config.assertValid();
  if (config.isProduction && process.env.SEED_ALLOW_PRODUCTION !== 'true') {
    throw new Error('Refusing to seed demo data in production (set SEED_ALLOW_PRODUCTION=true to override).');
  }
  for (const ds of datasets()) {
    await withTransaction(async (conn) => {
      await wipeOrganization(conn, ds.organization.id);
      await seedDataset(conn, ds);
    });
    console.log(`Seeded ${ds.organization.name}: ${ds.users.length} users, ${ds.students.length} students`);
  }
}

module.exports = { reseedOrganization };

if (require.main === module) {
  main()
    .then(() => pool.end())
    .catch(async (err) => {
      console.error(err);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}
