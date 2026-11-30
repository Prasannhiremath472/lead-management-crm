import { toast } from 'sonner';
import {
  Student,
  Enquiry,
  Course,
  Batch,
  AttendanceRecord,
  Assignment,
  Examination,
  ExamResult,
  FeeInvoice,
  Payment,
  Job,
  JobApplication,
  Interview,
  Certificate,
  AppNotification,
  ActivityLog,
  Staff,
  UserProfile,
  UserRole,
} from '@/console/types';
import { api, ApiError, tokenStore, AUTH_EXPIRED_EVENT } from './api';

/**
 * Client data store for the admin console.
 *
 * The UI reads synchronously from an in-memory cache and subscribes via subscribe(). All data lives on
 * the server: after sign-in (or when restoring a stored session) everything the user's role may see is
 * loaded in one request (GET /bootstrap). Mutations update the cache immediately (optimistic UI) and
 * write through to the REST API in order; once writes settle the cache is replaced with the server's
 * authoritative data (document numbers, balances, ...). A rejected write shows the server's message and
 * rolls the cache back by reloading.
 */

// Accounts used by the demo role switcher / quick sign-in buttons (real accounts created by the backend seed).
// Passwords come from VITE_DEMO_PASSWORD; leave it unset in production to disable the shortcuts.
const DEMO_ACCOUNTS: Partial<Record<UserRole, string>> = {
  super_admin: 'director@piidm.edu',
  admin: 'admin@piidm.edu',
  counsellor: 'priya.counsellor@piidm.edu',
  accounts: 'accounts@piidm.edu',
  faculty: 'sameer.faculty@piidm.edu',
  placement_officer: 'placements@piidm.edu',
};

export interface AuthResult {
  success: boolean;
  error?: string;
}

interface Snapshot {
  students: Student[];
  enquiries: Enquiry[];
  courses: Course[];
  batches: Batch[];
  invoices: FeeInvoice[];
  payments: Payment[];
  jobs: Job[];
  jobApplications: JobApplication[];
  interviews: Interview[];
  certificates: Certificate[];
  notifications: AppNotification[];
  activities: ActivityLog[];
  examinations: Examination[];
  assignments: Assignment[];
  staff: Staff[];
  attendance: AttendanceRecord[];
  examResults: ExamResult[];
}

const todayStr = () => new Date().toISOString().split('T')[0];
const plusDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().split('T')[0];

/** Removes keys whose value is undefined (so partial form data does not overwrite server defaults). */
const defined = <T extends object>(obj: T): Partial<T> =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;

const pick = <T extends object>(obj: T, keys: (keyof T)[]): Partial<T> =>
  defined(Object.fromEntries(keys.map((k) => [k, obj[k]])) as Partial<T>);

class DataStore {
  private students: Student[] = [];
  private enquiries: Enquiry[] = [];
  private courses: Course[] = [];
  private batches: Batch[] = [];
  private invoices: FeeInvoice[] = [];
  private payments: Payment[] = [];
  private jobs: Job[] = [];
  private jobApplications: JobApplication[] = [];
  private interviews: Interview[] = [];
  private certificates: Certificate[] = [];
  private notifications: AppNotification[] = [];
  private activities: ActivityLog[] = [];
  private examinations: Examination[] = [];
  private assignments: Assignment[] = [];
  private staff: Staff[] = [];
  private attendance: AttendanceRecord[] = [];
  private examResults: ExamResult[] = [];
  private currentUser: UserProfile | null = null;
  private authLoading: boolean = !!tokenStore.get();
  private listeners: Set<() => void> = new Set();

  // sync engine
  private pending = 0; // writes queued or in flight
  private version = 0; // bumped on every optimistic mutation
  private queue: Promise<void> = Promise.resolve();
  private refreshTimer: ReturnType<typeof setTimeout> | undefined;
  private active = false;

  constructor() {
    if (tokenStore.get()) this.restoreSession();

    if (typeof window !== 'undefined') {
      window.addEventListener(AUTH_EXPIRED_EVENT, () => this.endSession());
      // Pick up changes made by other users when the tab regains focus.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this.scheduleRefresh(0);
      });
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  // ---------------------------------------------------------------- sync engine
  private apply(data: Partial<Record<string, any[]>>) {
    this.students = data.students || [];
    this.enquiries = data.enquiries || [];
    this.courses = data.courses || [];
    this.batches = data.batches || [];
    this.invoices = data.invoices || [];
    this.payments = data.payments || [];
    this.jobs = data.jobs || [];
    this.jobApplications = data.job_applications || [];
    this.interviews = data.interviews || [];
    this.certificates = data.certificates || [];
    this.notifications = data.notifications || [];
    this.activities = data.activity_logs || [];
    this.examinations = data.examinations || [];
    this.assignments = data.assignments || [];
    this.staff = data.staff || [];
    this.attendance = data.attendance || [];
    this.examResults = data.exam_results || [];
  }

  private async load() {
    this.apply(await api('GET', '/bootstrap'));
    this.active = true;
  }

  private async refresh() {
    if (!this.active) return;
    const startedAt = this.version;
    try {
      const data = await api('GET', '/bootstrap');
      // Ignore the snapshot if the user changed something meanwhile; the next settled write refreshes again.
      if (!this.active || startedAt !== this.version || this.pending > 0) return;
      this.apply(data);
      this.notify();
    } catch (err) {
      console.warn('Data refresh failed:', err);
    }
  }

  private scheduleRefresh(delay = 120) {
    if (!this.active || this.pending > 0) return;
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => this.refresh(), delay);
  }

  private reportError(err: unknown) {
    if (err instanceof ApiError) {
      if (err.status === 401) return; // handled by the session layer
      toast.error(err.friendlyMessage);
    } else {
      toast.error('Something went wrong while saving your changes');
    }
  }

  /** Queues a server write; writes run strictly in the order they were issued. */
  private send<T = any>(request: () => Promise<T>, onSuccess?: (result: T) => void) {
    this.pending += 1;
    this.queue = this.queue
      .then(request)
      .then((result) => onSuccess?.(result))
      .catch((err) => this.reportError(err))
      .finally(() => {
        this.pending -= 1;
        this.scheduleRefresh();
      });
  }

  /** Marks an optimistic cache change and tells subscribers. */
  private commit() {
    this.version += 1;
    this.notify();
  }

  // ---------------------------------------------------------------- AUTH
  private async restoreSession() {
    try {
      this.currentUser = await api<UserProfile>('GET', '/auth/me');
      await this.load();
    } catch {
      this.endSession();
    } finally {
      this.authLoading = false;
      this.notify();
    }
  }

  private endSession() {
    tokenStore.clear();
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.active = false;
    this.pending = 0;
    this.version += 1;
    this.queue = Promise.resolve();
    this.currentUser = null;
    this.apply({});
    this.authLoading = false;
    this.notify();
  }

  public isAuthLoading(): boolean {
    return this.authLoading;
  }

  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  public async login(email: string, password: string): Promise<AuthResult> {
    try {
      const result = await api<{ token: string; user: UserProfile }>('POST', '/auth/login', {
        email: email.trim(),
        password,
      });
      if (result.user.role === 'student') {
        return { success: false, error: 'Student accounts cannot sign in to the administration console.' };
      }
      tokenStore.set(result.token);
      this.currentUser = result.user;
      await this.load();
      this.notify();
      return { success: true };
    } catch (err) {
      this.endSession();
      return { success: false, error: err instanceof ApiError ? err.friendlyMessage : 'Authentication failed' };
    }
  }

  /** Signs in as one of the seeded demo staff accounts (development/demo environments only). */
  public async demoLogin(email: string): Promise<AuthResult> {
    const password = import.meta.env.VITE_DEMO_PASSWORD;
    if (!password) return { success: false, error: 'Demo sign-in is not enabled for this environment' };
    return this.login(email, password);
  }

  /** Demo role switcher: signs in as the demo account that holds the requested role. */
  public async switchRole(role: UserRole): Promise<AuthResult> {
    const email = DEMO_ACCOUNTS[role];
    if (!email) return { success: false, error: 'No demo account exists for that role' };
    const result = await this.demoLogin(email);
    if (!result.success) toast.error(result.error || 'Unable to switch role');
    return result;
  }

  public logout() {
    if (tokenStore.get()) api('POST', '/auth/logout').catch(() => undefined);
    this.endSession();
  }

  public async requestPasswordReset(email: string): Promise<void> {
    await api('POST', '/auth/forgot-password', { email });
  }

  // ---------------------------------------------------------------- ACTIVITY LOG
  private pushLog(action: string, entity_type: string, entity_id?: string, details?: any) {
    const act: ActivityLog = {
      id: 'act-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      user_name: this.currentUser?.full_name || 'System Admin',
      user_role: this.currentUser?.role || 'admin',
      action,
      entity_type,
      entity_id,
      details,
      created_at: new Date().toISOString(),
    };
    this.activities = [act, ...this.activities];
  }

  /** Records an audit entry for an action performed in the UI (mutations are audited by the server themselves). */
  public logActivity(action: string, entity_type: string, entity_id?: string, details?: any) {
    this.pushLog(action, entity_type, entity_id, details);
    this.notify();
    api('POST', '/activity-logs', { action, entity_type, entity_id, details }).catch(() => undefined);
  }

  public getActivities(): ActivityLog[] {
    return this.activities;
  }

  // ---------------------------------------------------------------- STUDENTS
  public getStudents(): Student[] {
    return this.students;
  }

  public getStudentById(id: string): Student | undefined {
    return this.students.find((s) => s.id === id || s.student_id === id);
  }

  private buildStudent(data: Partial<Student>): Student {
    const nextSeq = this.students.length + 1;
    const course = this.courses.find((c) => c.id === data.enrolled_course_id);
    const batch = this.batches.find((b) => b.id === data.enrolled_batch_id);
    return {
      id: 's-' + Date.now(),
      organization_id: this.currentUser?.organization_id || '',
      student_id: `STU-${new Date().getFullYear()}-${String(nextSeq).padStart(3, '0')}`,
      full_name: data.full_name || 'New Student',
      email: data.email || '',
      phone: data.phone || '',
      alternate_phone: data.alternate_phone,
      date_of_birth: data.date_of_birth,
      gender: data.gender || 'Male',
      avatar_url: data.avatar_url,
      address: data.address,
      city: data.city,
      state: data.state,
      pin_code: data.pin_code,
      country: data.country,
      highest_education: data.highest_education,
      college: data.college,
      qualification: data.qualification,
      enrolled_course_id: data.enrolled_course_id,
      course_title: course?.title || 'Enrolled Course',
      enrolled_batch_id: data.enrolled_batch_id,
      batch_name: batch?.name || 'Assigned Batch',
      admission_date: data.admission_date || todayStr(),
      admission_status: 'enrolled',
      parent_name: data.parent_name,
      parent_phone: data.parent_phone,
      emergency_contact: data.emergency_contact,
      referred_by: data.referred_by,
      purpose_of_joining: data.purpose_of_joining,
      status: data.status || 'active',
      notes: data.notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      fees_status: 'pending',
      total_paid: 0,
      total_due: course?.fee_amount || 0,
    };
  }

  private buildInvoice(data: Partial<FeeInvoice>): FeeInvoice {
    const student = this.students.find((s) => s.id === data.student_id);
    const course = this.courses.find((c) => c.id === data.course_id);
    const subtotal = data.subtotal_amount || 0;
    const discount = data.discount_amount || 0;
    const total = Math.max(0, subtotal - discount + (data.tax_amount || 0));
    return {
      id: 'inv-' + Date.now(),
      invoice_number: `INV-${new Date().getFullYear()}-${String(this.invoices.length + 1).padStart(3, '0')}`,
      student_id: data.student_id || '',
      student_name: student?.full_name || 'Student',
      student_code: student?.student_id || '',
      course_id: data.course_id,
      course_title: course?.title || student?.course_title || 'Enrolled Course',
      title: data.title || 'Course Fee Invoice',
      subtotal_amount: subtotal,
      discount_amount: discount,
      tax_amount: data.tax_amount || 0,
      total_amount: total,
      paid_amount: 0,
      balance_amount: total,
      status: 'pending',
      due_date: data.due_date || todayStr(),
      created_at: new Date().toISOString(),
    };
  }

  public addStudent(data: Partial<Student>): Student {
    const newStudent = this.buildStudent(data);
    this.students = [newStudent, ...this.students];

    // Enrolled students get a tuition invoice (the server creates the authoritative one).
    const course = this.courses.find((c) => c.id === data.enrolled_course_id);
    if (course) {
      this.invoices = [
        this.buildInvoice({
          student_id: newStudent.id,
          course_id: course.id,
          title: `${course.title} - Tuition Fee`,
          subtotal_amount: course.fee_amount,
          due_date: plusDays(15),
        }),
        ...this.invoices,
      ];
    }

    this.pushLog(`Enrolled Student: ${newStudent.full_name} (${newStudent.student_id})`, 'Student', newStudent.id);
    this.commit();
    this.send(() => api('POST', '/students', { ...defined(data), id: newStudent.id, admission_date: newStudent.admission_date }));
    return newStudent;
  }

  public updateStudent(id: string, updates: Partial<Student>): Student | null {
    const idx = this.students.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const course = updates.enrolled_course_id ? this.courses.find((c) => c.id === updates.enrolled_course_id) : undefined;
    const batch = updates.enrolled_batch_id ? this.batches.find((b) => b.id === updates.enrolled_batch_id) : undefined;

    this.students[idx] = {
      ...this.students[idx],
      ...updates,
      course_title: course ? course.title : this.students[idx].course_title,
      batch_name: batch ? batch.name : this.students[idx].batch_name,
      updated_at: new Date().toISOString(),
    };
    this.pushLog(`Updated Student profile: ${this.students[idx].full_name}`, 'Student', id);
    this.commit();
    this.send(() => api('PATCH', `/students/${id}`, defined(updates)));
    return this.students[idx];
  }

  public deleteStudent(id: string): boolean {
    const st = this.students.find((s) => s.id === id);
    if (!st) return false;
    this.students = this.students.filter((s) => s.id !== id);
    this.pushLog(`Archived Student: ${st.full_name} (${st.student_id})`, 'Student', id);
    this.commit();
    this.send(() => api('DELETE', `/students/${id}`));
    return true;
  }

  // ---------------------------------------------------------------- ENQUIRIES
  public getEnquiries(): Enquiry[] {
    return this.enquiries;
  }

  public addEnquiry(data: Partial<Enquiry>): Enquiry {
    const course = this.courses.find((c) => c.id === data.course_id);
    const counsellor = this.staff.find((s) => s.id === data.counsellor_id);

    const newEnq: Enquiry = {
      id: 'enq-' + Date.now(),
      organization_id: this.currentUser?.organization_id || '',
      name: data.name || 'Anonymous Lead',
      email: data.email || '',
      phone: data.phone || '',
      course_id: data.course_id,
      course_title: course?.title || 'General Enquiry',
      source: data.source || 'Website',
      status: data.status || 'new',
      counsellor_id: data.counsellor_id,
      counsellor_name: counsellor?.profile?.full_name || 'Admissions Desk',
      follow_up_date: data.follow_up_date || todayStr(),
      notes: data.notes || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.enquiries = [newEnq, ...this.enquiries];
    this.pushLog(`Received new Enquiry from ${newEnq.name} (${newEnq.phone})`, 'Enquiry', newEnq.id);
    this.commit();
    this.send(() =>
      api('POST', '/enquiries', {
        ...pick(newEnq, ['name', 'email', 'phone', 'course_id', 'source', 'status', 'counsellor_id', 'follow_up_date', 'notes']),
        id: newEnq.id,
      })
    );
    return newEnq;
  }

  public updateEnquiry(id: string, updates: Partial<Enquiry>): Enquiry | null {
    const idx = this.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const course = updates.course_id ? this.courses.find((c) => c.id === updates.course_id) : undefined;
    const counsellor = updates.counsellor_id ? this.staff.find((s) => s.id === updates.counsellor_id) : undefined;

    this.enquiries[idx] = {
      ...this.enquiries[idx],
      ...updates,
      course_title: course ? course.title : this.enquiries[idx].course_title,
      counsellor_name: counsellor ? counsellor.profile?.full_name : this.enquiries[idx].counsellor_name,
      updated_at: new Date().toISOString(),
    };
    this.commit();
    this.send(() => api('PATCH', `/enquiries/${id}`, defined(updates)));
    return this.enquiries[idx];
  }

  public convertEnquiryToAdmission(enquiryId: string, batchId?: string): Student | null {
    const enq = this.enquiries.find((e) => e.id === enquiryId);
    if (!enq) return null;

    const newStudent = this.buildStudent({
      full_name: enq.name,
      email: enq.email,
      phone: enq.phone,
      enrolled_course_id: enq.course_id,
      enrolled_batch_id: batchId,
      referred_by: `Enquiry (${enq.source})`,
    });
    this.students = [newStudent, ...this.students];

    const course = this.courses.find((c) => c.id === enq.course_id);
    if (course) {
      this.invoices = [
        this.buildInvoice({
          student_id: newStudent.id,
          course_id: course.id,
          title: `${course.title} - Tuition Fee`,
          subtotal_amount: course.fee_amount,
          due_date: plusDays(15),
        }),
        ...this.invoices,
      ];
    }
    const idx = this.enquiries.findIndex((e) => e.id === enquiryId);
    this.enquiries[idx] = { ...enq, status: 'converted', converted_student_id: newStudent.id };

    this.pushLog(`Converted Lead ${enq.name} to Enrolled Student ${newStudent.student_id}`, 'Admission', newStudent.id);
    this.commit();
    this.send(() =>
      api('POST', `/enquiries/${enquiryId}/convert`, {
        id: newStudent.id,
        course_id: enq.course_id,
        batch_id: batchId || null,
        admission_fee: 0,
      })
    );
    return newStudent;
  }

  // ---------------------------------------------------------------- COURSES & BATCHES
  public getCourses(): Course[] {
    return this.courses;
  }

  public addCourse(data: Partial<Course>): Course {
    const newCourse: Course = {
      id: 'c-' + Date.now(),
      organization_id: this.currentUser?.organization_id || '',
      title: data.title || 'New Course',
      code: data.code || `CRS-${this.courses.length + 1}`,
      category: data.category || 'Technology',
      description: data.description || '',
      duration_weeks: data.duration_weeks || 12,
      fee_amount: data.fee_amount || 0,
      thumbnail_url: data.thumbnail_url,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    this.courses = [newCourse, ...this.courses];
    this.pushLog(`Created Course: ${newCourse.title} (${newCourse.code})`, 'Course', newCourse.id);
    this.commit();
    this.send(() =>
      api('POST', '/courses', pick(newCourse, ['id', 'title', 'code', 'category', 'description', 'duration_weeks', 'fee_amount', 'thumbnail_url', 'is_active']))
    );
    return newCourse;
  }

  public getBatches(): Batch[] {
    return this.batches;
  }

  public addBatch(data: Partial<Batch>): Batch {
    const course = this.courses.find((c) => c.id === data.course_id);
    const faculty = this.staff.find((s) => s.id === data.faculty_id);

    const newBatch: Batch = {
      id: 'bat-' + Date.now(),
      organization_id: this.currentUser?.organization_id || '',
      course_id: data.course_id || '',
      course_title: course?.title || 'Assigned Course',
      faculty_id: data.faculty_id,
      faculty_name: faculty?.profile?.full_name || 'Designated Faculty',
      name: data.name || 'New Batch',
      code: data.code || `BAT-${this.batches.length + 1}`,
      start_date: data.start_date || todayStr(),
      end_date: data.end_date,
      timetable: data.timetable || 'Mon - Fri | 10:00 AM - 01:00 PM',
      capacity: data.capacity || 30,
      enrolled_students_count: 0,
      status: data.status || 'ongoing',
      created_at: new Date().toISOString(),
    };
    this.batches = [newBatch, ...this.batches];
    this.pushLog(`Created Batch: ${newBatch.name} (${newBatch.code})`, 'Batch', newBatch.id);
    this.commit();
    this.send(() =>
      api('POST', '/batches', pick(newBatch, ['id', 'course_id', 'faculty_id', 'name', 'code', 'start_date', 'end_date', 'timetable', 'capacity', 'status']))
    );
    return newBatch;
  }

  // ---------------------------------------------------------------- FINANCE & PAYMENTS
  public getInvoices(): FeeInvoice[] {
    return this.invoices;
  }

  public addInvoice(data: Partial<FeeInvoice>): FeeInvoice {
    const newInv = this.buildInvoice(data);
    this.invoices = [newInv, ...this.invoices];
    this.pushLog(`Generated Fee Invoice ${newInv.invoice_number} for ${newInv.student_name} (₹ ${newInv.total_amount})`, 'Finance', newInv.id);
    this.commit();
    this.send(() =>
      api('POST', '/invoices', {
        id: newInv.id,
        student_id: newInv.student_id,
        course_id: newInv.course_id,
        title: newInv.title,
        subtotal_amount: newInv.subtotal_amount,
        discount_amount: newInv.discount_amount,
        tax_amount: newInv.tax_amount,
        due_date: newInv.due_date,
      })
    );
    return newInv;
  }

  public recordPayment(data: {
    invoice_id: string;
    amount: number;
    payment_method: Payment['payment_method'];
    transaction_reference?: string;
    notes?: string;
  }): Payment | null {
    const invIdx = this.invoices.findIndex((i) => i.id === data.invoice_id);
    if (invIdx === -1) return null;

    const inv = this.invoices[invIdx];
    const newPayment: Payment = {
      id: 'pay-' + Date.now(),
      receipt_number: `REC-${new Date().getFullYear()}-${String(this.payments.length + 1).padStart(3, '0')}`,
      invoice_id: inv.id,
      invoice_number: inv.invoice_number,
      student_id: inv.student_id,
      student_name: inv.student_name,
      amount: data.amount,
      payment_method: data.payment_method,
      transaction_reference: data.transaction_reference,
      payment_date: todayStr(),
      collected_by: this.currentUser?.full_name || 'Accounts Staff',
      notes: data.notes,
      created_at: new Date().toISOString(),
    };
    this.payments = [newPayment, ...this.payments];

    const newPaid = inv.paid_amount + data.amount;
    const newBalance = Math.max(0, inv.total_amount - newPaid);
    this.invoices[invIdx] = {
      ...inv,
      paid_amount: newPaid,
      balance_amount: newBalance,
      status: newBalance === 0 ? 'paid' : newPaid > 0 ? 'partially_paid' : 'pending',
    };

    const stIdx = this.students.findIndex((s) => s.id === inv.student_id);
    if (stIdx !== -1) {
      const totalPaid = (this.students[stIdx].total_paid || 0) + data.amount;
      const totalDue = Math.max(0, (this.students[stIdx].total_due || 0) - data.amount);
      this.students[stIdx] = {
        ...this.students[stIdx],
        total_paid: totalPaid,
        total_due: totalDue,
        fees_status: totalDue === 0 ? 'paid' : totalPaid > 0 ? 'partial' : 'pending',
      };
    }

    this.pushLog(`Recorded Payment ${newPayment.receipt_number} of ₹ ${data.amount} via ${data.payment_method.toUpperCase()} for ${inv.student_name}`, 'Payment', newPayment.id);
    this.commit();
    this.send(() =>
      api('POST', '/payments', {
        id: newPayment.id,
        invoice_id: newPayment.invoice_id,
        amount: newPayment.amount,
        payment_method: newPayment.payment_method,
        transaction_reference: newPayment.transaction_reference,
        payment_date: newPayment.payment_date,
        notes: newPayment.notes,
      })
    );
    return newPayment;
  }

  public getPayments(): Payment[] {
    return this.payments;
  }

  // ---------------------------------------------------------------- PLACEMENTS
  public getJobs(): Job[] {
    return this.jobs;
  }

  public addJob(data: Partial<Job>): Job {
    const newJob: Job = {
      id: 'job-' + Date.now(),
      organization_id: this.currentUser?.organization_id || '',
      company_name: data.company_name || 'Partner Company',
      company_logo_url: data.company_logo_url,
      job_title: data.job_title || 'Software Trainee',
      job_type: data.job_type || 'Full-time',
      location: data.location || 'Pune',
      salary_range: data.salary_range || '',
      eligibility_criteria: data.eligibility_criteria,
      job_description: data.job_description || '',
      application_deadline: data.application_deadline || plusDays(30),
      status: 'open',
      applications_count: 0,
      created_at: new Date().toISOString(),
    };
    this.jobs = [newJob, ...this.jobs];
    this.pushLog(`Posted Job Opening: ${newJob.job_title} at ${newJob.company_name}`, 'Placement', newJob.id);
    this.commit();
    this.send(() =>
      api('POST', '/jobs', pick(newJob, ['id', 'company_name', 'company_logo_url', 'job_title', 'job_type', 'location', 'salary_range', 'eligibility_criteria', 'job_description', 'application_deadline', 'status']))
    );
    return newJob;
  }

  public getInterviews(): Interview[] {
    return this.interviews;
  }

  /**
   * The scheduling form identifies the candidate and job by name. They are matched to a registered student and an
   * existing job posting; an application is created for the pair if the student has not applied yet.
   */
  public scheduleInterview(data: Partial<Interview>): Interview {
    const student = this.students.find((s) => s.full_name === data.student_name);
    const job = this.jobs.find((j) => j.company_name === data.company_name && j.job_title === data.job_title);

    const newInt: Interview = {
      id: 'int-' + Date.now(),
      job_application_id: '',
      student_name: data.student_name || 'Selected Candidate',
      company_name: data.company_name || 'Hiring Partner',
      job_title: data.job_title || 'Candidate Role',
      interview_date: data.interview_date || todayStr(),
      interview_time: data.interview_time || '11:00 AM',
      mode: data.mode || 'Online',
      meeting_link: data.meeting_link,
      location_address: data.location_address,
      round_name: data.round_name || 'Technical Round',
      feedback: data.feedback,
      result: 'pending',
      created_at: new Date().toISOString(),
    };

    if (!student || !job) {
      toast.error('Choose a registered student and an existing job posting to schedule an interview.');
      return newInt;
    }

    let application = this.jobApplications.find((a) => a.student_id === student.id && a.job_id === job.id);
    const needsApplication = !application;
    if (!application) {
      application = {
        id: 'app-' + Date.now(),
        job_id: job.id,
        student_id: student.id,
        status: 'interview_scheduled',
        applied_at: new Date().toISOString(),
      };
      this.jobApplications = [application, ...this.jobApplications];
    }
    newInt.job_application_id = application.id;
    this.interviews = [newInt, ...this.interviews];
    this.pushLog(`Scheduled Interview for ${newInt.student_name} with ${newInt.company_name}`, 'Interview', newInt.id);
    this.commit();

    const applicationId = application.id;
    if (needsApplication) {
      this.send(() => api('POST', '/job-applications', { id: applicationId, job_id: job.id, student_id: student.id }));
    }
    this.send(() =>
      api('POST', '/interviews', {
        ...pick(newInt, ['interview_date', 'interview_time', 'mode', 'meeting_link', 'location_address', 'round_name', 'feedback']),
        id: newInt.id,
        job_application_id: applicationId,
      })
    );
    return newInt;
  }

  // ---------------------------------------------------------------- CERTIFICATES
  public getCertificates(): Certificate[] {
    return this.certificates;
  }

  public issueCertificate(studentId: string, courseId: string, grade = 'A+'): Certificate | null {
    const student = this.students.find((s) => s.id === studentId);
    const course = this.courses.find((c) => c.id === courseId);
    if (!student || !course) return null;

    const certNumber = `CERT-${new Date().getFullYear()}-${String(this.certificates.length + 1).padStart(3, '0')}`;
    const newCert: Certificate = {
      id: 'cert-' + Date.now(),
      certificate_number: certNumber,
      student_id: student.id,
      student_name: student.full_name,
      student_code: student.student_id,
      course_id: course.id,
      course_title: course.title,
      issue_date: todayStr(),
      verification_code: '(assigned on save)',
      grade,
      status: 'issued',
      created_at: new Date().toISOString(),
    };

    this.certificates = [newCert, ...this.certificates];
    this.pushLog(`Issued Certificate ${certNumber} to ${student.full_name} for ${course.title}`, 'Certificate', newCert.id);
    this.commit();
    this.send(() => api('POST', '/certificates', { id: newCert.id, student_id: student.id, course_id: course.id, grade }));
    return newCert;
  }

  // ---------------------------------------------------------------- NOTIFICATIONS
  public getNotifications(): AppNotification[] {
    return this.notifications;
  }

  public sendNotification(data: Partial<AppNotification>): AppNotification {
    const newNotif: AppNotification = {
      id: 'notif-' + Date.now(),
      organization_id: this.currentUser?.organization_id || '',
      title: data.title || 'Notice',
      message: data.message || '',
      type: data.type || 'announcement',
      target_audience: data.target_audience || 'all',
      target_id: data.target_id,
      created_by: this.currentUser?.full_name || 'Administration',
      created_at: new Date().toISOString(),
      is_read: false,
    };
    this.notifications = [newNotif, ...this.notifications];
    this.pushLog(`Broadcast Notification: "${newNotif.title}"`, 'Communication', newNotif.id);
    this.commit();
    this.send(() =>
      api('POST', '/notifications', pick(newNotif, ['id', 'title', 'message', 'type', 'target_audience', 'target_id']))
    );
    return newNotif;
  }

  public markNotificationAsRead(id: string) {
    this.notifications = this.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    this.commit();
    this.send(() => api('POST', `/notifications/${id}/read`));
  }

  // ---------------------------------------------------------------- ACADEMICS: ASSIGNMENTS & EXAMS
  public getAssignments(): Assignment[] {
    return this.assignments;
  }

  public addAssignment(data: Partial<Assignment>): Assignment {
    const course = this.courses.find((c) => c.id === data.course_id);
    const batch = this.batches.find((b) => b.id === data.batch_id);

    const newAsg: Assignment = {
      id: 'asg-' + Date.now(),
      course_id: data.course_id || '',
      course_title: course?.title || 'Course',
      batch_id: data.batch_id,
      batch_name: batch?.name || 'All Batches',
      title: data.title || 'Assignment',
      description: data.description || '',
      total_marks: data.total_marks || 100,
      assigned_date: todayStr(),
      due_date: data.due_date || plusDays(7),
      submissions_count: 0,
      created_at: new Date().toISOString(),
    };
    this.assignments = [newAsg, ...this.assignments];
    this.pushLog(`Created Assignment: ${newAsg.title}`, 'Academic', newAsg.id);
    this.commit();
    this.send(() =>
      api('POST', '/assignments', pick(newAsg, ['id', 'course_id', 'batch_id', 'title', 'description', 'total_marks', 'assigned_date', 'due_date']))
    );
    return newAsg;
  }

  public getExaminations(): Examination[] {
    return this.examinations;
  }

  public addExamination(data: Partial<Examination>): Examination {
    const course = this.courses.find((c) => c.id === data.course_id);
    const batch = this.batches.find((b) => b.id === data.batch_id);

    const newExam: Examination = {
      id: 'exam-' + Date.now(),
      course_id: data.course_id || '',
      course_title: course?.title || 'Course',
      batch_id: data.batch_id,
      batch_name: batch?.name || 'All Batches',
      title: data.title || 'Examination',
      exam_date: data.exam_date || todayStr(),
      start_time: data.start_time || '10:00 AM',
      duration_minutes: data.duration_minutes || 60,
      total_marks: data.total_marks || 100,
      passing_marks: data.passing_marks || 40,
      instructions: data.instructions,
      is_published: true,
      created_at: new Date().toISOString(),
    };
    this.examinations = [newExam, ...this.examinations];
    this.pushLog(`Scheduled Examination: ${newExam.title}`, 'Examination', newExam.id);
    this.commit();
    this.send(() =>
      api('POST', '/examinations', pick(newExam, ['id', 'course_id', 'batch_id', 'title', 'exam_date', 'start_time', 'duration_minutes', 'total_marks', 'passing_marks', 'instructions', 'is_published']))
    );
    return newExam;
  }

  // ---------------------------------------------------------------- STAFF
  public getStaff(): Staff[] {
    return this.staff;
  }

  public updateStaffRole(staffId: string, role: UserRole) {
    this.staff = this.staff.map((s) =>
      s.id === staffId && s.profile ? { ...s, profile: { ...s.profile, role } } : s
    );
    this.commit();
    this.send(() => api('PATCH', `/staff/${staffId}`, { role }));
  }
}

export const dataStore = new DataStore();
