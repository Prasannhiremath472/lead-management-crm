const express = require('express');
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { authenticate, authorize, STAFF_ROLES, ADMINS } = require('../middleware/auth');
const { asyncHandler, ok } = require('../utils/helpers');
const { forbidden } = require('../utils/AppError');
const auth = require('../services/auth');
const billing = require('../services/billing');
const flows = require('../services/flows');
const publicSite = require('../services/public');
const { registry } = require('../resources');

const router = express.Router();

const limiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({ success: false, message, errorCode: 'TOO_MANY_REQUESTS' }),
  });

const ADMISSIONS = [...ADMINS, 'counsellor'];
const FINANCE = [...ADMINS, 'accounts'];
const FACULTY = [...ADMINS, 'faculty'];
const PLACEMENT = [...ADMINS, 'placement_officer'];

// ---- public ---------------------------------------------------------------------------------------------
router.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

router.post(
  '/auth/login',
  limiter(15 * 60 * 1000, 20, 'Too many sign-in attempts, please try again later'),
  asyncHandler(async (req, res) => ok(res, await auth.login(req.body), 'Signed in'))
);
router.post(
  '/auth/forgot-password',
  limiter(15 * 60 * 1000, 5, 'Too many requests, please try again later'),
  asyncHandler(async (req, res) => {
    await auth.forgotPassword(req.body);
    ok(res, null, 'If an account exists for that e-mail, a reset link has been sent');
  })
);
router.post(
  '/auth/reset-password',
  limiter(15 * 60 * 1000, 10, 'Too many requests, please try again later'),
  asyncHandler(async (req, res) => {
    await auth.resetPassword(req.body);
    ok(res, null, 'Password updated');
  })
);

// Public website feed (no session). Rate limited; see services/public.js for what is exposed/accepted.
router.get(
  '/public/courses',
  limiter(60 * 1000, 60, 'Too many requests, please try again later'),
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'public, max-age=300');
    ok(res, await publicSite.listCourses());
  })
);
router.post(
  '/public/enquiries',
  limiter(60 * 60 * 1000, 10, 'Too many enquiries from this connection, please call us instead'),
  asyncHandler(async (req, res) => ok(res, await publicSite.createEnquiry(req.body), 'Thank you, we will contact you shortly', 201))
);

// ---- everything below requires a valid session ---------------------------------------------------------
router.use(authenticate);

router.post('/auth/logout', (req, res) => ok(res, null, 'Signed out')); // stateless JWT: client discards token
router.get(
  '/auth/me',
  asyncHandler(async (req, res) => ok(res, await auth.findProfile(req.user.id)))
);
router.post(
  '/auth/change-password',
  asyncHandler(async (req, res) => {
    await auth.changePassword(req.user.id, req.body);
    ok(res, null, 'Password updated');
  })
);

router.get(
  '/bootstrap',
  asyncHandler(async (req, res) => ok(res, await flows.bootstrap(req.user)))
);

// Curriculum: modules with their lessons nested (what the course pages render).
router.get(
  '/modules',
  asyncHandler(async (req, res) => {
    const [modules, lessons] = await Promise.all([registry.modules.listAll(req.user), registry.lessons.listAll(req.user)]);
    const out = modules
      .filter((m) => !req.query.courseId || m.courseId === req.query.courseId)
      .map((m) => ({ ...m, lessons: lessons.filter((l) => l.moduleId === m.id) }));
    ok(res, out);
  })
);

// Admissions / students
router.post(
  '/enquiries/:id/convert',
  authorize(ADMISSIONS),
  asyncHandler(async (req, res) => ok(res, await flows.convertEnquiry(req.user, req.params.id, req.body), 'Enquiry converted', 201))
);
router.post(
  '/students/:id/portal-account',
  authorize(ADMINS),
  asyncHandler(async (req, res) => ok(res, await flows.createStudentPortalAccount(req.user, req.params.id), 'Account created', 201))
);

// Finance (server computes totals, numbers and balances)
router.post(
  '/invoices',
  authorize([...FINANCE, 'counsellor']),
  asyncHandler(async (req, res) => {
    const { id } = await billing.createInvoice(req.user, req.body);
    ok(res, await registry.invoices.get(req.user, id), 'Invoice created', 201);
  })
);
router.post(
  '/payments',
  authorize(FINANCE),
  asyncHandler(async (req, res) => {
    const { id } = await billing.recordPayment(req.user, req.body);
    const payment = await registry.payments.get(req.user, id);
    const invoice = await registry.invoices.get(req.user, payment.invoiceId);
    ok(res, { ...payment, invoice }, 'Payment recorded', 201);
  })
);

// Academics
router.post(
  '/attendance/mark',
  authorize(FACULTY),
  asyncHandler(async (req, res) => ok(res, await flows.markAttendance(req.user, req.body), 'Attendance saved'))
);
router.post(
  '/examinations/:id/results',
  authorize(FACULTY),
  asyncHandler(async (req, res) => ok(res, await flows.recordExamResult(req.user, req.params.id, req.body), 'Result saved', 201))
);
router.post(
  '/assignments/:id/submissions',
  authorize('student'),
  asyncHandler(async (req, res) => ok(res, await flows.submitAssignment(req.user, req.params.id, req.body), 'Submitted', 201))
);
router.patch(
  '/submissions/:id/evaluate',
  authorize(FACULTY),
  asyncHandler(async (req, res) => ok(res, await flows.evaluateSubmission(req.user, req.params.id, req.body), 'Evaluated'))
);
router.put(
  '/lesson-progress',
  authorize([...ADMINS, 'student']),
  asyncHandler(async (req, res) => ok(res, await flows.setLessonProgress(req.user, req.body), 'Progress saved'))
);
router.post(
  '/certificates',
  authorize(ADMINS),
  asyncHandler(async (req, res) => ok(res, await flows.issueCertificate(req.user, req.body), 'Certificate issued', 201))
);

// Placements
router.post(
  '/jobs/:id/applications',
  authorize('student'),
  asyncHandler(async (req, res) => ok(res, await flows.applyForJob(req.user, req.params.id, req.body), 'Application submitted', 201))
);

// Documents / notifications / audit
router.patch(
  '/documents/:id/verify',
  authorize(ADMISSIONS),
  asyncHandler(async (req, res) => ok(res, await flows.verifyDocument(req.user, req.params.id, req.body), 'Document updated'))
);
router.post(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => ok(res, await flows.markNotificationRead(req.user, req.params.id), 'Marked as read'))
);
router.post(
  '/activity-logs',
  authorize(STAFF_ROLES),
  asyncHandler(async (req, res) => {
    await flows.logClientActivity(req.user, req.body);
    ok(res, null, 'Logged', 201);
  })
);

// Staff accounts
router.post(
  '/staff',
  authorize(ADMINS),
  asyncHandler(async (req, res) => ok(res, await flows.createStaff(req.user, req.body), 'Staff account created', 201))
);
router.patch(
  '/staff/:id',
  authorize(ADMINS),
  asyncHandler(async (req, res) => ok(res, await flows.updateStaff(req.user, req.params.id, req.body), 'Staff updated'))
);

// Demo data reset (development/demo deployments only).
router.post(
  '/system/reset-demo',
  authorize('super_admin'),
  asyncHandler(async (req, res) => {
    if (!config.allowDemoReset) throw forbidden('Demo reset is disabled on this server', 'DEMO_RESET_DISABLED');
    const { reseedOrganization } = require('../seed/seed');
    await reseedOrganization(req.user.organizationId);
    ok(res, null, 'Demo data restored');
  })
);

// ---- generic resource routers ---------------------------------------------------------------------------
const mounts = {
  courses: '/courses',
  modules: '/modules',
  lessons: '/lessons',
  batches: '/batches',
  students: '/students',
  enquiries: '/enquiries',
  staff: '/staff',
  attendance: '/attendance',
  assignments: '/assignments',
  submissions: '/submissions',
  examinations: '/examinations',
  examResults: '/exam-results',
  invoices: '/invoices',
  payments: '/payments',
  jobs: '/jobs',
  jobApplications: '/job-applications',
  interviews: '/interviews',
  certificates: '/certificates',
  documents: '/documents',
  notifications: '/notifications',
  activityLogs: '/activity-logs',
  lessonProgress: '/lesson-progress',
};
for (const [key, mount] of Object.entries(mounts)) router.use(mount, registry[key].router());

module.exports = router;
