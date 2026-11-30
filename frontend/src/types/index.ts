export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'counsellor'
  | 'accounts'
  | 'faculty'
  | 'placement_officer'
  | 'student';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'interested'
  | 'follow_up'
  | 'converted'
  | 'not_interested';

export type AdmissionStatus =
  | 'pending'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'enrolled';

export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'late'
  | 'leave';

export type InvoiceStatus =
  | 'pending'
  | 'partially_paid'
  | 'paid'
  | 'overdue';

export type PaymentMethod =
  | 'cash'
  | 'upi'
  | 'bank_transfer'
  | 'card'
  | 'other';

export type DocumentStatus =
  | 'pending_verification'
  | 'verified'
  | 'rejected';

export type JobApplicationStatus =
  | 'applied'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'selected'
  | 'rejected';

export interface UserProfile {
  id: string;
  organizationId: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  studentIdRef?: string; // links to Student if role === 'student'
}

export interface Student {
  id: string;
  studentId: string; // e.g. STU-2026-001
  profileId?: string;
  fullName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  dateOfBirth?: string;
  gender?: string;
  avatarUrl?: string;

  // Address
  address?: string;
  area?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  country?: string;

  // Academics
  highestEducation?: string;
  college?: string;
  qualification?: string;
  enrolledCourseId: string;
  enrolledBatchId?: string;
  admissionDate: string;
  admissionStatus: AdmissionStatus;

  // Guardian
  parentName?: string;
  parentPhone?: string;
  emergencyContact?: string;
  referredBy?: string;
  purposeOfJoining?: string;

  status: 'active' | 'completed' | 'dropped' | 'suspended';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  courseId: string;
  source: string;
  status: LeadStatus;
  counsellorId?: string;
  followUpDate?: string;
  notes?: string;
  convertedStudentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryFollowUp {
  id: string;
  enquiryId: string;
  counsellorId?: string;
  counsellorName?: string;
  notes: string;
  statusAtTime: LeadStatus;
  nextFollowUpDate?: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  code: string;
  category: string;
  description: string;
  durationWeeks: number;
  feeAmount: number;
  thumbnailUrl?: string;
  modulesCount?: number;
  lessonsCount?: number;
  isActive: boolean;
  createdAt: string;
}

export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  orderIndex: number;
  durationHours: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  description?: string;
  videoUrl?: string;
  materialsUrl?: string;
  durationMinutes: number;
  orderIndex: number;
  isFreePreview?: boolean;
}

export interface LessonProgress {
  id: string;
  studentId: string;
  lessonId: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface Batch {
  id: string;
  courseId: string;
  facultyId?: string;
  name: string;
  code: string;
  startDate: string;
  endDate?: string;
  timetable: string;
  capacity: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  enrolledCount?: number;
}

export interface AttendanceRecord {
  id: string;
  batchId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  batchId?: string;
  title: string;
  description: string;
  totalMarks: number;
  assignedDate: string;
  dueDate: string;
  attachmentUrl?: string;
  createdBy?: string;
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  fileUrl: string;
  fileName: string;
  submissionText?: string;
  status: 'submitted' | 'under_review' | 'evaluated' | 'late';
  marksObtained?: number;
  feedback?: string;
  evaluatedBy?: string;
  evaluatedAt?: string;
  submittedAt: string;
}

export interface Examination {
  id: string;
  courseId: string;
  batchId?: string;
  title: string;
  examDate: string;
  startTime: string;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  instructions?: string;
  isPublished: boolean;
}

export interface ExamResult {
  id: string;
  examinationId: string;
  studentId: string;
  marksObtained: number;
  percentage: number;
  isPassed: boolean;
  remarks?: string;
}

export interface FeeInvoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  courseId?: string;
  title: string;
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: InvoiceStatus;
  dueDate: string;
  notes?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  studentId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  paymentDate: string;
  collectedBy?: string;
  notes?: string;
}

export interface Job {
  id: string;
  companyName: string;
  companyLogoUrl?: string;
  jobTitle: string;
  jobType: string;
  location: string;
  salaryRange: string;
  eligibilityCriteria: string;
  jobDescription: string;
  applicationDeadline: string;
  status: 'open' | 'closed';
}

export interface JobApplication {
  id: string;
  jobId: string;
  studentId: string;
  resumeUrl?: string;
  status: JobApplicationStatus;
  feedback?: string;
  appliedAt: string;
}

export interface Interview {
  id: string;
  jobApplicationId: string;
  interviewDate: string;
  interviewTime: string;
  mode: 'Online' | 'In-Person';
  meetingLink?: string;
  roundName: string;
  feedback?: string;
  result: 'pending' | 'passed' | 'failed';
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  studentId: string;
  courseId: string;
  issueDate: string;
  verificationCode: string;
  grade: string;
  status: 'issued' | 'revoked';
}

export interface StudentDocument {
  id: string;
  studentId: string;
  title: string;
  documentType: 'government_id' | 'passport_photo' | 'educational_certificate' | 'resume' | 'other';
  filePath: string;
  status: DocumentStatus;
  rejectionReason?: string;
  verifiedAt?: string;
  uploadedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'announcement' | 'course' | 'fee' | 'exam' | 'placement' | 'personal';
  targetAudience: 'all' | 'batch' | 'course' | 'individual';
  targetId?: string;
  createdAt: string;
  isRead?: boolean;
}

export interface StaffMember {
  id: string;
  profileId: string;
  staffCode: string;
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  role: UserRole;
  isActive: boolean;
  dateOfJoining: string;
  qualifications?: string;
}

export interface ActivityLog {
  id: string;
  userId?: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, any>;
  createdAt: string;
}
