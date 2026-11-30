export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'counsellor'
  | 'accounts'
  | 'faculty'
  | 'placement_officer'
  | 'student';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  organization_id?: string;
  branch_id?: string;
  is_active: boolean;
  last_login_at?: string;
}

export interface Staff {
  id: string;
  profile_id: string;
  organization_id: string;
  staff_code: string;
  designation: string;
  department: string;
  date_of_joining: string;
  qualifications: string;
  permissions: string[];
  profile?: UserProfile;
}

export type StudentStatus = 'active' | 'completed' | 'dropped' | 'suspended';
export type AdmissionStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'enrolled';

export interface Student {
  id: string;
  profile_id?: string;
  organization_id: string;
  branch_id?: string;
  student_id: string; // e.g. STU-2026-001
  full_name: string;
  email: string;
  phone: string;
  alternate_phone?: string;
  date_of_birth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  avatar_url?: string;
  address?: string;
  area?: string;
  city?: string;
  state?: string;
  pin_code?: string;
  country?: string;
  highest_education?: string;
  college?: string;
  qualification?: string;
  enrolled_course_id?: string;
  enrolled_batch_id?: string;
  admission_date: string;
  admission_status: AdmissionStatus;
  parent_name?: string;
  parent_phone?: string;
  emergency_contact?: string;
  referred_by?: string;
  purpose_of_joining?: string;
  status: StudentStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Computed / joined for UI
  course_title?: string;
  batch_name?: string;
  fees_status?: 'paid' | 'partial' | 'pending' | 'overdue';
  total_paid?: number;
  total_due?: number;
}

export type LeadStatus = 'new' | 'contacted' | 'interested' | 'follow_up' | 'converted' | 'not_interested';

export interface Enquiry {
  id: string;
  organization_id: string;
  name: string;
  email: string;
  phone: string;
  course_id?: string;
  source: string;
  status: LeadStatus;
  counsellor_id?: string;
  follow_up_date?: string;
  notes?: string;
  converted_student_id?: string;
  created_at: string;
  updated_at: string;
  // Joined
  course_title?: string;
  counsellor_name?: string;
}

export interface Course {
  id: string;
  organization_id: string;
  title: string;
  code: string;
  category: string;
  description: string;
  duration_weeks: number;
  fee_amount: number;
  thumbnail_url?: string;
  syllabus_url?: string;
  is_active: boolean;
  created_at: string;
  modules?: CourseModule[];
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string;
  order_index: number;
  duration_hours: number;
  lessons?: Lesson[];
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description?: string;
  video_url?: string;
  materials_url?: string;
  duration_minutes: number;
  order_index: number;
  is_free_preview: boolean;
}

export interface Batch {
  id: string;
  organization_id: string;
  branch_id?: string;
  course_id: string;
  faculty_id?: string;
  name: string;
  code: string;
  start_date: string;
  end_date?: string;
  timetable?: string;
  capacity: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  created_at: string;
  // Joined
  course_title?: string;
  faculty_name?: string;
  enrolled_students_count?: number;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

export interface AttendanceRecord {
  id: string;
  batch_id: string;
  student_id: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
  recorded_by?: string;
  student_name?: string;
  student_code?: string;
}

export interface Assignment {
  id: string;
  course_id: string;
  batch_id?: string;
  title: string;
  description: string;
  total_marks: number;
  assigned_date: string;
  due_date: string;
  attachment_url?: string;
  created_by?: string;
  created_at: string;
  course_title?: string;
  batch_name?: string;
  submissions_count?: number;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  file_url: string;
  file_name?: string;
  submission_text?: string;
  status: 'submitted' | 'under_review' | 'evaluated' | 'late';
  marks_obtained?: number;
  feedback?: string;
  evaluated_by?: string;
  evaluated_at?: string;
  submitted_at: string;
  student_name?: string;
  student_code?: string;
}

export interface Examination {
  id: string;
  course_id: string;
  batch_id?: string;
  title: string;
  exam_date: string;
  start_time?: string;
  duration_minutes: number;
  total_marks: number;
  passing_marks: number;
  instructions?: string;
  is_published: boolean;
  created_at: string;
  course_title?: string;
  batch_name?: string;
}

export interface ExamResult {
  id: string;
  examination_id: string;
  student_id: string;
  marks_obtained: number;
  percentage: number;
  is_passed: boolean;
  remarks?: string;
  student_name?: string;
  student_code?: string;
}

export type InvoiceStatus = 'pending' | 'partially_paid' | 'paid' | 'overdue';
export type PaymentMethod = 'cash' | 'upi' | 'bank_transfer' | 'card' | 'other';

export interface FeeInvoice {
  id: string;
  invoice_number: string;
  student_id: string;
  course_id?: string;
  title: string;
  subtotal_amount: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;
  status: InvoiceStatus;
  due_date: string;
  notes?: string;
  created_at: string;
  student_name?: string;
  student_code?: string;
  course_title?: string;
}

export interface Payment {
  id: string;
  receipt_number: string;
  invoice_id: string;
  student_id: string;
  amount: number;
  payment_method: PaymentMethod;
  transaction_reference?: string;
  payment_date: string;
  collected_by?: string;
  notes?: string;
  created_at: string;
  student_name?: string;
  invoice_number?: string;
}

export interface Job {
  id: string;
  organization_id: string;
  company_name: string;
  company_logo_url?: string;
  job_title: string;
  job_type: 'Full-time' | 'Internship' | 'Contract';
  location: string;
  salary_range: string;
  eligibility_criteria?: string;
  job_description: string;
  application_deadline: string;
  status: 'open' | 'closed';
  created_at: string;
  applications_count?: number;
}

export type JobAppStatus = 'applied' | 'shortlisted' | 'interview_scheduled' | 'selected' | 'rejected';

export interface JobApplication {
  id: string;
  job_id: string;
  student_id: string;
  resume_url?: string;
  status: JobAppStatus;
  feedback?: string;
  applied_at: string;
  student_name?: string;
  student_code?: string;
  job_title?: string;
  company_name?: string;
}

export interface Interview {
  id: string;
  job_application_id: string;
  interview_date: string;
  interview_time: string;
  mode: 'Online' | 'In-Person';
  meeting_link?: string;
  location_address?: string;
  round_name: string;
  feedback?: string;
  result: 'pending' | 'passed' | 'failed';
  created_at: string;
  student_name?: string;
  company_name?: string;
  job_title?: string;
}

export interface Certificate {
  id: string;
  certificate_number: string;
  student_id: string;
  course_id: string;
  issue_date: string;
  verification_code: string;
  grade: string;
  file_url?: string;
  status: 'issued' | 'revoked';
  created_at: string;
  student_name?: string;
  student_code?: string;
  course_title?: string;
}

export interface AppNotification {
  id: string;
  organization_id: string;
  title: string;
  message: string;
  type: 'announcement' | 'course' | 'fee' | 'exam' | 'placement' | 'personal';
  target_audience: 'all' | 'batch' | 'course' | 'individual';
  target_id?: string;
  created_by?: string;
  created_at: string;
  is_read?: boolean;
}

export interface ActivityLog {
  id: string;
  organization_id?: string;
  user_name: string;
  user_role: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: Record<string, any>;
  created_at: string;
}
