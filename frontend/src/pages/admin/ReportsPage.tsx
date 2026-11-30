import React, { useState, useEffect } from 'react';
import {
  getStudents,
  getEnquiries,
  getInvoices,
  getPayments,
  getCourses,
  getBatches,
  getAttendance,
  getJobApplications,
  subscribeToStore,
} from '../../services/store';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { formatDate, formatCurrency } from '../../lib/utils';
import { toast } from 'sonner';
import {
  BarChart3,
  Download,
  Users,
  CreditCard,
  Briefcase,
  CalendarCheck2,
  Filter,
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [selectedReport, setSelectedReport] = useState<
    'admissions' | 'enquiries' | 'fees' | 'attendance' | 'placements'
  >('admissions');

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const students = getStudents();
  const enquiries = getEnquiries();
  const invoices = getInvoices();
  const payments = getPayments();
  const courses = getCourses();
  const batches = getBatches();
  const attendance = getAttendance();
  const jobApps = getJobApplications();

  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    let filename = `report_${selectedReport}_${new Date().toISOString().split('T')[0]}.csv`;

    if (selectedReport === 'admissions') {
      headers = ['Student ID', 'Full Name', 'Email', 'Phone', 'Course', 'Batch', 'Admission Date', 'Status'];
      rows = students.map((s) => {
        const c = courses.find((crs) => crs.id === s.enrolledCourseId);
        const b = batches.find((bat) => bat.id === s.enrolledBatchId);
        return [s.studentId, `"${s.fullName}"`, s.email, s.phone, `"${c?.title || ''}"`, `"${b?.name || ''}"`, s.admissionDate, s.status];
      });
    } else if (selectedReport === 'enquiries') {
      headers = ['Lead Name', 'Phone', 'Email', 'Course', 'Source', 'Status', 'Date'];
      rows = enquiries.map((e) => {
        const c = courses.find((crs) => crs.id === e.courseId);
        return [`"${e.name}"`, e.phone, e.email, `"${c?.title || ''}"`, e.source, e.status, formatDate(e.createdAt)];
      });
    } else if (selectedReport === 'fees') {
      headers = ['Invoice #', 'Student Name', 'Course Title', 'Total Fee', 'Amount Paid', 'Balance Due', 'Status', 'Due Date'];
      rows = invoices.map((inv) => {
        const s = students.find((st) => st.id === inv.studentId);
        const c = courses.find((crs) => crs.id === inv.courseId);
        return [inv.invoiceNumber, `"${s?.fullName || ''}"`, `"${c?.title || inv.title}"`, inv.totalAmount, inv.paidAmount, inv.balanceAmount, inv.status, inv.dueDate];
      });
    } else if (selectedReport === 'attendance') {
      headers = ['Date', 'Batch', 'Student ID', 'Student Name', 'Status', 'Remarks'];
      rows = attendance.map((a) => {
        const s = students.find((st) => st.id === a.studentId);
        const b = batches.find((bat) => bat.id === a.batchId);
        return [a.date, `"${b?.name || ''}"`, s?.studentId || '', `"${s?.fullName || ''}"`, a.status, `"${a.remarks || ''}"`];
      });
    } else if (selectedReport === 'placements') {
      headers = ['Student Name', 'Student ID', 'Job ID', 'Application Status', 'Applied At'];
      rows = jobApps.map((app) => {
        const s = students.find((st) => st.id === app.studentId);
        return [`"${s?.fullName || ''}"`, s?.studentId || '', app.jobId, app.status, formatDate(app.appliedAt)];
      });
    }

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${selectedReport} report`);
  };

  const reportCategories = [
    { id: 'admissions', label: 'Student Admissions Report', count: students.length, icon: <Users className="h-4 w-4" /> },
    { id: 'enquiries', label: 'Lead & Conversion Funnel', count: enquiries.length, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'fees', label: 'Tuition Fee Collection & Dues', count: invoices.length, icon: <CreditCard className="h-4 w-4" /> },
    { id: 'attendance', label: 'Attendance Compliance Ledger', count: attendance.length, icon: <CalendarCheck2 className="h-4 w-4" /> },
    { id: 'placements', label: 'Placement Applications Audit', count: jobApps.length, icon: <Briefcase className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Reports & Business Analytics</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Export structured audits, financial reconciliation reports and student academic histories.
          </p>
        </div>

        <Button size="sm" onClick={handleExportCSV}>
          <Download className="h-3.5 w-3.5 mr-1" />
          Export Current Report (CSV)
        </Button>
      </div>

      {/* Category selector */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {reportCategories.map((cat) => {
          const isSelected = selectedReport === cat.id;
          return (
            <Card
              key={cat.id}
              onClick={() => setSelectedReport(cat.id as any)}
              className={`p-3.5 cursor-pointer transition-all border-2 ${isSelected ? 'border-primary bg-primary-subtle/30 shadow-subtle' : 'border-border hover:border-slate-300'}`}
            >
              <div className="flex items-center space-x-2 text-primary">{cat.icon}</div>
              <h3 className="font-bold text-xs text-text-primary mt-2">{cat.label}</h3>
              <p className="text-[11px] text-text-secondary mt-0.5">{cat.count} records available</p>
            </Card>
          );
        })}
      </div>

      {/* Report Data Preview Table */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="font-bold text-xs text-text-primary uppercase tracking-wider">
            {reportCategories.find((c) => c.id === selectedReport)?.label} — Live Dataset Preview
          </h3>
          <span className="text-xs text-text-secondary">Formatted for Export</span>
        </div>

        <div className="overflow-x-auto max-h-[500px]">
          {selectedReport === 'admissions' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-border text-text-secondary text-[10px] uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Student ID</th>
                  <th className="py-2.5 px-3">Full Name</th>
                  <th className="py-2.5 px-3">Course</th>
                  <th className="py-2.5 px-3">Admission Date</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-mono font-bold text-primary">{s.studentId}</td>
                    <td className="py-2.5 px-3 font-medium text-text-primary">{s.fullName}</td>
                    <td className="py-2.5 px-3 text-text-secondary">
                      {courses.find((c) => c.id === s.enrolledCourseId)?.title}
                    </td>
                    <td className="py-2.5 px-3 text-text-secondary">{formatDate(s.admissionDate)}</td>
                    <td className="py-2.5 px-3 capitalize">{s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'fees' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-border text-text-secondary text-[10px] uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Invoice #</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Total Invoiced</th>
                  <th className="py-2.5 px-3">Collected</th>
                  <th className="py-2.5 px-3">Balance</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {invoices.map((inv) => {
                  const s = students.find((st) => st.id === inv.studentId);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-primary">{inv.invoiceNumber}</td>
                      <td className="py-2.5 px-3 font-medium text-text-primary">{s?.fullName}</td>
                      <td className="py-2.5 px-3 font-bold text-text-primary">{formatCurrency(inv.totalAmount)}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-600">{formatCurrency(inv.paidAmount)}</td>
                      <td className="py-2.5 px-3 font-bold text-danger">{formatCurrency(inv.balanceAmount)}</td>
                      <td className="py-2.5 px-3 capitalize">{inv.status.replace('_', ' ')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {selectedReport === 'enquiries' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-border text-text-secondary text-[10px] uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Lead Name</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3">Program</th>
                  <th className="py-2.5 px-3">Source</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-bold text-text-primary">{enq.name}</td>
                    <td className="py-2.5 px-3 font-medium">{enq.phone}</td>
                    <td className="py-2.5 px-3 text-text-secondary">
                      {courses.find((c) => c.id === enq.courseId)?.title}
                    </td>
                    <td className="py-2.5 px-3 text-text-secondary">{enq.source}</td>
                    <td className="py-2.5 px-3 capitalize">{enq.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
};
