import { toast } from 'sonner';
import {
  Student,
  Enquiry,
  Course,
  Batch,
  AttendanceRecord,
  Assignment,
  AssignmentSubmission,
  Examination,
  ExamResult,
  FeeInvoice,
  Payment,
  Job,
  JobApplication,
  Interview,
  Certificate,
  StudentDocument,
  NotificationItem,
  StaffMember,
  ActivityLog,
  CourseModule,
  LessonProgress,
} from '../types';
import {
  generateStudentId,
  generateInvoiceNumber,
  generateReceiptNumber,
  generateCertificateCode,
} from '../lib/utils';
import { api, ApiError } from './api';

/**
 * Client data store.
 *
 * The UI reads synchronously from an in-memory cache (getX()) and subscribes via subscribeToStore().
 * Data lives on the server: `initStore()` loads everything the signed-in role may see in one request
 * (GET /bootstrap). Every mutation updates the cache immediately (optimistic UI), then writes through
 * to the REST API in order; once the writes settle the cache is replaced with the server's
 * authoritative data (server-generated numbers, derived invoice balances, ...). A rejected write shows
 * the server's message and rolls the cache back by reloading.
 */

interface AppState {
  students: Student[];
  enquiries: Enquiry[];
  courses: Course[];
  batches: Batch[];
  modules: CourseModule[];
  lessonProgress: LessonProgress[];
  invoices: FeeInvoice[];
  payments: Payment[];
  attendance: AttendanceRecord[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  examinations: Examination[];
  examResults: ExamResult[];
  jobs: Job[];
  jobApplications: JobApplication[];
  interviews: Interview[];
  certificates: Certificate[];
  documents: StudentDocument[];
  notifications: NotificationItem[];
  staff: StaffMember[];
  activityLogs: ActivityLog[];
}

const emptyState = (): AppState => ({
  students: [],
  enquiries: [],
  courses: [],
  batches: [],
  modules: [],
  lessonProgress: [],
  invoices: [],
  payments: [],
  attendance: [],
  assignments: [],
  submissions: [],
  examinations: [],
  examResults: [],
  jobs: [],
  jobApplications: [],
  interviews: [],
  certificates: [],
  documents: [],
  notifications: [],
  staff: [],
  activityLogs: [],
});

let state: AppState = emptyState();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeToStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// ---------------- SYNC ENGINE ----------------
let pending = 0; // writes queued or in flight
let version = 0; // bumped on every optimistic mutation
let writeQueue: Promise<void> = Promise.resolve();
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
let active = false; // true between initStore() and clearStore()

const withDefaults = (data: Partial<AppState>): AppState => ({ ...emptyState(), ...data });

/** Loads the full dataset for the signed-in user. Rejects (ApiError) if the request fails. */
export async function initStore(): Promise<void> {
  const data = await api<Partial<AppState>>('GET', '/bootstrap');
  state = withDefaults(data);
  active = true;
  notify();
}

/** Drops all cached data (used on sign-out). */
export function clearStore(): void {
  active = false;
  if (refreshTimer) clearTimeout(refreshTimer);
  pending = 0;
  version += 1;
  writeQueue = Promise.resolve();
  state = emptyState();
  notify();
}

async function refresh() {
  if (!active) return;
  const startedAt = version;
  try {
    const data = await api<Partial<AppState>>('GET', '/bootstrap');
    // Ignore the snapshot if the user changed something meanwhile; the next settled write refreshes again.
    if (!active || startedAt !== version || pending > 0) return;
    state = withDefaults(data);
    notify();
  } catch (err) {
    console.warn('Store refresh failed:', err);
  }
}

function scheduleRefresh(delay = 120) {
  if (!active || pending > 0) return;
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(refresh, delay);
}

if (typeof document !== 'undefined') {
  // Pick up changes made by other users when the tab regains focus.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') scheduleRefresh(0);
  });
}

function reportError(err: unknown) {
  if (err instanceof ApiError) {
    if (err.status === 401) return; // session handling is done by the auth layer
    toast.error(err.friendlyMessage);
  } else {
    toast.error('Something went wrong while saving your changes');
  }
}

/** Applies an optimistic change to the cache. */
function commit(next: Partial<AppState>) {
  state = { ...state, ...next };
  version += 1;
  notify();
}

/** Queues a server write; writes execute strictly in the order they were issued. */
function send<T = any>(request: () => Promise<T>, onSuccess?: (result: T) => void) {
  pending += 1;
  writeQueue = writeQueue
    .then(request)
    .then((result) => onSuccess?.(result))
    .catch(reportError)
    .finally(() => {
      pending -= 1;
      scheduleRefresh();
    });
}

const strip = <T extends object>(obj: T, keys: string[]): Partial<T> => {
  const out: any = { ...obj };
  keys.forEach((k) => delete out[k]);
  return out;
};

// ---------------- ACTIVITY LOGGING ----------------
// The server records audit entries for every mutation; this only adds an immediate local entry
// (replaced by the authoritative list on the next refresh).
export function logActivity(
  action: string,
  entityType: string,
  entityId?: string,
  details?: Record<string, any>,
  userName = 'Administrator',
  userRole = 'super_admin'
) {
  const newLog: ActivityLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    userName,
    userRole,
    action,
    entityType,
    entityId,
    details,
    createdAt: new Date().toISOString(),
  };
  state = { ...state, activityLogs: [newLog, ...state.activityLogs].slice(0, 200) };
  notify();
}

// ---------------- STUDENTS ----------------
export function getStudents(): Student[] {
  return state.students;
}

export function getStudentById(id: string): Student | undefined {
  return state.students.find((s) => s.id === id || s.studentId === id);
}

export function addStudent(studentData: Omit<Student, 'id' | 'studentId' | 'createdAt' | 'updatedAt'>): Student {
  const newStudent: Student = {
    ...studentData,
    id: `stu-${Date.now()}`,
    studentId: generateStudentId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  let invoices = state.invoices;
  // Enrolled students get a tuition invoice (the server creates the authoritative one).
  if (newStudent.enrolledCourseId) {
    const course = state.courses.find((c) => c.id === newStudent.enrolledCourseId);
    if (course) {
      const inv: FeeInvoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber: generateInvoiceNumber(),
        studentId: newStudent.id,
        courseId: course.id,
        title: `${course.title} - Tuition Fee`,
        subtotalAmount: course.feeAmount,
        discountAmount: 0,
        taxAmount: 0,
        totalAmount: course.feeAmount,
        paidAmount: 0,
        balanceAmount: course.feeAmount,
        status: 'pending',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      };
      invoices = [inv, ...invoices];
    }
  }

  commit({ students: [newStudent, ...state.students], invoices });
  logActivity('New Student Registered', 'student', newStudent.id, {
    name: newStudent.fullName,
    studentId: newStudent.studentId,
  });
  send(() => api('POST', '/students', strip(newStudent, ['studentId', 'createdAt', 'updatedAt'])));
  return newStudent;
}

export function updateStudent(id: string, updates: Partial<Student>): Student | null {
  const existing = state.students.find((s) => s.id === id);
  if (!existing) return null;

  const updated: Student = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  commit({ students: state.students.map((s) => (s.id === id ? updated : s)) });
  logActivity('Student Updated', 'student', id, { name: updated.fullName });
  send(() => api('PATCH', `/students/${id}`, strip(updates, ['id', 'studentId', 'createdAt', 'updatedAt'])));
  return updated;
}

export function deleteStudent(id: string): boolean {
  const existing = state.students.find((s) => s.id === id);
  if (!existing) return false;

  commit({ students: state.students.filter((s) => s.id !== id) });
  logActivity('Student Archived/Deleted', 'student', id, { name: existing.fullName });
  send(() => api('DELETE', `/students/${id}`));
  return true;
}

// ---------------- ENQUIRIES (LEADS CRM) ----------------
export function getEnquiries(): Enquiry[] {
  return state.enquiries;
}

export function addEnquiry(enquiryData: Omit<Enquiry, 'id' | 'createdAt' | 'updatedAt'>): Enquiry {
  const newEnq: Enquiry = {
    ...enquiryData,
    id: `enq-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  commit({ enquiries: [newEnq, ...state.enquiries] });
  logActivity('New Enquiry Created', 'enquiry', newEnq.id, { name: newEnq.name, status: newEnq.status });
  send(() => api('POST', '/enquiries', strip(newEnq, ['createdAt', 'updatedAt', 'convertedStudentId'])));
  return newEnq;
}

export function updateEnquiry(id: string, updates: Partial<Enquiry>): Enquiry | null {
  const existing = state.enquiries.find((e) => e.id === id);
  if (!existing) return null;

  const updated: Enquiry = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  commit({ enquiries: state.enquiries.map((e) => (e.id === id ? updated : e)) });
  logActivity('Enquiry Updated', 'enquiry', id, { name: updated.name, status: updated.status });
  send(() => api('PATCH', `/enquiries/${id}`, strip(updates, ['id', 'createdAt', 'updatedAt', 'convertedStudentId'])));
  return updated;
}

export function deleteEnquiry(id: string): boolean {
  commit({ enquiries: state.enquiries.filter((e) => e.id !== id) });
  send(() => api('DELETE', `/enquiries/${id}`));
  return true;
}

export function convertEnquiryToAdmission(
  enquiryId: string,
  data: {
    courseId: string;
    batchId?: string;
    admissionFee: number;
    paymentMethod: 'upi' | 'cash' | 'bank_transfer' | 'card' | 'other';
    transactionRef?: string;
  }
): Student {
  const enquiry = state.enquiries.find((e) => e.id === enquiryId);
  if (!enquiry) throw new Error('Enquiry not found');

  const course = state.courses.find((c) => c.id === data.courseId);
  const now = new Date().toISOString();

  const newStudent: Student = {
    id: `stu-${Date.now()}`,
    studentId: generateStudentId(),
    fullName: enquiry.name,
    email: enquiry.email || `${enquiry.name.toLowerCase().replace(/\s+/g, '.')}@student.invalid`,
    phone: enquiry.phone,
    enrolledCourseId: data.courseId,
    enrolledBatchId: data.batchId,
    admissionDate: now.split('T')[0],
    admissionStatus: 'enrolled',
    status: 'active',
    purposeOfJoining: enquiry.notes,
    createdAt: now,
    updatedAt: now,
  };

  const totalAmount = course ? course.feeAmount : data.admissionFee;
  const newInvoice: FeeInvoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber: generateInvoiceNumber(),
    studentId: newStudent.id,
    courseId: data.courseId,
    title: course ? `${course.title} - Tuition Fee` : 'Admission & Tuition Fee',
    subtotalAmount: totalAmount,
    discountAmount: 0,
    taxAmount: 0,
    totalAmount,
    paidAmount: data.admissionFee,
    balanceAmount: Math.max(0, totalAmount - data.admissionFee),
    status: data.admissionFee >= totalAmount ? 'paid' : data.admissionFee > 0 ? 'partially_paid' : 'pending',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: now,
  };

  let payments = state.payments;
  if (data.admissionFee > 0) {
    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      receiptNumber: generateReceiptNumber(),
      invoiceId: newInvoice.id,
      studentId: newStudent.id,
      amount: data.admissionFee,
      paymentMethod: data.paymentMethod,
      transactionReference: data.transactionRef || 'ADMISSION-TOKEN',
      paymentDate: now.split('T')[0],
      collectedBy: 'Admissions Office',
      notes: 'Initial admission fee payment',
    };
    payments = [newPayment, ...payments];
  }

  commit({
    students: [newStudent, ...state.students],
    enquiries: state.enquiries.map((e) =>
      e.id === enquiryId ? { ...e, status: 'converted', convertedStudentId: newStudent.id, updatedAt: now } : e
    ),
    invoices: [newInvoice, ...state.invoices],
    payments,
  });
  logActivity('Enquiry Converted to Admission', 'student', newStudent.id, {
    studentName: newStudent.fullName,
    studentId: newStudent.studentId,
    course: course?.title,
  });
  send(() =>
    api('POST', `/enquiries/${enquiryId}/convert`, {
      id: newStudent.id,
      courseId: data.courseId,
      batchId: data.batchId || null,
      admissionFee: data.admissionFee,
      paymentMethod: data.paymentMethod,
      transactionRef: data.transactionRef,
    })
  );
  return newStudent;
}

// ---------------- COURSES & MODULES ----------------
export function getCourses(): Course[] {
  return state.courses;
}

export function addCourse(courseData: Omit<Course, 'id' | 'createdAt'>): Course {
  const newCourse: Course = {
    ...courseData,
    id: `crs-${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0],
  };
  commit({ courses: [newCourse, ...state.courses] });
  logActivity('Course Created', 'course', newCourse.id, { title: newCourse.title });
  send(() => api('POST', '/courses', strip(newCourse, ['createdAt', 'modulesCount', 'lessonsCount'])));
  return newCourse;
}

export function updateCourse(id: string, updates: Partial<Course>): Course | null {
  const existing = state.courses.find((c) => c.id === id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };
  commit({ courses: state.courses.map((c) => (c.id === id ? updated : c)) });
  send(() => api('PATCH', `/courses/${id}`, strip(updates, ['id', 'createdAt', 'modulesCount', 'lessonsCount'])));
  return updated;
}

export function getModulesByCourseId(courseId: string): CourseModule[] {
  return state.modules.filter((m) => m.courseId === courseId);
}

export function addModule(courseId: string, title: string, description?: string): CourseModule {
  const current = state.modules.filter((m) => m.courseId === courseId);
  const newMod: CourseModule = {
    id: `mod-${Date.now()}`,
    courseId,
    title,
    description,
    orderIndex: current.length + 1,
    durationHours: 15,
    lessons: [],
  };
  commit({ modules: [...state.modules, newMod] });
  send(() => api('POST', '/modules', strip(newMod, ['lessons'])));
  return newMod;
}

export function addLessonToModule(
  moduleId: string,
  lessonData: { title: string; description?: string; videoUrl?: string; durationMinutes?: number }
) {
  const lessonId = `les-${Date.now()}`;
  let created: any = null;
  commit({
    modules: state.modules.map((m) => {
      if (m.id !== moduleId) return m;
      created = {
        id: lessonId,
        moduleId,
        title: lessonData.title,
        description: lessonData.description,
        videoUrl: lessonData.videoUrl || 'https://www.youtube.com/watch?v=ahCwqrYqo9o',
        durationMinutes: lessonData.durationMinutes || 45,
        orderIndex: m.lessons.length + 1,
      };
      return { ...m, lessons: [...m.lessons, created] };
    }),
  });
  if (created) send(() => api('POST', '/lessons', created));
}

export function getLessonProgress(studentId: string): LessonProgress[] {
  return state.lessonProgress.filter((lp) => lp.studentId === studentId);
}

export function markLessonComplete(studentId: string, lessonId: string, isCompleted: boolean) {
  const existing = state.lessonProgress.find((lp) => lp.studentId === studentId && lp.lessonId === lessonId);
  const completedAt = isCompleted ? new Date().toISOString() : undefined;
  if (existing) {
    commit({
      lessonProgress: state.lessonProgress.map((lp) =>
        lp.id === existing.id ? { ...lp, isCompleted, completedAt } : lp
      ),
    });
  } else {
    commit({
      lessonProgress: [
        ...state.lessonProgress,
        { id: `lp-${Date.now()}`, studentId, lessonId, isCompleted, completedAt },
      ],
    });
  }
  send(() => api('PUT', '/lesson-progress', { studentId, lessonId, isCompleted }));
}

// ---------------- BATCHES ----------------
export function getBatches(): Batch[] {
  return state.batches;
}

export function addBatch(batchData: Omit<Batch, 'id' | 'enrolledCount'>): Batch {
  const newBatch: Batch = { ...batchData, id: `bat-${Date.now()}`, enrolledCount: 0 };
  commit({ batches: [newBatch, ...state.batches] });
  logActivity('Batch Created', 'batch', newBatch.id, { name: newBatch.name });
  send(() => api('POST', '/batches', strip(newBatch, ['enrolledCount'])));
  return newBatch;
}

export function updateBatch(id: string, updates: Partial<Batch>): Batch | null {
  const existing = state.batches.find((b) => b.id === id);
  if (!existing) return null;
  const updated = { ...existing, ...updates };
  commit({ batches: state.batches.map((b) => (b.id === id ? updated : b)) });
  send(() => api('PATCH', `/batches/${id}`, strip(updates, ['id', 'enrolledCount'])));
  return updated;
}

// ---------------- ATTENDANCE ----------------
export function getAttendance(): AttendanceRecord[] {
  return state.attendance;
}

export function markAttendance(
  batchId: string,
  date: string,
  records: { studentId: string; status: 'present' | 'absent' | 'late' | 'leave'; remarks?: string }[]
) {
  // One record per student/batch/date: update if present, append otherwise.
  const updatedAttendance = [...state.attendance];
  records.forEach((rec) => {
    const idx = updatedAttendance.findIndex(
      (a) => a.batchId === batchId && a.studentId === rec.studentId && a.date === date
    );
    if (idx >= 0) {
      updatedAttendance[idx] = { ...updatedAttendance[idx], status: rec.status, remarks: rec.remarks };
    } else {
      updatedAttendance.push({
        id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        batchId,
        studentId: rec.studentId,
        date,
        status: rec.status,
        remarks: rec.remarks,
      });
    }
  });

  commit({ attendance: updatedAttendance });
  logActivity('Attendance Marked', 'attendance', batchId, { date, count: records.length });
  send(() => api('POST', '/attendance/mark', { batchId, date, records }));
}

// ---------------- ASSIGNMENTS ----------------
export function getAssignments(): Assignment[] {
  return state.assignments;
}

export function addAssignment(data: Omit<Assignment, 'id' | 'createdAt'>): Assignment {
  const newAsg: Assignment = { ...data, id: `asg-${Date.now()}`, createdAt: new Date().toISOString() };
  commit({ assignments: [newAsg, ...state.assignments] });
  logActivity('Assignment Created', 'assignment', newAsg.id, { title: newAsg.title });
  send(() => api('POST', '/assignments', strip(newAsg, ['createdAt', 'createdBy'])));
  return newAsg;
}

export function getSubmissions(): AssignmentSubmission[] {
  return state.submissions;
}

export function submitAssignment(
  assignmentId: string,
  studentId: string,
  data: { fileUrl: string; fileName: string; submissionText?: string }
): AssignmentSubmission {
  const existing = state.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
  const now = new Date().toISOString();

  let sub: AssignmentSubmission;
  if (existing) {
    sub = { ...existing, ...data, status: 'submitted', submittedAt: now };
    commit({ submissions: state.submissions.map((s) => (s.id === existing.id ? sub : s)) });
  } else {
    sub = { id: `sub-${Date.now()}`, assignmentId, studentId, ...data, status: 'submitted', submittedAt: now };
    commit({ submissions: [sub, ...state.submissions] });
  }

  logActivity('Assignment Submitted', 'submission', sub.id, { studentId, assignmentId });
  send(() => api('POST', `/assignments/${assignmentId}/submissions`, data));
  return sub;
}

export function evaluateSubmission(
  submissionId: string,
  marksObtained: number,
  feedback: string,
  evaluator = 'Prof. Sameer Joshi'
): AssignmentSubmission | null {
  const sub = state.submissions.find((s) => s.id === submissionId);
  if (!sub) return null;

  const updated: AssignmentSubmission = {
    ...sub,
    marksObtained,
    feedback,
    status: 'evaluated',
    evaluatedBy: evaluator,
    evaluatedAt: new Date().toISOString(),
  };
  commit({ submissions: state.submissions.map((s) => (s.id === submissionId ? updated : s)) });
  logActivity('Submission Evaluated', 'submission', submissionId, { marks: marksObtained, evaluator });
  send(() => api('PATCH', `/submissions/${submissionId}/evaluate`, { marksObtained, feedback }));
  return updated;
}

// ---------------- EXAMINATIONS ----------------
export function getExaminations(): Examination[] {
  return state.examinations;
}

export function addExamination(data: Omit<Examination, 'id'>): Examination {
  const exam: Examination = { ...data, id: `exm-${Date.now()}` };
  commit({ examinations: [exam, ...state.examinations] });
  logActivity('Exam Scheduled', 'examination', exam.id, { title: exam.title });
  send(() => api('POST', '/examinations', exam));
  return exam;
}

export function getExamResults(): ExamResult[] {
  return state.examResults;
}

export function recordExamResult(resultData: {
  examinationId: string;
  studentId: string;
  marksObtained: number;
  remarks?: string;
}): ExamResult {
  const exam = state.examinations.find((e) => e.id === resultData.examinationId);
  const total = exam ? exam.totalMarks : 100;
  const pass = exam ? exam.passingMarks : 40;
  const percentage = Math.round((resultData.marksObtained / total) * 100);

  const existing = state.examResults.find(
    (r) => r.examinationId === resultData.examinationId && r.studentId === resultData.studentId
  );

  let result: ExamResult;
  if (existing) {
    result = {
      ...existing,
      marksObtained: resultData.marksObtained,
      percentage,
      isPassed: resultData.marksObtained >= pass,
      remarks: resultData.remarks,
    };
    commit({ examResults: state.examResults.map((r) => (r.id === existing.id ? result : r)) });
  } else {
    result = {
      id: `res-${Date.now()}`,
      examinationId: resultData.examinationId,
      studentId: resultData.studentId,
      marksObtained: resultData.marksObtained,
      percentage,
      isPassed: resultData.marksObtained >= pass,
      remarks: resultData.remarks,
    };
    commit({ examResults: [result, ...state.examResults] });
  }

  logActivity('Exam Result Recorded', 'exam_result', result.id, {
    studentId: resultData.studentId,
    marks: resultData.marksObtained,
  });
  send(() =>
    api('POST', `/examinations/${resultData.examinationId}/results`, {
      studentId: resultData.studentId,
      marksObtained: resultData.marksObtained,
      remarks: resultData.remarks,
    })
  );
  return result;
}

// ---------------- FEES & PAYMENTS ----------------
export function getInvoices(): FeeInvoice[] {
  return state.invoices;
}

export function addInvoice(data: Omit<FeeInvoice, 'id' | 'invoiceNumber' | 'createdAt' | 'balanceAmount'>): FeeInvoice {
  const total = data.totalAmount;
  const paid = data.paidAmount || 0;

  const inv: FeeInvoice = {
    ...data,
    id: `inv-${Date.now()}`,
    invoiceNumber: generateInvoiceNumber(),
    balanceAmount: Math.max(0, total - paid),
    createdAt: new Date().toISOString(),
  };
  commit({ invoices: [inv, ...state.invoices] });
  logActivity('Fee Invoice Generated', 'fee_invoice', inv.id, { invoiceNumber: inv.invoiceNumber, total: inv.totalAmount });
  send(() =>
    api('POST', '/invoices', {
      id: inv.id,
      studentId: inv.studentId,
      courseId: inv.courseId,
      title: inv.title,
      subtotalAmount: inv.subtotalAmount,
      discountAmount: inv.discountAmount,
      taxAmount: inv.taxAmount,
      dueDate: inv.dueDate,
      notes: inv.notes,
    })
  );
  return inv;
}

export function getPayments(): Payment[] {
  return state.payments;
}

export function recordPayment(paymentData: {
  invoiceId: string;
  studentId: string;
  amount: number;
  paymentMethod: 'upi' | 'cash' | 'bank_transfer' | 'card' | 'other';
  transactionReference?: string;
  paymentDate?: string;
  collectedBy?: string;
  notes?: string;
}): Payment {
  const invoice = state.invoices.find((i) => i.id === paymentData.invoiceId);
  if (!invoice) throw new Error('Invoice not found');

  const newPaidAmount = invoice.paidAmount + paymentData.amount;
  const newBalance = Math.max(0, invoice.totalAmount - newPaidAmount);
  const newStatus = newPaidAmount >= invoice.totalAmount ? 'paid' : newPaidAmount > 0 ? 'partially_paid' : 'pending';

  const newPayment: Payment = {
    id: `pay-${Date.now()}`,
    receiptNumber: generateReceiptNumber(),
    invoiceId: paymentData.invoiceId,
    studentId: paymentData.studentId,
    amount: paymentData.amount,
    paymentMethod: paymentData.paymentMethod,
    transactionReference: paymentData.transactionReference || 'REF-' + Date.now().toString().slice(-6),
    paymentDate: paymentData.paymentDate || new Date().toISOString().split('T')[0],
    collectedBy: paymentData.collectedBy || 'Accounts Team',
    notes: paymentData.notes,
  };

  commit({
    invoices: state.invoices.map((i) =>
      i.id === invoice.id ? { ...i, paidAmount: newPaidAmount, balanceAmount: newBalance, status: newStatus } : i
    ),
    payments: [newPayment, ...state.payments],
  });
  logActivity('Payment Recorded', 'payment', newPayment.id, {
    receiptNumber: newPayment.receiptNumber,
    amount: newPayment.amount,
    method: newPayment.paymentMethod,
  });
  send(() =>
    api('POST', '/payments', {
      id: newPayment.id,
      invoiceId: newPayment.invoiceId,
      amount: newPayment.amount,
      paymentMethod: newPayment.paymentMethod,
      transactionReference: newPayment.transactionReference,
      paymentDate: newPayment.paymentDate,
      notes: newPayment.notes,
    })
  );
  return newPayment;
}

// ---------------- PLACEMENTS & JOBS ----------------
export function getJobs(): Job[] {
  return state.jobs;
}

export function addJob(jobData: Omit<Job, 'id'>): Job {
  const newJob: Job = { ...jobData, id: `job-${Date.now()}` };
  commit({ jobs: [newJob, ...state.jobs] });
  logActivity('Job Opportunity Posted', 'job', newJob.id, { company: newJob.companyName, role: newJob.jobTitle });
  send(() => api('POST', '/jobs', newJob));
  return newJob;
}

export function getJobApplications(): JobApplication[] {
  return state.jobApplications;
}

export function applyForJob(jobId: string, studentId: string, resumeUrl?: string): JobApplication {
  const existing = state.jobApplications.find((ja) => ja.jobId === jobId && ja.studentId === studentId);
  if (existing) return existing;

  const newApp: JobApplication = {
    id: `ja-${Date.now()}`,
    jobId,
    studentId,
    resumeUrl: resumeUrl || 'https://infinitytechnohub.com/resumes/student-resume.pdf',
    status: 'applied',
    appliedAt: new Date().toISOString(),
  };
  commit({ jobApplications: [newApp, ...state.jobApplications] });
  logActivity('Job Application Submitted', 'job_application', newApp.id, { jobId, studentId });
  send(() => api('POST', `/jobs/${jobId}/applications`, { resumeUrl: newApp.resumeUrl }));
  return newApp;
}

export function updateJobApplication(id: string, updates: Partial<JobApplication>): JobApplication | null {
  const existing = state.jobApplications.find((ja) => ja.id === id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };
  commit({ jobApplications: state.jobApplications.map((ja) => (ja.id === id ? updated : ja)) });
  logActivity('Application Status Updated', 'job_application', id, { status: updated.status });
  send(() => api('PATCH', `/job-applications/${id}`, { status: updates.status, feedback: updates.feedback }));
  return updated;
}

export function getInterviews(): Interview[] {
  return state.interviews;
}

export function scheduleInterview(data: Omit<Interview, 'id'>): Interview {
  const newInt: Interview = { ...data, id: `int-${Date.now()}` };
  commit({
    interviews: [newInt, ...state.interviews],
    // The server moves the application to "interview_scheduled" as part of this request.
    jobApplications: state.jobApplications.map((a) =>
      a.id === data.jobApplicationId ? { ...a, status: 'interview_scheduled' as const } : a
    ),
  });
  logActivity('Interview Scheduled', 'interview', newInt.id, { date: newInt.interviewDate });
  send(() => api('POST', '/interviews', newInt));
  return newInt;
}

// ---------------- CERTIFICATES ----------------
export function getCertificates(): Certificate[] {
  return state.certificates;
}

export function issueCertificate(data: { studentId: string; courseId: string; grade?: string }): Certificate {
  const newCert: Certificate = {
    id: `cert-${Date.now()}`,
    certificateNumber: `CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    studentId: data.studentId,
    courseId: data.courseId,
    issueDate: new Date().toISOString().split('T')[0],
    verificationCode: generateCertificateCode(),
    grade: data.grade || 'A+ (Distinction)',
    status: 'issued',
  };
  commit({ certificates: [newCert, ...state.certificates] });
  logActivity('Certificate Issued', 'certificate', newCert.id, {
    certificateNumber: newCert.certificateNumber,
    studentId: data.studentId,
  });
  send(() =>
    api('POST', '/certificates', {
      id: newCert.id,
      studentId: data.studentId,
      courseId: data.courseId,
      grade: newCert.grade,
    })
  );
  return newCert;
}

// ---------------- DOCUMENTS ----------------
export function getDocuments(studentId?: string): StudentDocument[] {
  if (studentId) {
    return state.documents.filter((d) => d.studentId === studentId);
  }
  return state.documents;
}

export function uploadDocument(data: {
  studentId: string;
  title: string;
  documentType: StudentDocument['documentType'];
  filePath?: string;
}): StudentDocument {
  const newDoc: StudentDocument = {
    id: `doc-${Date.now()}`,
    studentId: data.studentId,
    title: data.title,
    documentType: data.documentType,
    filePath: data.filePath || `/uploads/${data.title.toLowerCase().replace(/\s+/g, '-')}.pdf`,
    status: 'pending_verification',
    uploadedAt: new Date().toISOString(),
  };
  commit({ documents: [newDoc, ...state.documents] });
  logActivity('Document Uploaded', 'document', newDoc.id, { title: newDoc.title, studentId: data.studentId });
  send(() =>
    api('POST', '/documents', {
      id: newDoc.id,
      studentId: newDoc.studentId,
      title: newDoc.title,
      documentType: newDoc.documentType,
      filePath: newDoc.filePath,
    })
  );
  return newDoc;
}

export function verifyDocument(
  docId: string,
  status: 'verified' | 'rejected',
  rejectionReason?: string
): StudentDocument | null {
  const existing = state.documents.find((d) => d.id === docId);
  if (!existing) return null;

  const updated: StudentDocument = {
    ...existing,
    status,
    rejectionReason: status === 'rejected' ? rejectionReason : undefined,
    verifiedAt: status === 'verified' ? new Date().toISOString() : undefined,
  };
  commit({ documents: state.documents.map((d) => (d.id === docId ? updated : d)) });
  logActivity('Document Verification Updated', 'document', docId, { status });
  send(() => api('PATCH', `/documents/${docId}/verify`, { status, rejectionReason }));
  return updated;
}

// ---------------- NOTIFICATIONS ----------------
export function getNotifications(): NotificationItem[] {
  return state.notifications;
}

export function addNotification(data: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>): NotificationItem {
  const notif: NotificationItem = {
    ...data,
    id: `notif-${Date.now()}`,
    createdAt: new Date().toISOString(),
    isRead: false,
  };
  commit({ notifications: [notif, ...state.notifications] });
  send(() =>
    api('POST', '/notifications', {
      id: notif.id,
      title: notif.title,
      message: notif.message,
      type: notif.type,
      targetAudience: notif.targetAudience,
      targetId: notif.targetId,
    })
  );
  return notif;
}

export function markNotificationAsRead(notifId: string) {
  commit({ notifications: state.notifications.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)) });
  send(() => api('POST', `/notifications/${notifId}/read`));
}

// ---------------- STAFF ----------------
export function getStaff(): StaffMember[] {
  return state.staff;
}

export function addStaff(data: Omit<StaffMember, 'id' | 'staffCode'>): StaffMember {
  const newStaff: StaffMember = {
    ...data,
    id: `stf-${Date.now()}`,
    staffCode: `STF-00${state.staff.length + 1}`,
  };
  commit({ staff: [newStaff, ...state.staff] });
  logActivity('Staff Account Created', 'staff', newStaff.id, { name: newStaff.fullName, role: newStaff.role });
  send(
    () =>
      api<{ temporaryPassword?: string }>('POST', '/staff', {
        id: newStaff.id,
        fullName: newStaff.fullName,
        email: newStaff.email,
        phone: newStaff.phone,
        designation: newStaff.designation,
        department: newStaff.department,
        role: newStaff.role,
        dateOfJoining: newStaff.dateOfJoining,
        qualifications: newStaff.qualifications,
        isActive: newStaff.isActive,
      }),
    (created) => {
      if (created?.temporaryPassword) {
        toast.info(`Temporary password for ${newStaff.email}: ${created.temporaryPassword}`, { duration: 30000 });
      }
    }
  );
  return newStaff;
}

export function updateStaff(id: string, updates: Partial<StaffMember>): StaffMember | null {
  const existing = state.staff.find((s) => s.id === id);
  if (!existing) return null;
  const updated = { ...existing, ...updates };
  commit({ staff: state.staff.map((s) => (s.id === id ? updated : s)) });
  send(() =>
    api(
      'PATCH',
      `/staff/${id}`,
      strip(updates, ['id', 'staffCode', 'profileId', 'email', 'permissions', 'profile', 'organizationId'])
    )
  );
  return updated;
}

// ---------------- ACTIVITY LOGS ----------------
export function getActivityLogs(): ActivityLog[] {
  return state.activityLogs;
}

// ---------------- SYSTEM RESET ----------------
/** Restores the organization's demo dataset on the server (super admin; demo deployments only). */
export async function resetToSeedData(): Promise<void> {
  await api('POST', '/system/reset-demo');
  await initStore();
}
