import { jsPDF } from 'jspdf';
import { FeeInvoice, Payment, Certificate, Student, Course } from '@/console/types';
import { formatCurrency, formatDate } from './formatters';

export function generateInvoicePDF(invoice: FeeInvoice, student?: Student, paymentHistory: Payment[] = []) {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(49, 95, 234); // #315FEA
  doc.rect(0, 0, 210, 36, 'F');

  // Institute Brand
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('PIIDM INSTITUTE', 14, 18);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Institute of Digital Marketing & Emerging Technologies', 14, 25);
  doc.text('Pune Central Campus | Phone: +91 98230 45678 | Email: accounts@piidm.edu', 14, 30);

  // Invoice Title
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('FEE INVOICE', 196, 24, { align: 'right' });

  // Invoice Meta
  doc.setTextColor(32, 41, 56);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Invoice No:`, 14, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.invoice_number, 45, 48);

  doc.setFont('helvetica', 'bold');
  doc.text(`Date of Issue:`, 14, 55);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(invoice.created_at), 45, 55);

  doc.setFont('helvetica', 'bold');
  doc.text(`Due Date:`, 14, 62);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(invoice.due_date), 45, 62);

  // Student Details Box
  doc.setDrawColor(232, 235, 240);
  doc.setFillColor(247, 248, 250);
  doc.roundedRect(120, 42, 76, 32, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(49, 95, 234);
  doc.text('BILLED TO:', 125, 48);

  doc.setTextColor(32, 41, 56);
  doc.setFontSize(10);
  doc.text(student?.full_name || invoice.student_name || 'Enrolled Student', 125, 55);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Student ID: ${student?.student_id || invoice.student_code || 'STU-000'}`, 125, 61);
  doc.text(`Email: ${student?.email || 'N/A'}`, 125, 67);

  // Table Header
  doc.setFillColor(240, 244, 254);
  doc.rect(14, 82, 182, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(32, 41, 56);
  doc.text('DESCRIPTION / FEE HEAD', 18, 88);
  doc.text('DUE DATE', 115, 88);
  doc.text('AMOUNT', 190, 88, { align: 'right' });

  // Table Row
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(invoice.title, 18, 100);
  doc.setFontSize(9);
  doc.setTextColor(123, 132, 149);
  doc.text(`Course: ${invoice.course_title || 'Enrolled Curriculum'}`, 18, 106);
  doc.setTextColor(32, 41, 56);
  doc.text(formatDate(invoice.due_date), 115, 100);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(invoice.subtotal_amount), 190, 100, { align: 'right' });

  // Divider
  doc.setDrawColor(232, 235, 240);
  doc.line(14, 114, 196, 114);

  // Summary
  let y = 122;
  const renderRow = (label: string, val: string, isBold = false) => {
    if (isBold) doc.setFont('helvetica', 'bold');
    else doc.setFont('helvetica', 'normal');
    doc.text(label, 130, y);
    doc.text(val, 190, y, { align: 'right' });
    y += 7;
  };

  renderRow('Subtotal:', formatCurrency(invoice.subtotal_amount));
  if (invoice.discount_amount > 0) {
    renderRow('Scholarship / Discount:', `- ${formatCurrency(invoice.discount_amount)}`);
  }
  renderRow('Net Total:', formatCurrency(invoice.total_amount), true);
  renderRow('Paid Amount:', formatCurrency(invoice.paid_amount));
  
  doc.setFontSize(11);
  doc.setTextColor(invoice.balance_amount > 0 ? 224 : 22, invoice.balance_amount > 0 ? 82 : 163, invoice.balance_amount > 0 ? 82 : 106);
  renderRow('Balance Outstanding:', formatCurrency(invoice.balance_amount), true);

  // Recorded Payments Section
  if (paymentHistory.length > 0) {
    y += 8;
    doc.setTextColor(32, 41, 56);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Recorded Payment Transactions', 14, y);
    y += 6;

    doc.setFillColor(247, 248, 250);
    doc.rect(14, y, 182, 8, 'F');
    doc.setFontSize(8);
    doc.text('RECEIPT NO', 18, y + 5.5);
    doc.text('DATE', 65, y + 5.5);
    doc.text('METHOD', 105, y + 5.5);
    doc.text('REFERENCE', 140, y + 5.5);
    doc.text('AMOUNT', 190, y + 5.5, { align: 'right' });
    y += 12;

    doc.setFont('helvetica', 'normal');
    paymentHistory.forEach(pm => {
      doc.text(pm.receipt_number, 18, y);
      doc.text(formatDate(pm.payment_date), 65, y);
      doc.text(pm.payment_method.toUpperCase(), 105, y);
      doc.text(pm.transaction_reference || 'Cash/Direct', 140, y);
      doc.setFont('helvetica', 'bold');
      doc.text(formatCurrency(pm.amount), 190, y, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      y += 6.5;
    });
  }

  // Footer & Seal
  doc.setDrawColor(232, 235, 240);
  doc.line(14, 255, 196, 255);
  doc.setFontSize(8);
  doc.setTextColor(123, 132, 149);
  doc.text('This is a computer-generated tax invoice verified by PIIDM Accounts Department.', 14, 262);
  doc.text('Authorized Signatory: Amit Kulkarni, Head of Accounts & Finance', 196, 262, { align: 'right' });

  doc.save(`${invoice.invoice_number}.pdf`);
}

export function generateCertificatePDF(cert: Certificate, student?: Student, course?: Course) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // Certificate Outer Border
  doc.setDrawColor(49, 95, 234);
  doc.setLineWidth(2);
  doc.rect(10, 10, 277, 190);

  doc.setDrawColor(232, 235, 240);
  doc.setLineWidth(0.5);
  doc.rect(13, 13, 271, 184);

  // Watermark / Accent
  doc.setFillColor(240, 244, 254);
  doc.circle(260, 35, 25, 'F');
  doc.circle(35, 175, 25, 'F');

  // Title
  doc.setTextColor(49, 95, 234);
  doc.setFontSize(26);
  doc.setFont('helvetica', 'bold');
  doc.text('PIIDM INSTITUTE OF TECHNOLOGY', 148.5, 40, { align: 'center' });

  doc.setTextColor(123, 132, 149);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Accredited Center for Professional Digital & Software Engineering Excellence', 148.5, 48, { align: 'center' });

  doc.setTextColor(32, 41, 56);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('CERTIFICATE OF COMPLETION', 148.5, 66, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('This credential is proudly awarded to', 148.5, 78, { align: 'center' });

  // Recipient
  doc.setTextColor(49, 95, 234);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text(student?.full_name || cert.student_name || 'Student Name', 148.5, 96, { align: 'center' });

  // Line below name
  doc.setDrawColor(49, 95, 234);
  doc.setLineWidth(0.8);
  doc.line(60, 102, 237, 102);

  doc.setTextColor(32, 41, 56);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  const courseName = course?.title || cert.course_title || 'Professional Development Program';
  doc.text(`for having successfully completed the comprehensive professional program in`, 148.5, 114, { align: 'center' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(courseName, 148.5, 124, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`with Grade: ${cert.grade} | Verification Code: ${cert.verification_code}`, 148.5, 134, { align: 'center' });

  // Signatures
  doc.setDrawColor(123, 132, 149);
  doc.setLineWidth(0.5);
  doc.line(40, 168, 95, 168);
  doc.line(202, 168, 257, 168);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Dr. Rajesh Deshmukh', 67.5, 174, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Director & Academic Dean', 67.5, 179, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Prof. Sameer Joshi', 229.5, 174, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Head of Technical Examination', 229.5, 179, { align: 'center' });

  // Meta footer
  doc.setFontSize(8);
  doc.setTextColor(123, 132, 149);
  doc.text(`Certificate No: ${cert.certificate_number}  |  Issue Date: ${formatDate(cert.issue_date)}`, 148.5, 188, { align: 'center' });

  doc.save(`${cert.certificate_number}.pdf`);
}
