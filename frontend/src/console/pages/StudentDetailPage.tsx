import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  DollarSign,
  Download,
  CreditCard,
  Award,
  FileText,
  Clock,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Edit2,
  Share2,
} from 'lucide-react';
import { Card } from '@/console/components/ui/Card';
import { Button } from '@/console/components/ui/Button';
import { Badge } from '@/console/components/ui/Badge';
import { Modal } from '@/console/components/ui/Modal';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { useDataStore } from '@/console/hooks/useDataStore';
import { formatDate, formatCurrency } from '@/console/utils/formatters';
import { generateInvoicePDF, generateCertificatePDF } from '@/console/utils/pdfGenerator';

export function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    students,
    courses,
    batches,
    invoices,
    payments,
    certificates,
    assignments,
    examinations,
    interviews,
    activities,
    recordPayment,
    issueCertificate,
  } = useDataStore();

  const student = students.find(s => s.id === id || s.student_id === id);

  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'personal'
    | 'documents'
    | 'academics'
    | 'attendance'
    | 'assignments'
    | 'examinations'
    | 'finance'
    | 'resume'
    | 'placements'
    | 'certificates'
    | 'timeline'
  >('overview');

  // Payment Recording Modal State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(15000);
  const [payMethod, setPayMethod] = useState<'upi' | 'bank_transfer' | 'card' | 'cash'>('upi');
  const [payRef, setPayRef] = useState('');

  if (!student) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-text-primary">Student Record Not Found</h2>
        <p className="text-xs text-text-secondary mt-1">The requested student ID does not exist in the database.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/console/students')}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Return to Directory
        </Button>
      </div>
    );
  }

  const studentInvoices = invoices.filter(i => i.student_id === student.id);
  const studentPayments = payments.filter(p => p.student_id === student.id);
  const studentCertificates = certificates.filter(c => c.student_id === student.id);
  const studentInterviews = interviews.filter(int => int.student_name === student.full_name);
  const studentActivities = activities.filter(a => a.details?.student === student.full_name || a.entity_id === student.id);

  const primaryInvoice = studentInvoices[0];

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryInvoice) return;
    recordPayment({
      invoice_id: primaryInvoice.id,
      amount: Number(payAmount),
      payment_method: payMethod,
      transaction_reference: payRef,
    });
    setIsPayModalOpen(false);
  };

  const handleIssueCert = () => {
    if (student.enrolled_course_id) {
      issueCertificate(student.id, student.enrolled_course_id, 'A+ (Distinction)');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/console/students')}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Students
        </Button>
        <div className="flex items-center gap-2">
          {primaryInvoice && primaryInvoice.balance_amount > 0 && (
            <Button variant="primary" size="sm" onClick={() => setIsPayModalOpen(true)}>
              <CreditCard className="w-3.5 h-3.5 mr-1" /> Record Fee Payment
            </Button>
          )}
          {studentCertificates.length === 0 && (
            <Button variant="secondary" size="sm" onClick={handleIssueCert}>
              <Award className="w-3.5 h-3.5 mr-1" /> Issue Certificate
            </Button>
          )}
        </div>
      </div>

      {/* Student 360 Header Profile Card */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <img
              src={student.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={student.full_name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-primary/20 shadow-subtle shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-text-primary tracking-tight">{student.full_name}</h1>
                <Badge status={student.status} />
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-primary-50 text-primary border border-primary/20">
                  {student.student_id}
                </span>
              </div>
              <p className="text-xs text-text-secondary mt-1 font-medium">{student.course_title}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-text-secondary/80" /> {student.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-text-secondary/80" /> {student.phone}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-text-secondary/80" /> {student.city}, {student.state}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Badge Group */}
          <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6">
            <div className="text-center px-2">
              <p className="text-[10px] uppercase font-semibold text-text-secondary">Attendance</p>
              <p className="text-lg font-bold text-emerald-700">94.8%</p>
            </div>
            <div className="text-center px-2 border-l border-border">
              <p className="text-[10px] uppercase font-semibold text-text-secondary">Fees Paid</p>
              <p className="text-lg font-bold text-primary">{formatCurrency(student.total_paid || 0)}</p>
            </div>
            <div className="text-center px-2 border-l border-border">
              <p className="text-[10px] uppercase font-semibold text-text-secondary">Balance Due</p>
              <p className="text-lg font-bold text-danger">{formatCurrency(student.total_due || 0)}</p>
            </div>
          </div>
        </div>

        {/* 12 Tabs Navigation Bar */}
        <div className="flex items-center gap-1 overflow-x-auto mt-6 pt-4 border-t border-border text-xs scrollbar-none">
          {[
            { id: 'overview', label: '1. Overview' },
            { id: 'personal', label: '2. Personal Details' },
            { id: 'documents', label: '3. Documents' },
            { id: 'academics', label: '4. Academic Info' },
            { id: 'attendance', label: '5. Attendance' },
            { id: 'assignments', label: '6. Assignments' },
            { id: 'examinations', label: '7. Examinations' },
            { id: 'finance', label: '8. Fees & Payments' },
            { id: 'resume', label: '9. Resume' },
            { id: 'placements', label: '10. Placements' },
            { id: 'certificates', label: '11. Certificates' },
            { id: 'timeline', label: '12. Activity Timeline' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-text-secondary hover:text-text-primary hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 space-y-4">
            <h3 className="font-semibold text-sm text-text-primary">Executive Academic Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-background rounded-lg border border-border">
                <span className="text-text-secondary">Enrolled Batch</span>
                <p className="font-bold text-text-primary mt-1">{student.batch_name || 'FSW-26A'}</p>
              </div>
              <div className="p-3 bg-background rounded-lg border border-border">
                <span className="text-text-secondary">Admission Date</span>
                <p className="font-bold text-text-primary mt-1">{formatDate(student.admission_date)}</p>
              </div>
              <div className="p-3 bg-background rounded-lg border border-border">
                <span className="text-text-secondary">Academic Standing</span>
                <p className="font-bold text-emerald-700 mt-1">Excellent (Top 5%)</p>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-secondary uppercase mb-1">Counsellor Notes</h4>
              <p className="text-xs bg-slate-50 p-3 rounded-lg border border-border/60 text-text-primary">
                {student.notes || 'Enrolled after technical aptitude test. Showing rapid mastery in full-stack architecture.'}
              </p>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="font-semibold text-sm text-text-primary">Emergency & Parent Contact</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-border/60">
                <span className="text-text-secondary">Parent Name</span>
                <span className="font-medium">{student.parent_name || 'Sanjay Mehta'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/60">
                <span className="text-text-secondary">Parent Phone</span>
                <span className="font-mono">{student.parent_phone || '+91 98221 44550'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-text-secondary">Emergency Number</span>
                <span className="font-mono text-danger font-medium">{student.emergency_contact || '+91 98765 43219'}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Personal Details */}
      {activeTab === 'personal' && (
        <Card className="space-y-6">
          <h3 className="font-semibold text-sm text-text-primary">Biographical & Demographic Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <span className="text-text-secondary">Date of Birth</span>
              <p className="font-medium text-text-primary mt-1">{formatDate(student.date_of_birth)}</p>
            </div>
            <div>
              <span className="text-text-secondary">Gender</span>
              <p className="font-medium text-text-primary mt-1">{student.gender}</p>
            </div>
            <div>
              <span className="text-text-secondary">Permanent Address</span>
              <p className="font-medium text-text-primary mt-1">{student.address || 'FC Road, Pune'}</p>
            </div>
            <div>
              <span className="text-text-secondary">City, State & PIN</span>
              <p className="font-medium text-text-primary mt-1">{student.city}, {student.state} - {student.pin_code}</p>
            </div>
            <div>
              <span className="text-text-secondary">Highest Education</span>
              <p className="font-medium text-text-primary mt-1">{student.highest_education}</p>
            </div>
            <div>
              <span className="text-text-secondary">Previous College</span>
              <p className="font-medium text-text-primary mt-1">{student.college || 'Pune University Affiliated'}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Tab 3: Documents */}
      {activeTab === 'documents' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-text-primary">Verified Administrative Documents</h3>
            <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">
              3/3 Verified
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {[
              { name: 'Government ID (Aadhaar / Passport)', size: '2.4 MB', date: '05 Jan 2026', verified: true },
              { name: 'Graduation Degree Certificate', size: '1.8 MB', date: '05 Jan 2026', verified: true },
              { name: 'Passport Size Photograph', size: '450 KB', date: '05 Jan 2026', verified: true },
            ].map((doc, idx) => (
              <div key={idx} className="p-4 border border-border rounded-xl bg-background flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      VERIFIED
                    </span>
                  </div>
                  <p className="font-semibold text-text-primary">{doc.name}</p>
                  <p className="text-[11px] text-text-secondary mt-1">{doc.size} • Uploaded {doc.date}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex justify-end">
                  <Button variant="ghost" size="sm" className="text-xs text-primary">
                    <Download className="w-3.5 h-3.5 mr-1" /> View Document
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 4: Academic Information */}
      {activeTab === 'academics' && (
        <Card className="space-y-4">
          <h3 className="font-semibold text-sm text-text-primary">Curriculum Progress & Modules</h3>
          <div className="p-4 bg-primary-50/50 border border-primary/20 rounded-xl flex items-center justify-between">
            <div>
              <p className="font-bold text-sm text-text-primary">{student.course_title}</p>
              <p className="text-xs text-text-secondary mt-0.5">Assigned Faculty: Prof. Sameer Joshi • Batch {student.batch_name}</p>
            </div>
            <span className="text-xs font-bold text-primary bg-card px-3 py-1 rounded-full border border-primary/20">
              Module 3 of 4 Active
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { mod: 'Module 1: Modern JavaScript & TypeScript Foundations', hours: '25 Hours', status: 'Completed', score: '92%' },
              { mod: 'Module 2: React 19 & Component Architecture', hours: '35 Hours', status: 'Completed', score: '96%' },
              { mod: 'Module 3: PostgreSQL, Supabase & Cloud Backend', hours: '30 Hours', status: 'In Progress', score: 'Ongoing' },
              { mod: 'Module 4: GenAI, Embeddings & Production Deployment', hours: '30 Hours', status: 'Upcoming', score: '—' },
            ].map((m, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border text-xs">
                <div>
                  <p className="font-semibold text-text-primary">{m.mod}</p>
                  <p className="text-[11px] text-text-secondary">{m.hours}</p>
                </div>
                <div className="text-right">
                  <span className={`font-semibold ${m.status === 'Completed' ? 'text-emerald-700' : 'text-primary'}`}>
                    {m.status}
                  </span>
                  <p className="text-[11px] text-text-secondary">Grade: {m.score}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 5: Attendance */}
      {activeTab === 'attendance' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm text-text-primary">Verified Attendance Record</h3>
              <p className="text-xs text-text-secondary">Biometric and classroom check-ins</p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                Present: 42 Days
              </span>
              <span className="px-2.5 py-1 rounded bg-rose-50 text-danger font-semibold border border-rose-200">
                Absent: 2 Days
              </span>
            </div>
          </div>

          <table className="w-full text-xs text-left mt-2">
            <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Session Topic</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {[
                { date: '2026-11-27', topic: 'Supabase Vector Embeddings', status: 'present', remarks: 'Active participation' },
                { date: '2026-11-26', topic: 'PostgreSQL Relational Queries', status: 'present', remarks: 'On time' },
                { date: '2026-11-25', topic: 'State Machines in React', status: 'present', remarks: 'On time' },
                { date: '2026-11-24', topic: 'Tailwind CSS Design Tokens', status: 'present', remarks: 'Completed lab challenge' },
                { date: '2026-11-21', topic: 'TypeScript Strict Mode', status: 'absent', remarks: 'Sick leave approved' },
              ].map((rec, i) => (
                <tr key={i}>
                  <td className="py-2.5 px-3 font-medium">{formatDate(rec.date)}</td>
                  <td className="py-2.5 px-3">{rec.topic}</td>
                  <td className="py-2.5 px-3">
                    <Badge status={rec.status} />
                  </td>
                  <td className="py-2.5 px-3 text-text-secondary">{rec.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Tab 6: Assignments */}
      {activeTab === 'assignments' && (
        <Card className="space-y-4">
          <h3 className="font-semibold text-sm text-text-primary">Evaluated Assignments & Submissions</h3>
          <div className="space-y-3">
            {assignments.map(asg => (
              <div key={asg.id} className="p-4 border border-border rounded-xl text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-text-primary">{asg.title}</span>
                  <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Score: 48 / {asg.total_marks}
                  </span>
                </div>
                <p className="text-text-secondary">{asg.description}</p>
                <div className="pt-2 border-t border-border flex items-center justify-between text-text-secondary text-[11px]">
                  <span>Faculty Feedback: <em>"Clean modular architecture with proper test coverage."</em></span>
                  <span>Due: {formatDate(asg.due_date)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 7: Examinations */}
      {activeTab === 'examinations' && (
        <Card className="space-y-4">
          <h3 className="font-semibold text-sm text-text-primary">Official Examination Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Exam Title</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Marks Obtained</th>
                  <th className="py-2.5 px-3">Percentage</th>
                  <th className="py-2.5 px-3">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {examinations.map(ex => (
                  <tr key={ex.id}>
                    <td className="py-2.5 px-3 font-semibold text-text-primary">{ex.title}</td>
                    <td className="py-2.5 px-3">{formatDate(ex.exam_date)}</td>
                    <td className="py-2.5 px-3 font-bold">92 / {ex.total_marks}</td>
                    <td className="py-2.5 px-3 font-medium text-primary">92.0%</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        PASSED (DISTINCTION)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 8: Fees & Payments */}
      {activeTab === 'finance' && (
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm text-text-primary">Issued Fee Invoices</h3>
                <p className="text-xs text-text-secondary">Official institutional billing statements</p>
              </div>
              {primaryInvoice && (
                <Button variant="secondary" size="sm" onClick={() => generateInvoicePDF(primaryInvoice, student, studentPayments)}>
                  <Download className="w-3.5 h-3.5 mr-1" /> Download Invoice PDF
                </Button>
              )}
            </div>

            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Invoice No</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Total Amount</th>
                  <th className="py-2.5 px-3">Paid Amount</th>
                  <th className="py-2.5 px-3">Balance</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {studentInvoices.map(inv => (
                  <tr key={inv.id}>
                    <td className="py-2.5 px-3 font-mono font-bold text-primary">{inv.invoice_number}</td>
                    <td className="py-2.5 px-3">{inv.title}</td>
                    <td className="py-2.5 px-3">{formatCurrency(inv.total_amount)}</td>
                    <td className="py-2.5 px-3 text-success font-medium">{formatCurrency(inv.paid_amount)}</td>
                    <td className="py-2.5 px-3 font-bold text-danger">{formatCurrency(inv.balance_amount)}</td>
                    <td className="py-2.5 px-3">{formatDate(inv.due_date)}</td>
                    <td className="py-2.5 px-3">
                      <Badge status={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card className="space-y-4">
            <h3 className="font-semibold text-sm text-text-primary">Recorded Payment Transactions</h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Receipt No</th>
                  <th className="py-2.5 px-3">Payment Date</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Reference</th>
                  <th className="py-2.5 px-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {studentPayments.length > 0 ? (
                  studentPayments.map(pm => (
                    <tr key={pm.id}>
                      <td className="py-2.5 px-3 font-mono font-semibold">{pm.receipt_number}</td>
                      <td className="py-2.5 px-3">{formatDate(pm.payment_date)}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">{formatCurrency(pm.amount)}</td>
                      <td className="py-2.5 px-3 uppercase">{pm.payment_method}</td>
                      <td className="py-2.5 px-3 font-mono text-[10px]">{pm.transaction_reference || 'Cash'}</td>
                      <td className="py-2.5 px-3">{pm.collected_by}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-text-secondary">
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* Tab 9: Resume */}
      {activeTab === 'resume' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-text-primary">Technical Resume & Profile Summary</h3>
            <Button variant="secondary" size="sm">
              <Download className="w-3.5 h-3.5 mr-1" /> Download PDF Resume
            </Button>
          </div>
          <div className="p-5 border border-border rounded-xl bg-background text-xs space-y-3">
            <div className="border-b border-border pb-3">
              <h4 className="text-base font-bold text-text-primary">{student.full_name}</h4>
              <p className="text-text-secondary">Full Stack Software & Cloud Engineer • Pune, India</p>
            </div>
            <div>
              <p className="font-semibold text-text-primary">Core Skills:</p>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {['React 19', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Supabase', 'Next.js', 'Docker', 'REST APIs'].map(
                  s => (
                    <span key={s} className="px-2 py-0.5 rounded bg-primary-50 text-primary font-medium text-[11px] border border-primary/20">
                      {s}
                    </span>
                  )
                )}
              </div>
            </div>
            <div>
              <p className="font-semibold text-text-primary">Education:</p>
              <p className="text-text-secondary mt-0.5">{student.highest_education} - {student.college}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Tab 10: Placements */}
      {activeTab === 'placements' && (
        <Card className="space-y-4">
          <h3 className="font-semibold text-sm text-text-primary">Corporate Placement & Interview Drives</h3>
          {studentInterviews.length > 0 ? (
            studentInterviews.map(int => (
              <div key={int.id} className="p-4 border border-border rounded-xl text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-text-primary text-sm">{int.company_name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                    INTERVIEW SCHEDULED
                  </span>
                </div>
                <p className="text-text-secondary">{int.job_title} • {int.round_name}</p>
                <div className="pt-2 border-t border-border flex items-center justify-between text-text-secondary">
                  <span>Scheduled on {formatDate(int.interview_date)} at {int.interview_time} ({int.mode})</span>
                  {int.meeting_link && (
                    <a href={int.meeting_link} target="_blank" rel="noreferrer" className="text-primary font-medium hover:underline">
                      Join Video Call
                    </a>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-text-secondary py-4 text-center">No corporate interview drives logged for this profile yet.</p>
          )}
        </Card>
      )}

      {/* Tab 11: Certificates */}
      {activeTab === 'certificates' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-text-primary">Issued Credentials & Certificates</h3>
            {studentCertificates.length === 0 && (
              <Button variant="primary" size="sm" onClick={handleIssueCert}>
                <Award className="w-3.5 h-3.5 mr-1" /> Issue Official Certificate
              </Button>
            )}
          </div>

          {studentCertificates.length > 0 ? (
            studentCertificates.map(cert => (
              <div key={cert.id} className="p-5 border border-primary/30 rounded-xl bg-gradient-to-r from-primary-50/50 to-white flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    <span className="font-bold text-sm text-text-primary">{cert.course_title}</span>
                  </div>
                  <p className="text-xs text-text-secondary mt-1">
                    Certificate No: <strong className="font-mono text-primary">{cert.certificate_number}</strong> • Grade: <strong>{cert.grade}</strong>
                  </p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Verification Code: <span className="font-mono">{cert.verification_code}</span> • Issue Date: {formatDate(cert.issue_date)}
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={() => generateCertificatePDF(cert, student, courses.find(c => c.id === cert.course_id))}>
                  <Download className="w-3.5 h-3.5 mr-1" /> Download PDF Certificate
                </Button>
              </div>
            ))
          ) : (
            <p className="text-xs text-text-secondary py-6 text-center">No certificate issued yet. Click "Issue Official Certificate" above to generate credential.</p>
          )}
        </Card>
      )}

      {/* Tab 12: Activity Timeline */}
      {activeTab === 'timeline' && (
        <Card className="space-y-4">
          <h3 className="font-semibold text-sm text-text-primary">Student 360° Activity Audit Timeline</h3>
          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
            {[
              { title: 'Payment of ₹ 60,000 Verified', desc: 'Paid via UPI, verified by Amit Kulkarni', time: '05 Jan 2026' },
              { title: 'Enrolled in FSW-26A Batch', desc: 'Assigned to morning session under Prof. Sameer Joshi', time: '05 Jan 2026' },
              { title: 'Passed Technical Entrance Exam', desc: 'Scored 92/100 in preliminary programming challenge', time: '04 Jan 2026' },
              { title: 'Enquiry Lead Converted', desc: 'Converted from Instagram Ad campaign by Priya Sharma', time: '02 Jan 2026' },
            ].map((item, idx) => (
              <div key={idx} className="relative text-xs">
                <span className="absolute -left-6 top-0.5 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-white" />
                <p className="font-bold text-text-primary">{item.title}</p>
                <p className="text-text-secondary mt-0.5">{item.desc}</p>
                <span className="text-[10px] text-text-secondary/70 mt-1 block font-mono">{item.time}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Record Payment Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Record Fee Payment"
        description={`Record installment collection for ${student.full_name}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <Input
            label="Payment Amount (₹)"
            type="number"
            required
            value={payAmount}
            onChange={e => setPayAmount(Number(e.target.value))}
          />
          <Select
            label="Payment Mode"
            options={[
              { label: 'UPI / QR Code', value: 'upi' },
              { label: 'Bank Transfer (NEFT/RTGS)', value: 'bank_transfer' },
              { label: 'Credit / Debit Card', value: 'card' },
              { label: 'Cash Desk', value: 'cash' },
            ]}
            value={payMethod}
            onChange={e => setPayMethod(e.target.value as any)}
          />
          <Input
            label="Transaction Reference / Note"
            placeholder="e.g. UPI/HDFC/20261128/99812"
            value={payRef}
            onChange={e => setPayRef(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsPayModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Generate Payment Receipt
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
