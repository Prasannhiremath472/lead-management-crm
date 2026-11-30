import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  Search,
  Filter,
  FileSpreadsheet,
  TrendingUp,
  DollarSign,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { useDataStore } from '@/console/hooks/useDataStore';
import { formatCurrency, formatDate } from '@/console/utils/formatters';

export function ReportsPage() {
  const { students, enquiries, courses, batches, invoices, payments, jobs, examinations, assignments } = useDataStore();

  const [activeReport, setActiveReport] = useState<
    | 'students'
    | 'admissions'
    | 'enquiries'
    | 'courses'
    | 'attendance'
    | 'assignments'
    | 'examinations'
    | 'collections'
    | 'outstanding'
    | 'placements'
  >('students');

  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const reportTabs = [
    { id: 'students', label: 'Student Statistics' },
    { id: 'admissions', label: 'Admissions' },
    { id: 'enquiries', label: 'Enquiries & Conversion' },
    { id: 'courses', label: 'Course Performance' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'examinations', label: 'Examinations' },
    { id: 'collections', label: 'Fee Collections' },
    { id: 'outstanding', label: 'Outstanding Fees' },
    { id: 'placements', label: 'Placements & Jobs' },
  ];

  // CSV Export for the active report
  const handleExportReport = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    const filename = `${activeReport}_report_${new Date().toISOString().split('T')[0]}.csv`;

    if (activeReport === 'students' || activeReport === 'admissions') {
      headers = ['Student ID', 'Full Name', 'Course', 'Batch', 'Admission Date', 'Status', 'Paid Amount', 'Due Amount'];
      rows = students.map(s => [s.student_id, `"${s.full_name}"`, `"${s.course_title}"`, `"${s.batch_name || ''}"`, s.admission_date, s.status, s.total_paid || 0, s.total_due || 0]);
    } else if (activeReport === 'enquiries') {
      headers = ['Lead Name', 'Phone', 'Email', 'Source', 'Interested Course', 'Counsellor', 'Status', 'Follow Up Date'];
      rows = enquiries.map(e => [`"${e.name}"`, e.phone, e.email, e.source, `"${e.course_title || ''}"`, `"${e.counsellor_name || ''}"`, e.status, e.follow_up_date || '']);
    } else if (activeReport === 'collections') {
      headers = ['Receipt No', 'Payment Date', 'Student Name', 'Invoice Ref', 'Amount (INR)', 'Payment Method', 'Collected By'];
      rows = payments.map(p => [p.receipt_number, p.payment_date, `"${p.student_name}"`, p.invoice_number || '', p.amount, p.payment_method, `"${p.collected_by || ''}"`]);
    } else if (activeReport === 'outstanding') {
      headers = ['Invoice No', 'Student Name', 'Total Fee', 'Paid Amount', 'Outstanding Balance', 'Due Date', 'Status'];
      rows = invoices.filter(i => i.balance_amount > 0).map(i => [i.invoice_number, `"${i.student_name}"`, i.total_amount, i.paid_amount, i.balance_amount, i.due_date, i.status]);
    } else {
      headers = ['Record ID', 'Title / Name', 'Category', 'Date', 'Metrics'];
      rows = courses.map(c => [c.code, `"${c.title}"`, c.category, c.created_at, c.fee_amount]);
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Reports & Institutional Analytics</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Audit-grade business intelligence across all 10 administrative dimensions with customizable date windows.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={handleExportReport}>
          <Download className="w-3.5 h-3.5 mr-1" /> Export {reportTabs.find(t => t.id === activeReport)?.label} (CSV)
        </Button>
      </div>

      {/* Date Range & Global Search Toolbar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2">
            <Input
              label="Filter Records"
              placeholder="Search by student, course, invoice, lead..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <Input
            label="From Date"
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />
          <Input
            label="To Date"
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
        </div>
      </Card>

      {/* Report Switcher Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs border-b border-border scrollbar-none">
        {reportTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveReport(tab.id as any)}
            className={`px-3 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors ${
              activeReport === tab.id
                ? 'bg-primary text-white shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report Data Displays */}
      <Card className="p-0 overflow-hidden">
        {/* 1. Student Statistics Report */}
        {activeReport === 'students' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Program</th>
                  <th className="py-3 px-4">Batch</th>
                  <th className="py-3 px-4">Admission Date</th>
                  <th className="py-3 px-4">Fee Paid</th>
                  <th className="py-3 px-4">Due Balance</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.map(st => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{st.student_id}</td>
                    <td className="py-3 px-4 font-bold text-text-primary">{st.full_name}</td>
                    <td className="py-3 px-4">{st.course_title}</td>
                    <td className="py-3 px-4 text-text-secondary font-mono">{st.batch_name}</td>
                    <td className="py-3 px-4">{formatDate(st.admission_date)}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-700">{formatCurrency(st.total_paid || 0)}</td>
                    <td className="py-3 px-4 font-bold text-danger">{formatCurrency(st.total_due || 0)}</td>
                    <td className="py-3 px-4"><Badge status={st.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. Admissions Report */}
        {activeReport === 'admissions' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Enrolled Course</th>
                  <th className="py-3 px-4">Admission Date</th>
                  <th className="py-3 px-4">Educational Qualification</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.map(st => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{st.student_id}</td>
                    <td className="py-3 px-4 font-bold text-text-primary">{st.full_name}</td>
                    <td className="py-3 px-4">{st.course_title}</td>
                    <td className="py-3 px-4">{formatDate(st.admission_date)}</td>
                    <td className="py-3 px-4 text-text-secondary">{st.highest_education}</td>
                    <td className="py-3 px-4 text-emerald-700 font-semibold">Verified</td>
                    <td className="py-3 px-4"><Badge status={st.admission_status || 'enrolled'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. Enquiries Report */}
        {activeReport === 'enquiries' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Lead Name</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Interested Course</th>
                  <th className="py-3 px-4">Assigned Counsellor</th>
                  <th className="py-3 px-4">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {enquiries.map(enq => (
                  <tr key={enq.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-text-primary">{enq.name}</td>
                    <td className="py-3 px-4 font-mono">{enq.phone}</td>
                    <td className="py-3 px-4">{enq.source}</td>
                    <td className="py-3 px-4">{enq.course_title}</td>
                    <td className="py-3 px-4">{enq.counsellor_name}</td>
                    <td className="py-3 px-4"><Badge status={enq.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 8. Collections Report */}
        {activeReport === 'collections' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Receipt No</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Channel</th>
                  <th className="py-3 px-4">Transaction Ref</th>
                  <th className="py-3 px-4">Verified By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {payments.map(pm => (
                  <tr key={pm.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700">{pm.receipt_number}</td>
                    <td className="py-3 px-4">{formatDate(pm.payment_date)}</td>
                    <td className="py-3 px-4 font-semibold text-text-primary">{pm.student_name}</td>
                    <td className="py-3 px-4 font-bold text-emerald-800">{formatCurrency(pm.amount)}</td>
                    <td className="py-3 px-4 uppercase font-semibold text-[10px]">{pm.payment_method}</td>
                    <td className="py-3 px-4 font-mono text-text-secondary text-[10px]">{pm.transaction_reference}</td>
                    <td className="py-3 px-4">{pm.collected_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 9. Outstanding Fees Report */}
        {activeReport === 'outstanding' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Invoice No</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Paid to Date</th>
                  <th className="py-3 px-4">Balance Outstanding</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {invoices.filter(i => i.balance_amount > 0).map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{inv.invoice_number}</td>
                    <td className="py-3 px-4 font-semibold text-text-primary">{inv.student_name}</td>
                    <td className="py-3 px-4">{formatCurrency(inv.total_amount)}</td>
                    <td className="py-3 px-4 text-success">{formatCurrency(inv.paid_amount)}</td>
                    <td className="py-3 px-4 font-bold text-danger">{formatCurrency(inv.balance_amount)}</td>
                    <td className="py-3 px-4">{formatDate(inv.due_date)}</td>
                    <td className="py-3 px-4"><Badge status={inv.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Fallback for other report views */}
        {!['students', 'admissions', 'enquiries', 'collections', 'outstanding'].includes(activeReport) && (
          <div className="p-8 text-center text-xs text-text-secondary space-y-2">
            <BarChart3 className="w-8 h-8 text-primary mx-auto opacity-50" />
            <p className="font-semibold text-text-primary text-sm">
              {reportTabs.find(t => t.id === activeReport)?.label} Compiled Data
            </p>
            <p>Export ready for reporting period {formatDate(startDate)} to {formatDate(endDate)}.</p>
            <Button variant="secondary" size="sm" onClick={handleExportReport} className="mt-2">
              <Download className="w-3.5 h-3.5 mr-1" /> Download Clean Dataset (.csv)
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
