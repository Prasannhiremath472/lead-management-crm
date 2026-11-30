import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  DollarSign,
  Download,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Search,
  Filter,
  FileText,
  Clock,
  Printer,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { FeeInvoice, Payment } from '@/console/types';
import { formatCurrency, formatDate } from '@/console/utils/formatters';
import { generateInvoicePDF } from '@/console/utils/pdfGenerator';

export function FinancePage() {
  const { invoices, payments, students, courses, addInvoice, recordPayment } = useDataStore();

  const [activeTab, setActiveTab] = useState<'invoices' | 'payments' | 'fee_structures'>('invoices');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal States
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null);

  // New Invoice Form
  const [invoiceForm, setInvoiceForm] = useState({
    student_id: students[0]?.id || '',
    course_id: courses[0]?.id || '',
    title: 'Semester Tuition Fee',
    subtotal_amount: 45000,
    discount_amount: 0,
    due_date: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
  });

  // Record Payment Form
  const [paymentForm, setPaymentForm] = useState({
    amount: 15000,
    payment_method: 'upi' as const,
    transaction_reference: '',
    notes: '',
  });

  // Calculations
  const totalInvoiced = invoices.reduce((acc, i) => acc + i.total_amount, 0);
  const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalOutstanding = invoices.reduce((acc, i) => acc + i.balance_amount, 0);
  const overdueCount = invoices.filter(i => i.status === 'overdue').length;

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceForm.student_id || !invoiceForm.subtotal_amount) return;
    addInvoice(invoiceForm);
    setIsInvoiceModalOpen(false);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice || !paymentForm.amount) return;
    recordPayment({
      invoice_id: selectedInvoice.id,
      amount: Number(paymentForm.amount),
      payment_method: paymentForm.payment_method,
      transaction_reference: paymentForm.transaction_reference,
      notes: paymentForm.notes,
    });
    setIsPayModalOpen(false);
    setSelectedInvoice(null);
  };

  const openPaymentModal = (inv: FeeInvoice) => {
    setSelectedInvoice(inv);
    setPaymentForm({
      amount: inv.balance_amount,
      payment_method: 'upi',
      transaction_reference: '',
      notes: '',
    });
    setIsPayModalOpen(true);
  };

  const filteredInvoices = invoices.filter(i => {
    const matchSearch =
      i.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.student_name && i.student_name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Finance, Fees & Payment Ledger</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Course fee schedules, installment invoices, payments reconciliation and tax invoice downloads.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setIsInvoiceModalOpen(true)}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Generate Fee Invoice
          </Button>
        </div>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Total Invoiced</p>
            <h3 className="text-2xl font-bold text-text-primary mt-1">{formatCurrency(totalInvoiced)}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50 text-primary">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Realized Collections</p>
            <h3 className="text-2xl font-bold text-emerald-700 mt-1">{formatCurrency(totalCollected)}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Outstanding Dues</p>
            <h3 className="text-2xl font-bold text-danger mt-1">{formatCurrency(totalOutstanding)}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-50 text-danger">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Overdue Invoices</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">{overdueCount}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-border pb-2 text-xs">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'invoices' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Student Invoices ({invoices.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'payments' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Payment Receipts Ledger ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab('fee_structures')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'fee_structures' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Course Fee Structures
        </button>
      </div>

      {/* Tab 1: Invoices */}
      {activeTab === 'invoices' && (
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="w-full sm:w-80">
              <Input
                placeholder="Search by invoice number or student..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <div className="w-full sm:w-48">
              <Select
                options={[
                  { label: 'All Statuses', value: 'all' },
                  { label: 'Pending', value: 'pending' },
                  { label: 'Partially Paid', value: 'partially_paid' },
                  { label: 'Paid in Full', value: 'paid' },
                  { label: 'Overdue', value: 'overdue' },
                ]}
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Invoice No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Course / Description</th>
                  <th className="py-3 px-4">Net Amount</th>
                  <th className="py-3 px-4">Paid</th>
                  <th className="py-3 px-4">Balance</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredInvoices.map(inv => {
                  const student = students.find(s => s.id === inv.student_id);
                  const invPayments = payments.filter(p => p.invoice_id === inv.id);

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-primary">{inv.invoice_number}</td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-text-primary">{inv.student_name}</p>
                        <p className="text-[10px] text-text-secondary font-mono">{inv.student_code}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-text-primary">{inv.title}</p>
                        <p className="text-[10px] text-text-secondary">{inv.course_title}</p>
                      </td>
                      <td className="py-3 px-4 font-bold">{formatCurrency(inv.total_amount)}</td>
                      <td className="py-3 px-4 text-success font-semibold">{formatCurrency(inv.paid_amount)}</td>
                      <td className="py-3 px-4 font-bold text-danger">{formatCurrency(inv.balance_amount)}</td>
                      <td className="py-3 px-4">{formatDate(inv.due_date)}</td>
                      <td className="py-3 px-4">
                        <Badge status={inv.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {inv.balance_amount > 0 && (
                            <Button variant="primary" size="sm" onClick={() => openPaymentModal(inv)}>
                              <CreditCard className="w-3 h-3 mr-1" /> Pay
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => generateInvoicePDF(inv, student, invPayments)}
                            title="Download PDF Invoice"
                          >
                            <Download className="w-3.5 h-3.5 text-text-secondary" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 2: Payments Ledger */}
      {activeTab === 'payments' && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Receipt No</th>
                  <th className="py-3 px-4">Payment Date</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Invoice Reference</th>
                  <th className="py-3 px-4">Amount Paid</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Transaction Reference</th>
                  <th className="py-3 px-4">Collected By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {payments.map(pm => (
                  <tr key={pm.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700">{pm.receipt_number}</td>
                    <td className="py-3 px-4">{formatDate(pm.payment_date)}</td>
                    <td className="py-3 px-4 font-semibold text-text-primary">{pm.student_name}</td>
                    <td className="py-3 px-4 font-mono text-primary">{pm.invoice_number || 'INV-2026-001'}</td>
                    <td className="py-3 px-4 font-bold text-emerald-800">{formatCurrency(pm.amount)}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded uppercase font-semibold text-[10px] bg-slate-100 text-slate-800">
                        {pm.payment_method}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[10px] text-text-secondary">
                      {pm.transaction_reference || 'Cash Received'}
                    </td>
                    <td className="py-3 px-4">{pm.collected_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Course Fee Structures */}
      {activeTab === 'fee_structures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {courses.map(course => (
            <Card key={course.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary">{course.code}</span>
                <span className="text-base font-bold text-text-primary">{formatCurrency(course.fee_amount)}</span>
              </div>
              <h3 className="font-bold text-text-primary">{course.title}</h3>
              <div className="space-y-1.5 pt-2 border-t border-border text-xs text-text-secondary">
                <div className="flex justify-between">
                  <span>Registration Fee:</span>
                  <span className="font-mono">₹ 5,000 (Adjustable)</span>
                </div>
                <div className="flex justify-between">
                  <span>Tuition & Lab Fee:</span>
                  <span className="font-mono">{formatCurrency(course.fee_amount - 5000)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Permitted Installments:</span>
                  <span className="font-semibold text-text-primary">Up to 3 Milestones</span>
                </div>
                <div className="flex justify-between">
                  <span>GST / Tax:</span>
                  <span>Included in Total</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Generate Invoice */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title="Generate Student Fee Invoice"
        description="Issue a new fee statement with installment due date."
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <Select
            label="Select Student"
            options={students.map(s => ({ label: `${s.full_name} (${s.student_id})`, value: s.id }))}
            value={invoiceForm.student_id}
            onChange={e => setInvoiceForm({ ...invoiceForm, student_id: e.target.value })}
          />
          <Input
            label="Invoice Title / Fee Head"
            required
            value={invoiceForm.title}
            onChange={e => setInvoiceForm({ ...invoiceForm, title: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Subtotal Amount (₹)"
              type="number"
              required
              value={invoiceForm.subtotal_amount}
              onChange={e => setInvoiceForm({ ...invoiceForm, subtotal_amount: Number(e.target.value) })}
            />
            <Input
              label="Scholarship / Discount (₹)"
              type="number"
              value={invoiceForm.discount_amount}
              onChange={e => setInvoiceForm({ ...invoiceForm, discount_amount: Number(e.target.value) })}
            />
          </div>
          <Input
            label="Payment Due Date"
            type="date"
            required
            value={invoiceForm.due_date}
            onChange={e => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsInvoiceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Generate & Post Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Record Payment */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title={`Record Payment: ${selectedInvoice?.invoice_number}`}
        description={`Collecting fees for ${selectedInvoice?.student_name} (Balance: ₹ ${selectedInvoice?.balance_amount})`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Collected Amount (₹)"
              type="number"
              required
              max={selectedInvoice?.balance_amount}
              value={paymentForm.amount}
              onChange={e => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
            />
            <Select
              label="Payment Channel"
              options={[
                { label: 'UPI / QR Code', value: 'upi' },
                { label: 'Bank Transfer (NEFT/RTGS)', value: 'bank_transfer' },
                { label: 'Credit / Debit Card', value: 'card' },
                { label: 'Cash Desk', value: 'cash' },
                { label: 'Other', value: 'other' },
              ]}
              value={paymentForm.payment_method}
              onChange={e => setPaymentForm({ ...paymentForm, payment_method: e.target.value as any })}
            />
          </div>
          <Input
            label="Transaction Reference / Cheque No"
            placeholder="e.g. UPI/HDFC/20261128/99812"
            value={paymentForm.transaction_reference}
            onChange={e => setPaymentForm({ ...paymentForm, transaction_reference: e.target.value })}
          />
          <Input
            label="Notes"
            placeholder="Official acknowledgement note..."
            value={paymentForm.notes}
            onChange={e => setPaymentForm({ ...paymentForm, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsPayModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Issue Official Receipt
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
