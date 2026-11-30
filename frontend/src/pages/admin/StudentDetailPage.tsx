import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getStudentById,
  updateStudent,
  getCourses,
  getBatches,
  getInvoices,
  getPayments,
  recordPayment,
  getAttendance,
  getAssignments,
  getSubmissions,
  getExaminations,
  getExamResults,
  getDocuments,
  uploadDocument,
  verifyDocument,
  getCertificates,
  issueCertificate,
  getJobApplications,
  getJobs,
  getActivityLogs,
  subscribeToStore,
} from '../../services/store';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Tabs } from '../../components/ui/tabs';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Dialog } from '../../components/ui/dialog';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { formatCurrency, formatDate } from '../../lib/utils';
import { generateInvoicePDF, generatePaymentReceiptPDF, generateCertificatePDF } from '../../lib/pdf';
import { toast } from 'sonner';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  CreditCard,
  Award,
  CheckCircle2,
  XCircle,
  FileText,
  Briefcase,
  History,
  Download,
  Plus,
  Check,
  Shield,
  Clock,
  CheckSquare,
  FileCode,
} from 'lucide-react';

export const StudentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [, setTick] = useState(0);

  const [activeTab, setActiveTab] = useState('overview');

  // Modals inside 360 profile
  const [recordPaymentModalOpen, setRecordPaymentModalOpen] = useState(false);
  const [uploadDocModalOpen, setUploadDocModalOpen] = useState(false);
  const [issueCertModalOpen, setIssueCertModalOpen] = useState(false);
  const [editStatusModalOpen, setEditStatusModalOpen] = useState(false);

  // Form states
  const [paymentForm, setPaymentForm] = useState({
    invoiceId: '',
    amount: 15000,
    paymentMethod: 'upi' as const,
    transactionReference: '',
    notes: '',
  });

  const [docForm, setDocForm] = useState({
    title: '',
    documentType: 'educational_certificate' as const,
  });

  const [certGrade, setCertGrade] = useState('A+ (Distinction)');

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const student = id ? getStudentById(id) : undefined;
  if (!student) {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-lg font-bold text-text-primary">Student Not Found</h2>
        <p className="text-xs text-text-secondary">The requested student ID does not exist in the database.</p>
        <Link to="/admin/students">
          <Button size="sm">Back to Students</Button>
        </Link>
      </div>
    );
  }

  const courses = getCourses();
  const batches = getBatches();
  const course = courses.find((c) => c.id === student.enrolledCourseId);
  const batch = batches.find((b) => b.id === student.enrolledBatchId);

  // Student specific relations
  const invoices = getInvoices().filter((i) => i.studentId === student.id);
  const payments = getPayments().filter((p) => p.studentId === student.id);
  const attendance = getAttendance().filter((a) => a.studentId === student.id);
  const submissions = getSubmissions().filter((s) => s.studentId === student.id);
  const examResults = getExamResults().filter((r) => r.studentId === student.id);
  const documents = getDocuments(student.id);
  const certificates = getCertificates().filter((c) => c.studentId === student.id);
  const jobApplications = getJobApplications().filter((ja) => ja.studentId === student.id);
  const jobs = getJobs();
  const logs = getActivityLogs().filter(
    (l) => l.entityId === student.id || l.details?.studentId === student.id || l.details?.student === student.fullName
  );

  // Attendance metrics
  const totalDays = attendance.length || 1;
  const presentDays = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
  const attendancePercentage = Math.round((presentDays / totalDays) * 100);

  // Fee totals
  const totalBilled = invoices.reduce((acc, i) => acc + i.totalAmount, 0);
  const totalPaid = invoices.reduce((acc, i) => acc + i.paidAmount, 0);
  const balanceDue = invoices.reduce((acc, i) => acc + i.balanceAmount, 0);

  const tabs = [
    { id: 'overview', label: '1. Overview' },
    { id: 'personal', label: '2. Personal Details' },
    { id: 'documents', label: '3. Documents', badge: documents.length },
    { id: 'academics', label: '4. Academics & Curriculum' },
    { id: 'attendance', label: '5. Attendance', badge: `${attendancePercentage}%` },
    { id: 'assignments', label: '6. Assignments', badge: submissions.length },
    { id: 'examinations', label: '7. Examinations', badge: examResults.length },
    { id: 'fees', label: '8. Fees & Payments', badge: balanceDue > 0 ? formatCurrency(balanceDue) : 'Paid' },
    { id: 'resume', label: '9. Resume' },
    { id: 'placements', label: '10. Placements', badge: jobApplications.length },
    { id: 'certificates', label: '11. Certificates', badge: certificates.length },
    { id: 'timeline', label: '12. Activity Timeline' },
  ];

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentForm.invoiceId) {
      toast.error('Please select an invoice');
      return;
    }
    const pay = recordPayment({
      invoiceId: paymentForm.invoiceId,
      studentId: student.id,
      amount: Number(paymentForm.amount),
      paymentMethod: paymentForm.paymentMethod,
      transactionReference: paymentForm.transactionReference,
      notes: paymentForm.notes,
    });
    toast.success(`Payment recorded! Receipt generated: ${pay.receiptNumber}`);
    setRecordPaymentModalOpen(false);
  };

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.title) {
      toast.error('Please provide a document title');
      return;
    }
    uploadDocument({
      studentId: student.id,
      title: docForm.title,
      documentType: docForm.documentType,
    });
    toast.success('Document uploaded to student repository');
    setUploadDocModalOpen(false);
    setDocForm({ title: '', documentType: 'educational_certificate' });
  };

  const handleVerifyDoc = (docId: string, status: 'verified' | 'rejected') => {
    verifyDocument(docId, status);
    toast.success(`Document marked as ${status}`);
  };

  const handleIssueCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    const cert = issueCertificate({
      studentId: student.id,
      courseId: course.id,
      grade: certGrade,
    });
    toast.success(`Certificate ${cert.certificateNumber} issued!`);
    setIssueCertModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top back bar & quick actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center space-x-3">
          <Link
            to="/admin/students"
            className="p-1.5 rounded-lg border border-border bg-white text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-text-primary">{student.fullName}</h1>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-primary-subtle text-primary font-bold">
                {student.studentId}
              </span>
              <StatusBadge status={student.status} />
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              Enrolled in <span className="font-semibold text-text-primary">{course?.title || 'Course'}</span> • Batch: {batch?.name || 'Unassigned'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {invoices.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPaymentForm({
                  ...paymentForm,
                  invoiceId: invoices[0].id,
                  amount: invoices[0].balanceAmount || 10000,
                  transactionReference: 'TXN-' + Date.now().toString().slice(-6),
                });
                setRecordPaymentModalOpen(true);
              }}
              className="text-xs"
            >
              <CreditCard className="h-3.5 w-3.5 mr-1 text-emerald-600" />
              Record Payment
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => setUploadDocModalOpen(true)}
            className="text-xs"
          >
            <FileText className="h-3.5 w-3.5 mr-1 text-primary" />
            Upload Document
          </Button>

          <Button
            size="sm"
            onClick={() => setIssueCertModalOpen(true)}
            className="text-xs"
          >
            <Award className="h-3.5 w-3.5 mr-1" />
            Issue Certificate
          </Button>
        </div>
      </div>

      {/* Header Profile Ribbon */}
      <Card className="p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 border-2 border-border shadow-sm">
              <img
                src={student.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                alt={student.fullName}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-text-primary">{student.fullName}</h3>
                <span className="text-xs text-text-secondary">({student.gender || 'Student'})</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                <span className="flex items-center">
                  <Phone className="h-3.5 w-3.5 mr-1 text-slate-400" />
                  {student.phone}
                </span>
                <span className="flex items-center">
                  <Mail className="h-3.5 w-3.5 mr-1 text-slate-400" />
                  {student.email}
                </span>
                <span className="flex items-center">
                  <MapPin className="h-3.5 w-3.5 mr-1 text-slate-400" />
                  {student.city || 'Pune'}, {student.state || 'Maharashtra'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-4 border-t md:border-t-0 md:border-l border-border pt-3 md:pt-0 md:pl-6 text-center">
            <div>
              <p className="text-[10px] text-text-secondary font-semibold uppercase">Attendance</p>
              <p className="text-base font-bold text-primary mt-0.5">{attendancePercentage}%</p>
              <span className="text-[10px] text-slate-400">{presentDays}/{totalDays} Sessions</span>
            </div>
            <div>
              <p className="text-[10px] text-text-secondary font-semibold uppercase">Assignments</p>
              <p className="text-base font-bold text-emerald-600 mt-0.5">{submissions.length}</p>
              <span className="text-[10px] text-slate-400">Completed</span>
            </div>
            <div>
              <p className="text-[10px] text-text-secondary font-semibold uppercase">Balance Due</p>
              <p className={`text-base font-bold mt-0.5 ${balanceDue > 0 ? 'text-danger' : 'text-emerald-600'}`}>
                {formatCurrency(balanceDue)}
              </p>
              <span className="text-[10px] text-slate-400">{totalPaid > 0 ? 'Partial' : 'Pending'}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 12 TABS NAVIGATION */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 space-y-4 p-5">
            <h3 className="text-sm font-semibold text-text-primary">Academic Progress Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-border">
                <p className="text-text-secondary">Enrolled Program</p>
                <p className="font-bold text-text-primary text-sm mt-0.5">{course?.title}</p>
                <p className="text-[11px] text-primary mt-1">Duration: {course?.durationWeeks} Weeks</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-border">
                <p className="text-text-secondary">Allocated Cohort</p>
                <p className="font-bold text-text-primary text-sm mt-0.5">{batch?.name || 'Not assigned'}</p>
                <p className="text-[11px] text-text-secondary mt-1">{batch?.timetable}</p>
              </div>
            </div>

            <div className="pt-2">
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
                Recent Submissions & Grades
              </h4>
              <div className="divide-y divide-border/60">
                {submissions.map((sub) => (
                  <div key={sub.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-text-primary">{sub.fileName}</p>
                      <p className="text-[10px] text-text-secondary">Submitted: {formatDate(sub.submittedAt)}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-primary">{sub.marksObtained ?? '—'}/100</span>
                      <p className="text-[10px] text-emerald-600 font-semibold">{sub.status}</p>
                    </div>
                  </div>
                ))}
                {submissions.length === 0 && (
                  <p className="text-xs text-text-secondary py-3">No assignment submissions yet.</p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-semibold text-text-primary">Fee Summary</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-border">
                <span className="text-text-secondary">Total Course Fee:</span>
                <span className="font-bold text-text-primary">{formatCurrency(totalBilled)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border">
                <span className="text-text-secondary">Paid to Date:</span>
                <span className="font-bold text-emerald-600">{formatCurrency(totalPaid)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border">
                <span className="text-text-secondary">Outstanding Balance:</span>
                <span className="font-bold text-danger">{formatCurrency(balanceDue)}</span>
              </div>
            </div>

            {invoices.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => generateInvoicePDF(invoices[0], student, course)}
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Download Fee Invoice (PDF)
              </Button>
            )}
          </Card>
        </div>
      )}

      {/* TAB 2: PERSONAL DETAILS */}
      {activeTab === 'personal' && (
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider border-b border-border pb-1">
                Personal Information
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-text-secondary">Full Name:</span>
                <span className="font-semibold text-text-primary">{student.fullName}</span>
                <span className="text-text-secondary">Date of Birth:</span>
                <span className="font-medium text-text-primary">{formatDate(student.dateOfBirth)}</span>
                <span className="text-text-secondary">Gender:</span>
                <span className="font-medium text-text-primary">{student.gender || '—'}</span>
                <span className="text-text-secondary">Primary Phone:</span>
                <span className="font-medium text-text-primary">{student.phone}</span>
                <span className="text-text-secondary">Alternate Phone:</span>
                <span className="font-medium text-text-primary">{student.alternatePhone || '—'}</span>
                <span className="text-text-secondary">Email:</span>
                <span className="font-medium text-text-primary">{student.email}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider border-b border-border pb-1">
                Address & Location
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-text-secondary">Address:</span>
                <span className="font-medium text-text-primary">{student.address || '—'}</span>
                <span className="text-text-secondary">Area / Colony:</span>
                <span className="font-medium text-text-primary">{student.area || '—'}</span>
                <span className="text-text-secondary">City:</span>
                <span className="font-medium text-text-primary">{student.city || 'Pune'}</span>
                <span className="text-text-secondary">State:</span>
                <span className="font-medium text-text-primary">{student.state || 'Maharashtra'}</span>
                <span className="text-text-secondary">PIN Code:</span>
                <span className="font-medium text-text-primary">{student.pinCode || '—'}</span>
                <span className="text-text-secondary">Country:</span>
                <span className="font-medium text-text-primary">{student.country || 'India'}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider border-b border-border pb-1">
                Parent / Guardian Details
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-text-secondary">Parent Name:</span>
                <span className="font-medium text-text-primary">{student.parentName || '—'}</span>
                <span className="text-text-secondary">Parent Phone:</span>
                <span className="font-medium text-text-primary">{student.parentPhone || '—'}</span>
                <span className="text-text-secondary">Emergency Contact:</span>
                <span className="font-medium text-text-primary">{student.emergencyContact || '—'}</span>
                <span className="text-text-secondary">Referred By:</span>
                <span className="font-medium text-text-primary">{student.referredBy || '—'}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider border-b border-border pb-1">
                Enrolment Notes & Purpose
              </h4>
              <p className="text-text-primary bg-slate-50 p-3 rounded-lg border border-border">
                {student.purposeOfJoining || 'Career advancement in software and digital technologies.'}
              </p>
              {student.notes && (
                <p className="text-slate-600 bg-amber-50/50 p-3 rounded-lg border border-amber-200/50 text-[11px]">
                  <strong>Administrative Note:</strong> {student.notes}
                </p>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* TAB 3: DOCUMENTS (WORKFLOW 2) */}
      {activeTab === 'documents' && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Uploaded Documents & Verification</h3>
              <p className="text-xs text-text-secondary">Official government ID, educational certificates and resumes.</p>
            </div>
            <Button size="sm" onClick={() => setUploadDocModalOpen(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" />
              Upload Document
            </Button>
          </div>

          <div className="divide-y divide-border/60">
            {documents.map((doc) => (
              <div key={doc.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded bg-slate-100 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-text-primary">{doc.title}</p>
                    <p className="text-[10px] text-text-secondary capitalize">
                      {doc.documentType.replace('_', ' ')} • Uploaded {formatDate(doc.uploadedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <StatusBadge status={doc.status} />

                  {doc.status !== 'verified' && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs text-emerald-600 border-emerald-300"
                      onClick={() => handleVerifyDoc(doc.id, 'verified')}
                    >
                      <Check className="h-3 w-3 mr-1" />
                      Verify Document
                    </Button>
                  )}

                  {doc.status !== 'rejected' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs text-danger hover:bg-rose-50"
                      onClick={() => handleVerifyDoc(doc.id, 'rejected')}
                    >
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            ))}

            {documents.length === 0 && (
              <p className="text-xs text-text-secondary py-8 text-center">No documents uploaded yet.</p>
            )}
          </div>
        </Card>
      )}

      {/* TAB 4: ACADEMICS & CURRICULUM */}
      {activeTab === 'academics' && (
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary">Program & Education Profile</h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-lg border border-border space-y-1.5">
              <span className="text-[10px] font-bold text-text-secondary uppercase">Prior Qualification</span>
              <p className="text-sm font-bold text-text-primary">{student.highestEducation}</p>
              <p className="text-text-secondary">{student.college}</p>
              <p className="text-[11px] text-emerald-600 font-medium">{student.qualification}</p>
            </div>

            <div className="p-4 bg-blue-50/50 rounded-lg border border-blue-100 space-y-1.5">
              <span className="text-[10px] font-bold text-primary uppercase">Current Enrolment</span>
              <p className="text-sm font-bold text-text-primary">{course?.title}</p>
              <p className="text-text-secondary">Batch: {batch?.name}</p>
              <p className="text-[11px] text-text-primary font-medium">Schedule: {batch?.timetable}</p>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 5: ATTENDANCE (WORKFLOW 4) */}
      {activeTab === 'attendance' && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Attendance History & Sessions</h3>
              <p className="text-xs text-text-secondary">Track session attendance, leaves, and punctuality percentage.</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-primary">{attendancePercentage}%</span>
              <p className="text-[10px] text-text-secondary">Overall Compliance</p>
            </div>
          </div>

          <div className="divide-y divide-border/60">
            {attendance.map((att) => (
              <div key={att.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-text-primary">{formatDate(att.date, 'EEEE, dd MMMM yyyy')}</p>
                  {att.remarks && <p className="text-[11px] text-slate-500">Remarks: "{att.remarks}"</p>}
                </div>
                <StatusBadge status={att.status} />
              </div>
            ))}
            {attendance.length === 0 && (
              <p className="text-xs text-text-secondary py-6 text-center">No attendance recorded yet for this student.</p>
            )}
          </div>
        </Card>
      )}

      {/* TAB 6: ASSIGNMENTS (WORKFLOW 5) */}
      {activeTab === 'assignments' && (
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary">Assignment Submissions & Faculty Grading</h3>
          <div className="divide-y divide-border/60">
            {submissions.map((sub) => (
              <div key={sub.id} className="py-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-text-primary">{sub.fileName}</p>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-primary text-sm">{sub.marksObtained ?? '—'}/100</span>
                    <StatusBadge status={sub.status} />
                  </div>
                </div>
                <p className="text-[11px] text-text-secondary">
                  Submitted on {formatDate(sub.submittedAt)} • URL:{' '}
                  <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    {sub.fileUrl}
                  </a>
                </p>
                {sub.feedback && (
                  <div className="bg-slate-50 p-2.5 rounded border border-border text-[11px] text-slate-700">
                    <strong>Faculty Feedback:</strong> {sub.feedback}
                    <p className="text-[10px] text-slate-400 mt-0.5">— Evaluated by {sub.evaluatedBy}</p>
                  </div>
                )}
              </div>
            ))}
            {submissions.length === 0 && (
              <p className="text-xs text-text-secondary py-6 text-center">No assignments submitted yet.</p>
            )}
          </div>
        </Card>
      )}

      {/* TAB 7: EXAMINATIONS (WORKFLOW 6) */}
      {activeTab === 'examinations' && (
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary">Examination Records & Published Results</h3>
          <div className="divide-y divide-border/60">
            {examResults.map((res) => (
              <div key={res.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-text-primary">Mid-Term Assessment: TypeScript & React Architecture</p>
                  <p className="text-[11px] text-text-secondary">Percentage: {res.percentage}% • {res.remarks}</p>
                </div>
                <div className="text-right">
                  <span className="text-base font-bold text-primary">{res.marksObtained}/100</span>
                  <StatusBadge status={res.isPassed ? 'passed' : 'failed'} />
                </div>
              </div>
            ))}
            {examResults.length === 0 && (
              <p className="text-xs text-text-secondary py-6 text-center">No examination results recorded yet.</p>
            )}
          </div>
        </Card>
      )}

      {/* TAB 8: FEES & PAYMENTS (WORKFLOW 7) */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          {/* Invoices */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-text-primary">Fee Invoices</h3>
                <p className="text-xs text-text-secondary">Issued invoices and pending dues.</p>
              </div>
              {invoices.length > 0 && (
                <Button
                  size="sm"
                  onClick={() => {
                    setPaymentForm({
                      ...paymentForm,
                      invoiceId: invoices[0].id,
                      amount: invoices[0].balanceAmount || 10000,
                      transactionReference: 'TXN-' + Date.now().toString().slice(-6),
                    });
                    setRecordPaymentModalOpen(true);
                  }}
                >
                  <CreditCard className="h-3.5 w-3.5 mr-1" />
                  Record Payment
                </Button>
              )}
            </div>

            <div className="divide-y divide-border/60">
              {invoices.map((inv) => (
                <div key={inv.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-bold text-text-primary">{inv.invoiceNumber}</p>
                      <StatusBadge status={inv.status} />
                    </div>
                    <p className="text-[11px] text-text-secondary mt-0.5">{inv.title}</p>
                    <p className="text-[10px] text-slate-400">Due: {formatDate(inv.dueDate)}</p>
                  </div>

                  <div className="text-right space-y-1">
                    <p className="text-xs font-medium text-text-secondary">
                      Total: <span className="text-text-primary font-bold">{formatCurrency(inv.totalAmount)}</span>
                    </p>
                    <p className="text-xs font-bold text-danger">
                      Balance Due: {formatCurrency(inv.balanceAmount)}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 text-[10px] px-2"
                      onClick={() => generateInvoicePDF(inv, student, course)}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Invoice PDF
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Payment Receipts */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-semibold text-text-primary">Payment History & Receipts</h3>
            <div className="divide-y divide-border/60">
              {payments.map((p) => {
                const inv = invoices.find((i) => i.id === p.invoiceId) || invoices[0];
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-text-primary">{p.receiptNumber}</p>
                      <p className="text-[11px] text-text-secondary">
                        {formatDate(p.paymentDate)} • Mode: {p.paymentMethod.toUpperCase()} • Ref:{' '}
                        {p.transactionReference}
                      </p>
                      {p.notes && <p className="text-[10px] text-slate-400">"{p.notes}"</p>}
                    </div>

                    <div className="text-right space-y-1">
                      <p className="font-bold text-emerald-600 text-sm">{formatCurrency(p.amount)}</p>
                      {inv && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 text-[10px] px-2 text-emerald-700"
                          onClick={() => generatePaymentReceiptPDF(p, inv, student)}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Receipt PDF
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
              {payments.length === 0 && (
                <p className="text-xs text-text-secondary py-4 text-center">No payment transactions recorded.</p>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 9: RESUME */}
      {activeTab === 'resume' && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Placement Resume Document</h3>
              <p className="text-xs text-text-secondary">Student curated resume for corporate interview shortlisting.</p>
            </div>
            <a
              href="https://infinitytechnohub.com/resumes/rohan-mehta-fullstack-cv.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-primary rounded-lg hover:bg-primary-hover"
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              Download Resume
            </a>
          </div>

          <div className="p-6 bg-slate-50 border border-border rounded-lg text-xs space-y-2">
            <h4 className="font-bold text-text-primary text-sm">{student.fullName} — Full Stack Engineer</h4>
            <p className="text-text-secondary">Specialization in React 19, TypeScript, PostgreSQL, and LLM APIs.</p>
            <p className="text-[11px] text-slate-500">
              Verified by Corporate Placement Head (Neha Saxena) on 14 Feb 2026.
            </p>
          </div>
        </Card>
      )}

      {/* TAB 10: PLACEMENTS (WORKFLOW 8) */}
      {activeTab === 'placements' && (
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary">Corporate Job Applications & Interviews</h3>
          <div className="divide-y divide-border/60">
            {jobApplications.map((app) => {
              const job = jobs.find((j) => j.id === app.jobId);
              return (
                <div key={app.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-text-primary">{job?.companyName || 'Company'}</p>
                    <p className="text-[11px] text-text-secondary">{job?.jobTitle} • {job?.salaryRange}</p>
                    {app.feedback && (
                      <p className="text-[11px] text-amber-700 bg-amber-50/70 p-1.5 rounded mt-1">
                        Feedback: {app.feedback}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              );
            })}
            {jobApplications.length === 0 && (
              <p className="text-xs text-text-secondary py-6 text-center">No active job applications.</p>
            )}
          </div>
        </Card>
      )}

      {/* TAB 11: CERTIFICATES (WORKFLOW 9) */}
      {activeTab === 'certificates' && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Issued Official Certificates</h3>
              <p className="text-xs text-text-secondary">Academic graduation certificates and verification codes.</p>
            </div>
            <Button size="sm" onClick={() => setIssueCertModalOpen(true)}>
              <Award className="h-3.5 w-3.5 mr-1" />
              Issue Certificate
            </Button>
          </div>

          <div className="divide-y divide-border/60">
            {certificates.map((cert) => (
              <div key={cert.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="font-bold text-text-primary">{cert.certificateNumber}</p>
                    <StatusBadge status={cert.status} />
                  </div>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Course: {course?.title} • Grade: <span className="font-bold text-primary">{cert.grade}</span>
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Verification Code: {cert.verificationCode} • Issue Date: {formatDate(cert.issueDate)}
                  </p>
                </div>

                {course && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs text-primary border-primary/30 hover:bg-primary-subtle"
                    onClick={() => generateCertificatePDF(cert, student, course)}
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Download Certificate (PDF)
                  </Button>
                )}
              </div>
            ))}
            {certificates.length === 0 && (
              <p className="text-xs text-text-secondary py-6 text-center">No certificates issued yet.</p>
            )}
          </div>
        </Card>
      )}

      {/* TAB 12: ACTIVITY TIMELINE */}
      {activeTab === 'timeline' && (
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary">Audit Log & Event History</h3>
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start space-x-3 text-xs border-l-2 border-primary/40 pl-3">
                <div>
                  <p className="font-bold text-text-primary">{log.action}</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Recorded by <span className="font-medium text-text-primary">{log.userName}</span> ({log.userRole})
                  </p>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{formatDate(log.createdAt, 'dd MMM yyyy, hh:mm a')}</span>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <p className="text-xs text-text-secondary py-6 text-center">No logged activities for this student.</p>
            )}
          </div>
        </Card>
      )}

      {/* RECORD PAYMENT MODAL */}
      <Dialog
        open={recordPaymentModalOpen}
        onOpenChange={setRecordPaymentModalOpen}
        title={`Record Payment for ${student.fullName}`}
        description="Records an official fee installment, settles invoice balance, and generates an official PDF receipt."
        maxWidth="md"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <Select
            label="Target Fee Invoice"
            required
            value={paymentForm.invoiceId}
            onChange={(e) => {
              const inv = invoices.find((i) => i.id === e.target.value);
              setPaymentForm({
                ...paymentForm,
                invoiceId: e.target.value,
                amount: inv ? inv.balanceAmount : 15000,
              });
            }}
          >
            {invoices.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.invoiceNumber} — Balance: {formatCurrency(inv.balanceAmount)} (Total: {formatCurrency(inv.totalAmount)})
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Payment Amount (₹)"
              type="number"
              required
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
            />
            <Select
              label="Payment Method"
              value={paymentForm.paymentMethod}
              onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value as any })}
            >
              <option value="upi">UPI (GPay/PhonePe)</option>
              <option value="bank_transfer">Bank Transfer (NEFT/IMPS)</option>
              <option value="card">Card (POS / Swipe)</option>
              <option value="cash">Cash Counter</option>
            </Select>
          </div>

          <Input
            label="Transaction Reference / Cheque No."
            value={paymentForm.transactionReference}
            onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
            placeholder="e.g. UPI/2026/0227/998182"
          />

          <Textarea
            label="Accounts Remarks"
            value={paymentForm.notes}
            onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
            placeholder="2nd installment confirmation / fee receipt notes"
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setRecordPaymentModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="success">
              Save Payment & Issue Receipt
            </Button>
          </div>
        </form>
      </Dialog>

      {/* UPLOAD DOCUMENT MODAL */}
      <Dialog
        open={uploadDocModalOpen}
        onOpenChange={setUploadDocModalOpen}
        title="Upload Verification Document"
        maxWidth="md"
      >
        <form onSubmit={handleUploadDoc} className="space-y-4">
          <Input
            label="Document Title"
            required
            value={docForm.title}
            onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
            placeholder="e.g. B.E. Degree Certificate or Aadhaar Card"
          />

          <Select
            label="Document Category"
            value={docForm.documentType}
            onChange={(e) => setDocForm({ ...docForm, documentType: e.target.value as any })}
          >
            <option value="educational_certificate">Educational Certificate</option>
            <option value="government_id">Government ID (Aadhaar/PAN)</option>
            <option value="passport_photo">Passport Photo</option>
            <option value="resume">Resume / CV</option>
            <option value="other">Other Document</option>
          </Select>

          <div className="border border-dashed border-border rounded-lg p-6 text-center text-xs text-text-secondary bg-slate-50">
            <FileText className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="font-semibold text-text-primary">Click to select or drag and drop file</p>
            <p className="text-[10px] text-slate-400 mt-0.5">PDF, PNG, JPG up to 10MB</p>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setUploadDocModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Upload Document</Button>
          </div>
        </form>
      </Dialog>

      {/* ISSUE CERTIFICATE MODAL */}
      <Dialog
        open={issueCertModalOpen}
        onOpenChange={setIssueCertModalOpen}
        title={`Issue Graduation Certificate to ${student.fullName}`}
        description="Generates an accredited digital certificate with verifiable ID and KaTeX / PDF generation support."
        maxWidth="md"
      >
        <form onSubmit={handleIssueCert} className="space-y-4">
          <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200/60 text-xs text-amber-900 space-y-1">
            <p className="font-bold">Course: {course?.title}</p>
            <p className="text-[11px]">The certificate will be instantly accessible from the Student Portal.</p>
          </div>

          <Select
            label="Academic Grade Awarded"
            value={certGrade}
            onChange={(e) => setCertGrade(e.target.value)}
          >
            <option value="A+ (Distinction)">A+ (Distinction — Above 90%)</option>
            <option value="A (First Class with Distinction)">A (First Class with Distinction — 80-89%)</option>
            <option value="B+ (First Class)">B+ (First Class — 70-79%)</option>
            <option value="B (Higher Second Class)">B (Higher Second Class — 60-69%)</option>
          </Select>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setIssueCertModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Issue Official Certificate
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
