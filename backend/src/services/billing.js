// Fee invoices and payments. All money maths happens here (server-side) inside transactions.
const Joi = require('joi');
const { withTransaction } = require('../db/pool');
const { validate } = require('../middleware/validate');
const { notFound, unprocessable } = require('../utils/AppError');
const { newId, today, addDays } = require('../utils/helpers');
const { nextNumber } = require('../utils/numbering');
const { logActivity } = require('./activity');

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const ID = Joi.string().pattern(/^[A-Za-z0-9_-]{1,40}$/);
const METHODS = ['cash', 'upi', 'bank_transfer', 'card', 'other'];

const statusFor = (total, paid) => {
  if (paid >= total && total > 0) return 'paid';
  if (paid > 0) return 'partially_paid';
  return 'pending';
};

const invoiceSchema = Joi.object({
  id: ID.optional(),
  studentId: ID.required(),
  courseId: ID.allow(null, '').optional(),
  title: Joi.string().trim().max(255).required(),
  subtotalAmount: Joi.number().min(0).max(1e9).required(),
  discountAmount: Joi.number().min(0).max(1e9).default(0),
  taxAmount: Joi.number().min(0).max(1e9).default(0),
  dueDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}/).required(),
  notes: Joi.string().max(2000).allow('', null).optional(),
});

const paymentSchema = Joi.object({
  id: ID.optional(),
  invoiceId: ID.required(),
  amount: Joi.number().greater(0).max(1e9).required(),
  paymentMethod: Joi.string().valid(...METHODS).default('cash'),
  transactionReference: Joi.string().max(100).allow('', null).optional(),
  paymentDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}/).optional(),
  notes: Joi.string().max(500).allow('', null).optional(),
});

// Creates an invoice for a student of the caller's organization (must run in a transaction).
async function insertInvoice(conn, user, input) {
  const [students] = await conn.query('SELECT id FROM students WHERE id = ? AND organization_id = ?', [
    input.studentId,
    user.organizationId,
  ]);
  if (!students[0]) throw unprocessable('Student not found', 'INVALID_REFERENCE', [{ field: 'studentId', message: 'not found' }]);
  if (input.courseId) {
    const [c] = await conn.query('SELECT id FROM courses WHERE id = ? AND organization_id = ?', [
      input.courseId,
      user.organizationId,
    ]);
    if (!c[0]) throw unprocessable('Course not found', 'INVALID_REFERENCE', [{ field: 'courseId', message: 'not found' }]);
  }
  const subtotal = round2(input.subtotalAmount);
  const discount = round2(input.discountAmount || 0);
  const tax = round2(input.taxAmount || 0);
  const total = round2(Math.max(0, subtotal - discount + tax));
  const id = input.id || newId();
  const invoiceNumber = await nextNumber(conn, user.organizationId, 'invoice');
  await conn.query(
    `INSERT INTO fee_invoices
       (id, organization_id, invoice_number, student_id, course_id, title, subtotal_amount, discount_amount,
        tax_amount, total_amount, paid_amount, balance_amount, status, due_date, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'pending', ?, ?)`,
    [
      id,
      user.organizationId,
      invoiceNumber,
      input.studentId,
      input.courseId || null,
      input.title,
      subtotal,
      discount,
      tax,
      total,
      total,
      String(input.dueDate).slice(0, 10),
      input.notes || null,
    ]
  );
  await logActivity(conn, user, 'Fee Invoice Generated', 'fee_invoice', id, { invoiceNumber, total });
  return { id, invoiceNumber, total };
}

// Default tuition invoice used when a student is enrolled (direct add or enquiry conversion).
const insertTuitionInvoice = (conn, user, studentId, course, dueInDays = 30) =>
  insertInvoice(conn, user, {
    studentId,
    courseId: course.id,
    title: `${course.title} - Tuition Fee`,
    subtotalAmount: Number(course.fee_amount),
    discountAmount: 0,
    taxAmount: 0,
    dueDate: addDays(dueInDays),
  });

// Applies a payment to an invoice. Locks the invoice row so concurrent payments cannot overpay.
async function insertPayment(conn, user, input, { allowZeroBalanceCheck = false } = {}) {
  const [rows] = await conn.query(
    'SELECT id, student_id, total_amount, paid_amount FROM fee_invoices WHERE id = ? AND organization_id = ? FOR UPDATE',
    [input.invoiceId, user.organizationId]
  );
  const invoice = rows[0];
  if (!invoice) throw notFound('Invoice not found', 'INVOICE_NOT_FOUND');

  const amount = round2(input.amount);
  const balance = round2(invoice.total_amount - invoice.paid_amount);
  if (!allowZeroBalanceCheck && amount > balance + 0.001) {
    throw unprocessable(`Amount exceeds the outstanding balance (${balance})`, 'OVERPAYMENT', [
      { field: 'amount', message: `must not exceed ${balance}` },
    ]);
  }
  const newPaid = round2(invoice.paid_amount + amount);
  const newBalance = round2(Math.max(0, invoice.total_amount - newPaid));
  const id = input.id || newId();
  const receiptNumber = await nextNumber(conn, user.organizationId, 'receipt');

  await conn.query(
    `INSERT INTO payments
       (id, organization_id, receipt_number, invoice_id, student_id, amount, payment_method,
        transaction_reference, payment_date, collected_by, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      user.organizationId,
      receiptNumber,
      invoice.id,
      invoice.student_id,
      amount,
      input.paymentMethod || 'cash',
      input.transactionReference || null,
      input.paymentDate ? String(input.paymentDate).slice(0, 10) : today(),
      input.collectedBy || user.fullName,
      input.notes || null,
    ]
  );
  await conn.query('UPDATE fee_invoices SET paid_amount = ?, balance_amount = ?, status = ? WHERE id = ?', [
    newPaid,
    newBalance,
    statusFor(invoice.total_amount, newPaid),
    invoice.id,
  ]);
  await logActivity(conn, user, 'Payment Recorded', 'payment', id, {
    receiptNumber,
    amount,
    method: input.paymentMethod || 'cash',
  });
  return { id, receiptNumber };
}

async function createInvoice(user, body) {
  const input = validate(invoiceSchema, body);
  return withTransaction((conn) => insertInvoice(conn, user, input));
}

async function recordPayment(user, body) {
  const input = validate(paymentSchema, body);
  return withTransaction((conn) => insertPayment(conn, user, input));
}

module.exports = { createInvoice, recordPayment, insertInvoice, insertTuitionInvoice, insertPayment, statusFor, round2 };
