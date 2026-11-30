import React, { useState, useEffect } from 'react';
import {
  getPayments,
  getInvoices,
  getStudents,
  subscribeToStore,
} from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { formatDate, formatCurrency } from '../../lib/utils';
import { generatePaymentReceiptPDF } from '../../lib/pdf';
import { Download, Search, Receipt } from 'lucide-react';

export const PaymentsPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const payments = getPayments();
  const invoices = getInvoices();
  const students = getStudents();

  const filtered = payments.filter((p) => {
    const s = students.find((st) => st.id === p.studentId);
    const q = search.toLowerCase();
    const matchSearch =
      p.receiptNumber.toLowerCase().includes(q) ||
      (p.transactionReference && p.transactionReference.toLowerCase().includes(q)) ||
      (s && s.fullName.toLowerCase().includes(q));
    const matchMethod = methodFilter === 'all' || p.paymentMethod === methodFilter;
    return matchSearch && matchMethod;
  });

  const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Payment & Receipt Ledger</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Verified financial receipts, payment audit history, transaction references and accounts settlements.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-text-secondary">Total Settled Collections:</span>
          <p className="text-lg font-bold text-emerald-600">{formatCurrency(totalCollected)}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by receipt number, student name or transaction ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
            />
          </div>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none w-full sm:w-auto"
          >
            <option value="all">All Payment Methods</option>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank Transfer (NEFT/IMPS)</option>
            <option value="card">Card</option>
            <option value="cash">Cash</option>
          </select>
        </div>
      </Card>

      {/* Payments Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Receipt #</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Amount Paid</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Transaction Reference</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Collected By</th>
                <th className="py-3 px-4 text-right">Receipt PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.map((pay) => {
                const s = students.find((st) => st.id === pay.studentId);
                const inv = invoices.find((i) => i.id === pay.invoiceId);

                return (
                  <tr key={pay.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{pay.receiptNumber}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-text-primary">{s?.fullName || 'Student'}</p>
                      <p className="text-[10px] text-text-secondary">{s?.studentId}</p>
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-600 text-sm">
                      {formatCurrency(pay.amount)}
                    </td>
                    <td className="py-3 px-4 uppercase font-semibold text-text-secondary">
                      {pay.paymentMethod}
                    </td>
                    <td className="py-3 px-4 font-mono text-text-secondary text-[11px]">
                      {pay.transactionReference || '—'}
                    </td>
                    <td className="py-3 px-4 text-text-secondary">{formatDate(pay.paymentDate)}</td>
                    <td className="py-3 px-4 text-text-secondary text-[11px]">{pay.collectedBy || 'Accounts'}</td>
                    <td className="py-3 px-4 text-right">
                      {s && inv && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                          onClick={() => generatePaymentReceiptPDF(pay, inv, s)}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Receipt PDF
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
    </div>
  );
};
