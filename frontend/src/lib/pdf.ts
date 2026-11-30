import { jsPDF } from 'jspdf';
import { FeeInvoice, Payment, Student, Certificate, Course } from '../types';
import { formatCurrency, formatDate } from './utils';

export function generateInvoicePDF(invoice: FeeInvoice, student: Student, course?: Course) {
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
  });

  // Colors
  const primaryColor = [49, 95, 234]; // #315FEA
  const darkTextColor = [32, 41, 56]; // #202938
  const mutedTextColor = [123, 132, 149]; // #7B8495
  const lightBg = [247, 248, 250];

  // Header Background bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 20, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('INFINITY TECHNO HUB — OFFICIAL FEE INVOICE', 14, 13);

  // Invoice Number & Date
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFontSize(18);
  doc.text(`INVOICE #${invoice.invoiceNumber}`, 14, 35);

  doc.setFontSize(10);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.setFont('helvetica', 'normal');
  doc.text(`Issue Date: ${formatDate(invoice.createdAt)}`, 14, 42);
  doc.text(`Due Date: ${formatDate(invoice.dueDate)}`, 14, 47);
  doc.text(`Status: ${invoice.status.toUpperCase().replace('_', ' ')}`, 14, 52);

  // Institute Info Box (Right side)
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text('Infinity Techno Hub', 130, 35);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text('2nd Floor, Silver Arch Building, 3rd Lane', 130, 41);
  doc.text('Rajarampuri, Kolhapur, MH - 416008', 130, 46);
  doc.text('Email: support@infinitytechnohub.com', 130, 51);
  doc.text('Phone: +91 75177 32945 / 73784 62945', 130, 56);
  doc.text('Web: infinitytechnohub.com', 130, 61);

  // Divider
  doc.setDrawColor(232, 235, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 66, 196, 66);

  // Bill To (Student details)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text('BILL TO:', 14, 75);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(student.fullName, 14, 81);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text(`Student ID: ${student.studentId}`, 14, 86);
  doc.text(`Email: ${student.email}`, 14, 91);
  doc.text(`Contact: ${student.phone}`, 14, 96);
  if (student.address) {
    doc.text(`${student.address}, ${student.city || ''} ${student.pinCode || ''}`, 14, 101);
  }

  // Course Details Box
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.roundedRect(14, 110, 182, 38, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text('ENROLLED PROGRAM & CURRICULUM', 20, 118);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text(`Course: ${course?.title || invoice.title}`, 20, 125);
  doc.text(`Course Code: ${course?.code || 'N/A'}`, 20, 131);
  doc.text(`Duration: ${course?.durationWeeks ? `${course.durationWeeks} Weeks Intensive` : 'Standard Duration'}`, 20, 137);

  // Line Items Table Header
  const tableY = 160;
  doc.setFillColor(240, 244, 254);
  doc.rect(14, tableY, 182, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('DESCRIPTION', 18, tableY + 5.5);
  doc.text('SUBTOTAL', 120, tableY + 5.5);
  doc.text('TOTAL', 165, tableY + 5.5);

  // Table Row
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text(invoice.title, 18, tableY + 16);
  doc.text(formatCurrency(invoice.subtotalAmount), 120, tableY + 16);
  doc.text(formatCurrency(invoice.totalAmount), 165, tableY + 16);

  doc.line(14, tableY + 24, 196, tableY + 24);

  // Summary Table (Right Aligned)
  const summaryY = tableY + 34;
  doc.setFontSize(9);
  doc.text('Subtotal:', 125, summaryY);
  doc.text(formatCurrency(invoice.subtotalAmount), 165, summaryY);

  if (invoice.discountAmount > 0) {
    doc.text('Scholarship / Discount:', 125, summaryY + 6);
    doc.setTextColor(22, 163, 106); // green
    doc.text(`- ${formatCurrency(invoice.discountAmount)}`, 165, summaryY + 6);
    doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  }

  doc.setFont('helvetica', 'bold');
  doc.text('Total Invoiced Amount:', 125, summaryY + 13);
  doc.text(formatCurrency(invoice.totalAmount), 165, summaryY + 13);

  doc.setTextColor(22, 163, 106);
  doc.text('Amount Paid to Date:', 125, summaryY + 19);
  doc.text(formatCurrency(invoice.paidAmount), 165, summaryY + 19);

  doc.setTextColor(224, 82, 82); // red
  doc.text('Outstanding Balance:', 125, summaryY + 25);
  doc.text(formatCurrency(invoice.balanceAmount), 165, summaryY + 25);

  // Bank Payment Instructions Box
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.roundedRect(14, 230, 182, 35, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text('PAYMENT INSTRUCTIONS & BANK DETAILS', 20, 237);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text('Account Name: Infinity Technology Hub Pvt Ltd', 20, 243);
  doc.text('Bank: HDFC Bank Ltd | Account No: 50200075177329 | IFSC: HDFC0000164', 20, 248);
  doc.text('UPI ID: infinitytechnohub@okhdfcbank', 20, 253);
  doc.text('Note: Please email proof of transfer with invoice number to support@infinitytechnohub.com', 20, 258);

  // Footer
  doc.setFontSize(8);
  doc.text('This is a computer-generated tax invoice. No physical signature required.', 14, 282);

  doc.save(`${invoice.invoiceNumber}-${student.studentId}.pdf`);
}

export function generatePaymentReceiptPDF(payment: Payment, invoice: FeeInvoice, student: Student) {
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a5',
    orientation: 'landscape',
  });

  const primary = [49, 95, 234];
  const dark = [32, 41, 56];
  const muted = [123, 132, 149];

  // Border frame
  doc.setDrawColor(232, 235, 240);
  doc.rect(5, 5, 200, 138);

  // Header band
  doc.setFillColor(primary[0], primary[1], primary[2]);
  doc.rect(5, 5, 200, 16, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('INFINITY TECHNO HUB — OFFICIAL PAYMENT RECEIPT', 12, 16);

  // Receipt details
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.setFontSize(14);
  doc.text(`RECEIPT: ${payment.receiptNumber}`, 12, 32);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(muted[0], muted[1], muted[2]);
  doc.text(`Payment Date: ${formatDate(payment.paymentDate)}`, 12, 38);
  doc.text(`Invoice Ref: ${invoice.invoiceNumber}`, 12, 43);
  doc.text(`Payment Mode: ${payment.paymentMethod.toUpperCase()}`, 12, 48);
  if (payment.transactionReference) {
    doc.text(`Txn Ref: ${payment.transactionReference}`, 12, 53);
  }

  // Student details box
  doc.setFillColor(247, 248, 250);
  doc.rect(110, 26, 90, 32, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text('RECEIVED FROM:', 115, 33);
  doc.setFont('helvetica', 'normal');
  doc.text(student.fullName, 115, 39);
  doc.setTextColor(muted[0], muted[1], muted[2]);
  doc.text(`Student ID: ${student.studentId}`, 115, 44);
  doc.text(`Phone: ${student.phone}`, 115, 49);

  // Amount Highlight Box
  doc.setFillColor(232, 247, 240);
  doc.roundedRect(12, 62, 186, 26, 2, 2, 'F');
  doc.setDrawColor(22, 163, 106);
  doc.setLineWidth(0.4);
  doc.roundedRect(12, 62, 186, 26, 2, 2, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(22, 163, 106);
  doc.text('AMOUNT RECEIVED', 20, 72);

  doc.setFontSize(18);
  doc.text(formatCurrency(payment.amount), 20, 82);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text(`Invoice Total: ${formatCurrency(invoice.totalAmount)}`, 115, 72);
  doc.text(`Total Paid So Far: ${formatCurrency(invoice.paidAmount)}`, 115, 77);
  doc.text(`Remaining Balance: ${formatCurrency(invoice.balanceAmount)}`, 115, 82);

  // Notes
  doc.setFontSize(8.5);
  doc.setTextColor(muted[0], muted[1], muted[2]);
  doc.text(`Remarks: ${payment.notes || 'Tuition fee installment received in good order.'}`, 12, 98);

  // Stamp / Authorized Signature
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text('Authorized Signature & Stamp', 140, 118);
  doc.line(135, 113, 195, 113);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(muted[0], muted[1], muted[2]);
  doc.text(`Accounts Desk: ${payment.collectedBy || 'Infinity Finance'}`, 140, 124);

  doc.save(`${payment.receiptNumber}.pdf`);
}

export function generateCertificatePDF(certificate: Certificate, student: Student, course: Course) {
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'landscape',
  });

  const gold = [217, 119, 6];
  const primary = [49, 95, 234];
  const dark = [32, 41, 56];

  // Outer elegant borders
  doc.setDrawColor(gold[0], gold[1], gold[2]);
  doc.setLineWidth(2);
  doc.rect(8, 8, 281, 194);

  doc.setDrawColor(primary[0], primary[1], primary[2]);
  doc.setLineWidth(0.6);
  doc.rect(12, 12, 273, 186);

  // Academy Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(primary[0], primary[1], primary[2]);
  doc.text('INFINITY TECHNO HUB — ACADEMY OF ADVANCED SOFTWARE & DIGITAL SCIENCES', 148, 30, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 130, 145);
  doc.text('Accredited IT Training & Software Engineering Center | Kolhapur • Pune', 148, 37, { align: 'center' });

  // Certificate Title
  doc.setFont('times', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text('CERTIFICATE OF ACADEMIC EXCELLENCE', 148, 55, { align: 'center' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139);
  doc.text('This is proudly awarded to', 148, 68, { align: 'center' });

  // Student Name
  doc.setFont('times', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(primary[0], primary[1], primary[2]);
  doc.text(student.fullName.toUpperCase(), 148, 82, { align: 'center' });

  // Body text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text('for successfully completing the rigorous professional training curriculum in', 148, 96, { align: 'center' });

  // Course Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text(course.title, 148, 108, { align: 'center' });

  // Grade & Verification
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(70, 80, 95);
  doc.text(`Achieved with Honors and Grade: ${certificate.grade}`, 148, 120, { align: 'center' });
  doc.text(`Course Duration: ${course.durationWeeks} Weeks | Issued on: ${formatDate(certificate.issueDate)}`, 148, 126, { align: 'center' });

  // Golden Seal Badge
  doc.setFillColor(254, 243, 199);
  doc.circle(148, 150, 14, 'F');
  doc.setDrawColor(gold[0], gold[1], gold[2]);
  doc.setLineWidth(1);
  doc.circle(148, 150, 14, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.text('INFINITY', 148, 149, { align: 'center' });
  doc.text('VERIFIED', 148, 153, { align: 'center' });

  // Signatures
  doc.line(40, 172, 95, 172);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text('Prof. Sameer Joshi', 67.5, 178, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 130, 145);
  doc.text('Lead Technical Trainer', 67.5, 183, { align: 'center' });

  doc.line(200, 172, 255, 172);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text('Er. Sachin Patil', 227.5, 178, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 130, 145);
  doc.text('Managing Director', 227.5, 183, { align: 'center' });

  // Verification metadata footer
  doc.setFontSize(8);
  doc.setTextColor(140, 150, 165);
  doc.text(`Certificate ID: ${certificate.certificateNumber}  |  Verification Code: ${certificate.verificationCode}  |  Verify at: infinitytechnohub.com/verify`, 148, 192, { align: 'center' });

  doc.save(`${certificate.certificateNumber}-${student.studentId}.pdf`);
}
