import React from 'react';
import { getInvoices, getPayments, getStudents, getCourses } from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../lib/utils';
import { generateInvoicePDF, generatePaymentReceiptPDF } from '../../lib/pdf';
import { toast } from 'sonner';
import { CreditCard, Download, ExternalLink, AlertCircle, ShieldCheck } from 'lucide-react';

export const StudentPaymentsPage: React.FC = () => {
  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];
  const courses = getCourses();
  const course = courses.find((c) => c.id === currentStudent?.enrolledCourseId);

  const invoices = getInvoices().filter((i) => i.studentId === currentStudent?.id);
  const payments = getPayments().filter((p) => p.studentId === currentStudent?.id);

  const totalFee = invoices.reduce((acc, i) => acc + i.totalAmount, 0);
  const totalPaid = invoices.reduce((acc, i) => acc + i.paidAmount, 0);
  const totalBalance = invoices.reduce((acc, i) => acc + i.balanceAmount, 0);

  const handleOnlinePaymentClick = () => {
    toast.info(
      'Online payment gateway integration placeholder. Offline payments can be settled at the accounts desk via UPI/NEFT.'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">Tuition Fees & Payment History</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Review billed tuition installments, download official payment receipts, and view payment schedules.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-slate-50">
          <span className="text-xs font-semibold text-text-secondary uppercase">Total Course Tuition</span>
          <p className="text-xl font-bold text-text-primary mt-1">{formatCurrency(totalFee)}</p>
          <p className="text-[11px] text-text-secondary mt-0.5">{course?.title}</p>
        </Card>

        <Card className="p-4 bg-emerald-50/60 border-emerald-200/50">
          <span className="text-xs font-semibold text-emerald-800 uppercase">Total Settled to Date</span>
          <p className="text-xl font-bold text-emerald-700 mt-1">{formatCurrency(totalPaid)}</p>
          <p className="text-[11px] text-emerald-600 mt-0.5">{payments.length} verified installments paid</p>
        </Card>

        <Card className="p-4 bg-amber-50/60 border-amber-200/50">
          <span className="text-xs font-semibold text-amber-800 uppercase">Outstanding Balance</span>
          <p className="text-xl font-bold text-amber-700 mt-1">{formatCurrency(totalBalance)}</p>
          <p className="text-[11px] text-amber-600 mt-0.5">
            {totalBalance > 0 ? 'Next installment due soon' : 'Zero outstanding balance'}
          </p>
        </Card>
      </div>

      {/* Online Gateway Ready Box */}
      {totalBalance > 0 && (
        <Card className="p-5 border-blue-200 bg-blue-50/40">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-xs text-primary flex items-center">
                <CreditCard className="h-4 w-4 mr-1.5" />
                Integration-Ready Online Payment Checkout
              </h3>
              <p className="text-xs text-text-secondary">
                Razorpay / Stripe Webhook integration placeholder. For immediate offline payments, transfer via UPI to{' '}
                <strong className="text-text-primary">infinitytechnohub@okhdfcbank</strong> and share the reference with Accounts.
              </p>
            </div>
            <Button size="sm" onClick={handleOnlinePaymentClick} className="shrink-0 text-xs">
              Proceed to Online Pay →
            </Button>
          </div>
        </Card>
      )}

      {/* Invoices List */}
      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
          Fee Invoices & Statements
        </h3>

        <div className="divide-y divide-border/60">
          {invoices.map((inv) => (
            <div key={inv.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center space-x-2">
                  <p className="font-bold text-text-primary">{inv.invoiceNumber}</p>
                  <StatusBadge status={inv.status} />
                </div>
                <p className="text-[11px] text-text-secondary mt-0.5">{inv.title}</p>
                <p className="text-[10px] text-slate-400">Due Date: {formatDate(inv.dueDate)}</p>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-text-secondary">
                    Total: <span className="font-bold text-text-primary">{formatCurrency(inv.totalAmount)}</span>
                  </p>
                  <p className="text-danger font-semibold text-[11px]">
                    Due: {formatCurrency(inv.balanceAmount)}
                  </p>
                </div>

                {currentStudent && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs text-primary"
                    onClick={() => generateInvoicePDF(inv, currentStudent, course)}
                  >
                    <Download className="h-3.5 w-3.5 mr-1" />
                    Download Invoice (PDF)
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Payment Receipts History */}
      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
          Official Payment Receipts
        </h3>

        <div className="divide-y divide-border/60">
          {payments.map((p) => {
            const inv = invoices.find((i) => i.id === p.invoiceId) || invoices[0];
            return (
              <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-text-primary">{p.receiptNumber}</p>
                  <p className="text-[11px] text-text-secondary">
                    Paid on {formatDate(p.paymentDate)} • Mode: {p.paymentMethod.toUpperCase()} • Ref: {p.transactionReference}
                  </p>
                  {p.notes && <p className="text-[10px] text-slate-400 mt-0.5">"{p.notes}"</p>}
                </div>

                <div className="flex items-center space-x-3">
                  <span className="font-bold text-emerald-700 text-sm">{formatCurrency(p.amount)}</span>
                  {currentStudent && inv && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs text-emerald-700 border-emerald-300"
                      onClick={() => generatePaymentReceiptPDF(p, inv, currentStudent)}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Receipt PDF
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
