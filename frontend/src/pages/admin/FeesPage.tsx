import React, { useState, useEffect } from 'react';
import {
  getInvoices,
  getStudents,
  getCourses,
  addInvoice,
  recordPayment,
  subscribeToStore,
} from '../../services/store';
import { FeeInvoice, Student } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../lib/utils';
import { generateInvoicePDF, generatePaymentReceiptPDF } from '../../lib/pdf';
import { toast } from 'sonner';
import {
  CreditCard,
  Plus,
  Download,
  Search,
  Filter,
  DollarSign,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

export const FeesPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [createInvoiceModalOpen, setCreateInvoiceModalOpen] = useState(false);
  const [recordPaymentModalOpen, setRecordPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null);

  // Invoice form
  const [invoiceForm, setInvoiceForm] = useState({
    studentId: '',
    courseId: '',
    title: 'Tuition Fee Installment',
    subtotalAmount: 45000,
    discountAmount: 0,
    taxAmount: 0,
    totalAmount: 45000,
    paidAmount: 0,
    status: 'pending' as const,
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
  });

  // Payment Form
  const [paymentForm, setPaymentForm] = useState({
    amount: 15000,
    paymentMethod: 'upi' as const,
    transactionReference: '',
    notes: '',
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const invoices = getInvoices();
  const students = getStudents();
  const courses = getCourses();

  const totalInvoiced = invoices.reduce((acc, i) => acc + i.totalAmount, 0);
  const totalCollected = invoices.reduce((acc, i) => acc + i.paidAmount, 0);
  const totalOutstanding = invoices.reduce((acc, i) => acc + i.balanceAmount, 0);

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceForm.studentId) {
      toast.error('Please select a student');
      return;
    }

    const total = Math.max(0, invoiceForm.subtotalAmount - invoiceForm.discountAmount);
    addInvoice({
      ...invoiceForm,
      totalAmount: total,
      paidAmount: 0,
      status: 'pending',
    });

    toast.success('Fee invoice created successfully');
    setCreateInvoiceModalOpen(false);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    const pay = recordPayment({
      invoiceId: selectedInvoice.id,
      studentId: selectedInvoice.studentId,
      amount: Number(paymentForm.amount),
      paymentMethod: paymentForm.paymentMethod,
      transactionReference: paymentForm.transactionReference,
      notes: paymentForm.notes,
    });

    toast.success(`Payment recorded! Generated Receipt #${pay.receiptNumber}`);
    setRecordPaymentModalOpen(false);
  };

  const filtered = invoices.filter((i) => {
    const s = students.find((st) => st.id === i.studentId);
    const q = search.toLowerCase();
    const matchSearch =
      i.invoiceNumber.toLowerCase().includes(q) ||
      (s && s.fullName.toLowerCase().includes(q)) ||
      (s && s.studentId.toLowerCase().includes(q));
    const matchStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Fee Invoice Management</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Issue billing invoices, structure payment installments, monitor outstanding fees and generate printable tax invoices.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            const firstStudent = students[0];
            const course = courses.find((c) => c.id === firstStudent?.enrolledCourseId);
            setInvoiceForm({
              studentId: firstStudent?.id || '',
              courseId: course?.id || '',
              title: course ? `${course.title} - Tuition Fee` : 'Tuition Fee Installment',
              subtotalAmount: course?.feeAmount || 50000,
              discountAmount: 0,
              taxAmount: 0,
              totalAmount: course?.feeAmount || 50000,
              paidAmount: 0,
              status: 'pending',
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              notes: 'Quarterly academic tuition fee invoice.',
            });
            setCreateInvoiceModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Generate New Invoice
        </Button>
      </div>

      {/* KPI Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-slate-50">
          <p className="text-xs font-semibold text-text-secondary uppercase">Total Invoiced Billing</p>
          <p className="text-xl font-bold text-text-primary mt-1">{formatCurrency(totalInvoiced)}</p>
          <p className="text-[11px] text-text-secondary mt-0.5">{invoices.length} total invoices issued</p>
        </Card>
        <Card className="p-4 bg-emerald-50/60 border-emerald-200/50">
          <p className="text-xs font-semibold text-emerald-800 uppercase">Total Settled & Collected</p>
          <p className="text-xl font-bold text-emerald-700 mt-1">{formatCurrency(totalCollected)}</p>
          <p className="text-[11px] text-emerald-600 mt-0.5">Cleared via UPI, NetBanking & Card</p>
        </Card>
        <Card className="p-4 bg-rose-50/60 border-rose-200/50">
          <p className="text-xs font-semibold text-rose-800 uppercase">Outstanding Balance Due</p>
          <p className="text-xl font-bold text-danger mt-1">{formatCurrency(totalOutstanding)}</p>
          <p className="text-[11px] text-rose-600 mt-0.5">Pending across partial & unpaid invoices</p>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by invoice #, student name, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none w-full sm:w-auto"
          >
            <option value="all">All Invoice Statuses</option>
            <option value="pending">Pending</option>
            <option value="partially_paid">Partially Paid</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </Card>

      {/* Invoices Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Program / Description</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Paid Amount</th>
                <th className="py-3 px-4">Balance Due</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.map((inv) => {
                const student = students.find((s) => s.id === inv.studentId);
                const course = courses.find((c) => c.id === inv.courseId);

                return (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{inv.invoiceNumber}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-text-primary">{student?.fullName || 'Student'}</p>
                      <p className="text-[10px] text-text-secondary">{student?.studentId}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-text-primary">{inv.title}</span>
                    </td>
                    <td className="py-3 px-4 font-bold text-text-primary">{formatCurrency(inv.totalAmount)}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-600">{formatCurrency(inv.paidAmount)}</td>
                    <td className="py-3 px-4 font-bold text-danger">{formatCurrency(inv.balanceAmount)}</td>
                    <td className="py-3 px-4 text-text-secondary">{formatDate(inv.dueDate)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      {inv.balanceAmount > 0 && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                          onClick={() => {
                            setSelectedInvoice(inv);
                            setPaymentForm({
                              amount: inv.balanceAmount,
                              paymentMethod: 'upi',
                              transactionReference: 'TXN-' + Date.now().toString().slice(-6),
                              notes: 'Fee installment',
                            });
                            setRecordPaymentModalOpen(true);
                          }}
                        >
                          Record Pay
                        </Button>
                      )}

                      {student && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-primary"
                          onClick={() => generateInvoicePDF(inv, student, course)}
                          title="Download PDF Invoice"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          PDF
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* CREATE INVOICE MODAL */}
      <Dialog open={createInvoiceModalOpen} onOpenChange={setCreateInvoiceModalOpen} title="Generate Fee Invoice" maxWidth="md">
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <Select
            label="Bill To Student"
            required
            value={invoiceForm.studentId}
            onChange={(e) => {
              const sId = e.target.value;
              const s = students.find((st) => st.id === sId);
              const crs = courses.find((c) => c.id === s?.enrolledCourseId);
              setInvoiceForm({
                ...invoiceForm,
                studentId: sId,
                courseId: crs?.id || '',
                subtotalAmount: crs?.feeAmount || 45000,
                totalAmount: crs?.feeAmount || 45000,
              });
            }}
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} ({s.studentId})
              </option>
            ))}
          </Select>

          <Input
            label="Invoice Title / Description"
            required
            value={invoiceForm.title}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Subtotal Amount (₹)"
              type="number"
              required
              value={invoiceForm.subtotalAmount}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, subtotalAmount: Number(e.target.value) })}
            />
            <Input
              label="Scholarship / Discount (₹)"
              type="number"
              value={invoiceForm.discountAmount}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, discountAmount: Number(e.target.value) })}
            />
          </div>

          <Input
            label="Due Date"
            type="date"
            required
            value={invoiceForm.dueDate}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
          />

          <Textarea
            label="Billing Notes"
            value={invoiceForm.notes}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, notes: e.target.value })}
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setCreateInvoiceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Issue Invoice</Button>
          </div>
        </form>
      </Dialog>

      {/* RECORD PAYMENT MODAL */}
      <Dialog open={recordPaymentModalOpen} onOpenChange={setRecordPaymentModalOpen} title="Record Payment Transaction" maxWidth="sm">
        <form onSubmit={handleRecordPayment} className="space-y-4">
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
            <option value="upi">UPI (GPay / PhonePe / Paytm)</option>
            <option value="bank_transfer">Bank Transfer (NEFT / IMPS)</option>
            <option value="card">Card (POS Counter)</option>
            <option value="cash">Cash</option>
          </Select>

          <Input
            label="Transaction Reference / Cheque No"
            value={paymentForm.transactionReference}
            onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
            placeholder="e.g. UPI/2026/0227/99182"
          />

          <Textarea
            label="Remarks"
            value={paymentForm.notes}
            onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setRecordPaymentModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="success">
              Save Payment
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
