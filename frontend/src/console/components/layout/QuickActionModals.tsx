import React, { useState } from 'react';
import { Modal } from '@/console/components/ui/Modal';
import { Button } from '@/console/components/ui/Button';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { useDataStore } from '@/console/hooks/useDataStore';

interface QuickActionModalsProps {
  type: 'student' | 'enquiry' | 'payment' | null;
  onClose: () => void;
}

export function QuickActionModals({ type, onClose }: QuickActionModalsProps) {
  const { courses, batches, invoices, addStudent, addEnquiry, recordPayment } = useDataStore();

  // Student State
  const [studentForm, setStudentForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    gender: 'Male' as const,
    enrolled_course_id: courses[0]?.id || '',
    enrolled_batch_id: batches[0]?.id || '',
    highest_education: 'Graduate B.E./B.Tech',
  });

  // Enquiry State
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    course_id: courses[0]?.id || '',
    source: 'Website',
    notes: '',
  });

  // Payment State
  const [paymentForm, setPaymentForm] = useState({
    invoice_id: invoices[0]?.id || '',
    amount: invoices[0]?.balance_amount || 15000,
    payment_method: 'upi' as const,
    transaction_reference: '',
    notes: '',
  });

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.full_name || !studentForm.phone) return;
    addStudent(studentForm);
    onClose();
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryForm.name || !enquiryForm.phone) return;
    addEnquiry(enquiryForm);
    onClose();
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentForm.invoice_id || !paymentForm.amount) return;
    recordPayment(paymentForm);
    onClose();
  };

  return (
    <>
      {/* 1. Quick Student Enrollment */}
      <Modal
        isOpen={type === 'student'}
        onClose={onClose}
        title="Quick Student Enrollment"
        description="Register a new student directly into an academic course and batch."
      >
        <form onSubmit={handleStudentSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g. Rahul Sharma"
            required
            value={studentForm.full_name}
            onChange={e => setStudentForm({ ...studentForm, full_name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Email Address"
              type="email"
              placeholder="rahul@example.com"
              value={studentForm.email}
              onChange={e => setStudentForm({ ...studentForm, email: e.target.value })}
            />
            <Input
              label="Mobile Phone"
              required
              placeholder="+91 98230 00000"
              value={studentForm.phone}
              onChange={e => setStudentForm({ ...studentForm, phone: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Course Selection"
              options={courses.map(c => ({ label: c.title, value: c.id }))}
              value={studentForm.enrolled_course_id}
              onChange={e => setStudentForm({ ...studentForm, enrolled_course_id: e.target.value })}
            />
            <Select
              label="Batch Allocation"
              options={batches.map(b => ({ label: b.name, value: b.id }))}
              value={studentForm.enrolled_batch_id}
              onChange={e => setStudentForm({ ...studentForm, enrolled_batch_id: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm Enrollment
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2. Quick Create Enquiry */}
      <Modal
        isOpen={type === 'enquiry'}
        onClose={onClose}
        title="Add Enquiry Lead"
        description="Log an enquiry lead from walk-in, phone, or digital campaign."
      >
        <form onSubmit={handleEnquirySubmit} className="space-y-4">
          <Input
            label="Prospect Name"
            placeholder="e.g. Meera Joshi"
            required
            value={enquiryForm.name}
            onChange={e => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Phone Number"
              required
              placeholder="+91 98230 11111"
              value={enquiryForm.phone}
              onChange={e => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              placeholder="meera@gmail.com"
              value={enquiryForm.email}
              onChange={e => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Interested Program"
              options={courses.map(c => ({ label: c.title, value: c.id }))}
              value={enquiryForm.course_id}
              onChange={e => setEnquiryForm({ ...enquiryForm, course_id: e.target.value })}
            />
            <Select
              label="Lead Source"
              options={[
                { label: 'Website Inquiry', value: 'Website' },
                { label: 'Campus Walk-in', value: 'Walk-in' },
                { label: 'Instagram Ads', value: 'Instagram Ads' },
                { label: 'Google Search', value: 'Google Search' },
                { label: 'Student Referral', value: 'Student Referral' },
              ]}
              value={enquiryForm.source}
              onChange={e => setEnquiryForm({ ...enquiryForm, source: e.target.value })}
            />
          </div>
          <Input
            label="Initial Discussion Notes"
            placeholder="Interested in upcoming weekend batch, demo class scheduled."
            value={enquiryForm.notes}
            onChange={e => setEnquiryForm({ ...enquiryForm, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Lead
            </Button>
          </div>
        </form>
      </Modal>

      {/* 3. Quick Record Payment */}
      <Modal
        isOpen={type === 'payment'}
        onClose={onClose}
        title="Record Fee Payment"
        description="Record an official fee receipt against an outstanding student invoice."
      >
        <form onSubmit={handlePaymentSubmit} className="space-y-4">
          <Select
            label="Select Pending Invoice"
            options={invoices
              .filter(inv => inv.balance_amount > 0)
              .map(inv => ({
                label: `${inv.invoice_number} - ${inv.student_name} (Due: ₹ ${inv.balance_amount})`,
                value: inv.id,
              }))}
            value={paymentForm.invoice_id}
            onChange={e => {
              const selectedInv = invoices.find(i => i.id === e.target.value);
              setPaymentForm({
                ...paymentForm,
                invoice_id: e.target.value,
                amount: selectedInv ? selectedInv.balance_amount : 10000,
              });
            }}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Payment Amount (₹)"
              type="number"
              required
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
            label="Transaction / Reference Code"
            placeholder="e.g. UPI/HDFC/20261128/99812"
            value={paymentForm.transaction_reference}
            onChange={e => setPaymentForm({ ...paymentForm, transaction_reference: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Generate Official Receipt
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
