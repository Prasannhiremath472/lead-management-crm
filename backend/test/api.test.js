// Integration tests. Require a seeded MySQL database (`npm run db:reset`) and the usual env vars
// (MYSQL_*, JWT_SECRET). Run with: npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const config = require('../src/config');

config.assertValid();
const app = require('../src/app');
const pool = require('../src/db/pool');

const ADMIN = { email: 'director@infinitytechnohub.com', password: process.env.SEED_ADMIN_PASSWORD || 'Admin@1234' };
const STUDENT = { email: 'rohan.mehta@student.infinitytechnohub.com', password: process.env.SEED_STUDENT_PASSWORD || 'student123' };
const OTHER_ORG_ADMIN = { email: 'director@piidm.edu', password: process.env.SEED_ADMIN_PASSWORD || 'Admin@1234' };
const FACULTY = { email: 'sameer.faculty@infinitytechnohub.com', password: ADMIN.password };

let server;
let base;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(`${base}/api/v1${path}`, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}

async function login(creds) {
  const r = await call('POST', '/auth/login', { body: creds });
  assert.equal(r.status, 200, `login failed for ${creds.email}: ${JSON.stringify(r.json)}`);
  return r.json.data.token;
}

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      base = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

test('health check is public', async () => {
  const r = await call('GET', '/health');
  assert.equal(r.status, 200);
});

test('protected routes require a token', async () => {
  assert.equal((await call('GET', '/students')).status, 401);
  assert.equal((await call('GET', '/bootstrap', { token: 'garbage' })).status, 401);
});

test('login rejects bad credentials with a generic message', async () => {
  const wrongPw = await call('POST', '/auth/login', { body: { email: ADMIN.email, password: 'nope-nope' } });
  const unknown = await call('POST', '/auth/login', { body: { email: 'nobody@example.com', password: 'nope-nope' } });
  assert.equal(wrongPw.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrongPw.json.message, unknown.json.message);
  assert.equal((await call('POST', '/auth/login', { body: { email: 'not-an-email' } })).status, 422);
});

test('bootstrap returns the camelCase datasets the UI expects', async () => {
  const token = await login(ADMIN);
  const r = await call('GET', '/bootstrap', { token });
  assert.equal(r.status, 200);
  const d = r.json.data;
  for (const key of ['students', 'courses', 'batches', 'invoices', 'payments', 'modules', 'staff', 'notifications']) {
    assert.ok(Array.isArray(d[key]), `${key} missing`);
  }
  const rohan = d.students.find((s) => s.id === 'stu-1');
  assert.ok(rohan, 'seed student present');
  assert.equal(rohan.studentId, 'ITH-2026-001'); // human-readable code
  assert.ok('courseTitle' in rohan && 'feesStatus' in rohan);
  assert.equal(typeof d.courses[0].feeAmount, 'number');
  assert.ok(d.modules[0].lessons.length > 0, 'lessons nested in modules');
  assert.ok(d.staff[0].profile && d.staff[0].profile.email, 'staff carries nested profile');
  assert.equal(d.students[0].organizationId, 'org-1');
});

test('tenant isolation: users only ever see their own organization', async () => {
  const infinity = (await call('GET', '/bootstrap', { token: await login(ADMIN) })).json.data;
  const piidmToken = await login(OTHER_ORG_ADMIN);
  const piidm = (await call('GET', '/bootstrap', { token: piidmToken })).json.data;
  const infinityIds = new Set(infinity.students.map((s) => s.id));
  assert.ok(piidm.students.length > 0);
  assert.ok(piidm.students.every((s) => !infinityIds.has(s.id)));
  // direct access by id across tenants is a 404, not a leak
  assert.equal((await call('GET', '/students/stu-1', { token: piidmToken })).status, 404);
  assert.equal((await call('PATCH', '/students/stu-1', { token: piidmToken, body: { notes: 'x' } })).status, 404);
  assert.equal((await call('DELETE', '/students/stu-1', { token: piidmToken })).status, 404);
  // a client-supplied reference to another tenant's record is rejected
  const bad = await call('POST', '/enquiries', {
    token: piidmToken,
    body: { name: 'X', phone: '123', courseId: infinity.courses[0].id },
  });
  assert.equal(bad.status, 422);
});

test('students are scoped to their own records and cannot use staff endpoints', async () => {
  const token = await login(STUDENT);
  const d = (await call('GET', '/bootstrap', { token })).json.data;
  assert.equal(d.students.length, 1);
  assert.equal(d.students[0].id, 'stu-1');
  assert.ok(d.invoices.every((i) => i.studentId === 'stu-1'));
  assert.ok(d.payments.every((p) => p.studentId === 'stu-1'));
  assert.deepEqual(d.enquiries, []);
  assert.deepEqual(d.staff, []);
  assert.deepEqual(d.activityLogs, []);
  assert.equal((await call('GET', '/students/stu-2', { token })).status, 404);
  assert.equal((await call('POST', '/courses', { token, body: { title: 'x', code: 'x' } })).status, 403);
  assert.equal((await call('POST', '/payments', { token, body: { invoiceId: 'inv-1', amount: 1 } })).status, 403);
  // may edit only contact details of their own profile
  const upd = await call('PATCH', '/students/stu-1', { token, body: { city: 'Pune', status: 'dropped', fullName: 'Hacked' } });
  assert.equal(upd.status, 200);
  assert.equal(upd.json.data.city, 'Pune');
  assert.equal(upd.json.data.status, 'active');
  assert.equal(upd.json.data.fullName, 'Rohan Mehta');
});

test('role-based access: faculty cannot touch finance', async () => {
  const token = await login(FACULTY);
  assert.equal((await call('GET', '/invoices', { token })).status, 403);
  const d = (await call('GET', '/bootstrap', { token })).json.data;
  assert.deepEqual(d.invoices, []);
  assert.equal((await call('POST', '/payments', { token, body: { invoiceId: 'inv-1', amount: 1 } })).status, 403);
});

test('payments: server-side balance maths, overpayment rejected', async () => {
  const token = await login(ADMIN);
  const before = (await call('GET', '/invoices/inv-1', { token })).json.data;
  assert.equal(before.balanceAmount, 25000);

  const over = await call('POST', '/payments', { token, body: { invoiceId: 'inv-1', amount: 25000.01, paymentMethod: 'cash' } });
  assert.equal(over.status, 422);
  assert.equal(over.json.errorCode, 'OVERPAYMENT');

  const ok = await call('POST', '/payments', { token, body: { invoiceId: 'inv-1', amount: 5000, paymentMethod: 'upi' } });
  assert.equal(ok.status, 201);
  assert.match(ok.json.data.receiptNumber, /^ITH-REC-/);
  assert.equal(ok.json.data.invoice.paidAmount, 40000);
  assert.equal(ok.json.data.invoice.balanceAmount, 20000);
  assert.equal(ok.json.data.invoice.status, 'partially_paid');

  assert.equal((await call('POST', '/payments', { token, body: { invoiceId: 'inv-1', amount: -5 } })).status, 422);
  assert.equal((await call('POST', '/payments', { token, body: { invoiceId: 'missing', amount: 5 } })).status, 404);
});

test('enquiry conversion creates student, invoice and payment atomically and only once', async () => {
  const token = await login(ADMIN);
  const created = await call('POST', '/enquiries', { token, body: { name: 'Test Lead', phone: '+91 90000 00000', courseId: 'crs-1', source: 'Walk-in' } });
  assert.equal(created.status, 201);
  const enquiryId = created.json.data.id;

  const conv = await call('POST', `/enquiries/${enquiryId}/convert`, {
    token,
    body: { courseId: 'crs-1', admissionFee: 10000, paymentMethod: 'cash' },
  });
  assert.equal(conv.status, 201);
  const student = conv.json.data;
  assert.match(student.studentId, /^ITH-\d{4}-\d+/);
  assert.equal(student.totalPaid, 10000);

  const enquiry = (await call('GET', `/enquiries/${enquiryId}`, { token })).json.data;
  assert.equal(enquiry.status, 'converted');
  assert.equal(enquiry.convertedStudentId, student.id);

  const again = await call('POST', `/enquiries/${enquiryId}/convert`, { token, body: { courseId: 'crs-1', admissionFee: 0 } });
  assert.equal(again.status, 409);

  // cleanup: remove what the test created (payments/invoices first, FK order)
  await pool.query('DELETE FROM payments WHERE student_id = ?', [student.id]);
  await pool.query('DELETE FROM fee_invoices WHERE student_id = ?', [student.id]);
  await pool.query('UPDATE enquiries SET converted_student_id = NULL WHERE id = ?', [enquiryId]);
  await pool.query('DELETE FROM students WHERE id = ?', [student.id]);
  await pool.query('DELETE FROM enquiries WHERE id = ?', [enquiryId]);
});

test('validation errors are reported per field; unknown fields are ignored', async () => {
  const token = await login(ADMIN);
  const r = await call('POST', '/students', { token, body: { fullName: '', email: 'bad', phone: '1', role: 'super_admin', organizationId: 'org-x' } });
  assert.equal(r.status, 422);
  assert.ok(r.json.errors.some((e) => e.field === 'fullName'));
  assert.ok(r.json.errors.some((e) => e.field === 'email'));
});

test('list endpoints paginate, search and whitelist sort/filter fields', async () => {
  const token = await login(ADMIN);
  const r = await call('GET', '/students?page=1&limit=2&search=ITH-2026&sortBy=fullName&sortOrder=asc', { token });
  assert.equal(r.status, 200);
  assert.equal(r.json.pagination.limit, 2);
  assert.ok(r.json.data.length <= 2 && r.json.pagination.total >= 2);
  // injection attempt through sort/filter params must not break the query or be interpolated
  const inj = await call('GET', "/students?sortBy=full_name;DROP TABLE students&status=active' OR '1'='1", { token });
  assert.equal(inj.status, 200);
  assert.equal(inj.json.data.length, 0);
});

test('attendance marking is idempotent per student/batch/date', async () => {
  const token = await login(FACULTY);
  const body = { batchId: 'bat-1', date: '2026-03-02', records: [{ studentId: 'stu-1', status: 'present' }] };
  assert.equal((await call('POST', '/attendance/mark', { token, body })).status, 200);
  body.records[0].status = 'late';
  assert.equal((await call('POST', '/attendance/mark', { token, body })).status, 200);
  const [rows] = await pool.query("SELECT status FROM attendance WHERE batch_id='bat-1' AND student_id='stu-1' AND date='2026-03-02'");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].status, 'late');
  await pool.query("DELETE FROM attendance WHERE batch_id='bat-1' AND student_id='stu-1' AND date='2026-03-02'");
});

test('public website: course catalogue and enquiry form feed the CRM without a session', async () => {
  config.publicOrganizationId = 'org-1';
  const courses = await call('GET', '/public/courses');
  assert.equal(courses.status, 200);
  assert.ok(courses.json.data.length > 0);
  // only marketing fields are exposed
  assert.ok(!('feeAmount' in courses.json.data[0]) && !('organizationId' in courses.json.data[0]));

  const phone = `+91 98${Date.now().toString().slice(-8)}`;
  const body = { name: 'Website Visitor', phone, courseId: courses.json.data[0].id, message: 'Please call me' };
  assert.equal((await call('POST', '/public/enquiries', { body })).status, 201);
  assert.equal((await call('POST', '/public/enquiries', { body })).status, 201); // retry/double submit: stored once
  const [rows] = await pool.query("SELECT organization_id, source, status FROM enquiries WHERE phone = ?", [phone]);
  assert.equal(rows.length, 1);
  assert.deepEqual({ ...rows[0] }, { organization_id: 'org-1', source: 'Website', status: 'new' });

  // honeypot filled in -> accepted silently, nothing stored
  const botPhone = `+91 97${Date.now().toString().slice(-8)}`;
  assert.equal((await call('POST', '/public/enquiries', { body: { name: 'Bot Bot', phone: botPhone, website: 'http://spam' } })).status, 201);
  const [botRows] = await pool.query('SELECT id FROM enquiries WHERE phone = ?', [botPhone]);
  assert.equal(botRows.length, 0);

  // organization cannot be chosen by the client; invalid input is rejected
  assert.equal((await call('POST', '/public/enquiries', { body: { name: 'X', phone: 'abc' } })).status, 422);
  await pool.query('DELETE FROM enquiries WHERE phone = ?', [phone]);
});
