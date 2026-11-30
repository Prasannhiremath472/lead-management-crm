# Infinity Techno Hub — Student CRM & Management System

A production-grade, full-stack Student CRM and Student Learning Management System built for **[Infinity Techno Hub](https://infinitytechnohub.com/)** (Kolhapur, Maharashtra).

Inspired by modern SaaS interfaces (Linear, Stripe Dashboard) with a clean, minimal light design language.

---

## 🚀 Features Overview

### 1. Student Portal (`/student/*`)
- **Dashboard**: Live curriculum progression percentage (33%), key attendance metrics, upcoming assignments, and fee alerts.
- **My Profile**: Enrolled course details, student registration ID (`ITH-2026-001`), batch info, and bio.
- **My Documents**: KYC documents (Aadhaar, Degree Certificate, Admission Agreement) with approval status.
- **Payment Details**: Installment tracker, UPI payment details, downloadable Tax Invoices, and Official Receipts.
- **My Resume**: Placement resume viewer, headline builder, and technical skills list.
- **My Courses & Lessons**: Interactive video lecture player, slide downloads, and lesson completion check-offs.
- **Assignments**: Project submissions (GitHub repository/URL links) and faculty feedback.
- **Attendance**: Calendar view with monthly percentage compliance.
- **Examinations**: Scheduled exams, syllabus, and published scorecards.
- **Placements & Jobs**: Corporate job board with 1-click job application.
- **Certificates**: Verifiable graduation certificate with celebratory confetti and official PDF download.
- **Student Support**: Direct academic helpdesk for batch reschedule or counselor inquiries.

### 2. Admin CRM (`/admin/*`)
- **Executive Dashboard**: Real-time KPI cards and Recharts analytics (Admission Trends, Fee Collection, Course Distribution, Enquiry Conversion Funnel).
- **Enquiries / Lead CRM**: Comprehensive lead capture, follow-up scheduler, and 1-Click Convert to Admission.
- **Student 360° Profile**: Search and filter directory with 12 interconnected profile tabs.
- **Courses & Curriculum**: Syllabus structuring, duration, pricing, and video lecture modules.
- **Batches & Cohorts**: Batch scheduling, capacity management, and trainer assignments.
- **Attendance Management**: Batch date-picker, Present/Absent/Late/Leave marking, and duplicate session protection.
- **Assignments & Grading**: Assignment publisher and submission review with scoring and feedback.
- **Examinations & Results**: Examination scheduler and marks entry with pass/fail evaluation.
- **Fees & Billing**: Tuition fee invoice generation, payment recording, and jsPDF invoice/receipt generator.
- **Corporate Placements**: Job postings, applicant tracking, and technical interview scheduler.
- **Certificates**: Issuance with verifiable `ITH-CERT-xxx` codes and gold-embossed PDF generation.
- **Multi-Branch Settings**: Multi-tenant architecture (Kolhapur HQ & Pune Satellite) and demo data reset.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript 5.7, Vite 6
- **Styling**: Tailwind CSS 3.4 (Custom Semantic Palette: `#315FEA`, `#64748B`, `#F7F8FA`)
- **Icons**: Lucide React
- **Routing**: React Router v7
- **Analytics & Charts**: Recharts
- **PDF Generation**: jsPDF
- **Notifications**: Sonner
- **Effects**: canvas-confetti
- **Backend / Database**: shared Express + MySQL REST API in `../backend` (the original Supabase SQL is kept in `supabase/` for reference only)

---

## 📦 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` or `pnpm` or `yarn`

### 2. Installation
```bash
# Install dependencies
npm install
```

### 3. Running the Development Server
```bash
# Start Vite local development server
npm run dev
```
Open your browser and navigate to:
**`http://localhost:5173/`**

### 4. Building for Production
```bash
npm run build
```
The optimized production bundle will be created in the `dist/` directory.

---

## 🗄️ Backend API

All data is served by the shared REST API in `../backend` (Express + MySQL). Copy `.env.example` to `.env`, set
`VITE_API_BASE_URL`, start the backend (`npm run db:schema && npm run db:seed && npm run dev`) and sign in with the
demo accounts listed in the repository README. The app now contains three UIs: `/student/*` (customer portal),
`/admin/*` (institute CRM) and `/console/*` (EduFlow administration console).

---

## 🏢 Infinity Techno Hub Information
- **Website**: https://infinitytechnohub.com/
- **Campus**: 2nd Floor, Silver Arch Building, 3rd Lane, Rajarampuri, Kolhapur, Maharashtra 416008
- **Phone**: +91 75177 32945 / +91 73784 62945
- **Email**: support@infinitytechnohub.com
