import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { RoleGuard } from '@/features/auth/RoleGuard';

// Pages
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { StudentsPage } from '@/pages/StudentsPage';
import { StudentDetailPage } from '@/pages/StudentDetailPage';
import { EnquiriesPage } from '@/pages/EnquiriesPage';
import { AdmissionsPage } from '@/pages/AdmissionsPage';
import { CoursesPage } from '@/pages/CoursesPage';
import { BatchesPage } from '@/pages/BatchesPage';
import { AttendancePage } from '@/pages/AttendancePage';
import { AssignmentsPage } from '@/pages/AssignmentsPage';
import { ExaminationsPage } from '@/pages/ExaminationsPage';
import { FinancePage } from '@/pages/FinancePage';
import { PlacementsPage } from '@/pages/PlacementsPage';
import { CertificatesPage } from '@/pages/CertificatesPage';
import { CommunicationsPage } from '@/pages/CommunicationsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { StaffPage } from '@/pages/StaffPage';
import { SettingsPage } from '@/pages/SettingsPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Protected Admin Routes */}
      <Route
        path="/"
        element={
          <RoleGuard>
            <AdminLayout />
          </RoleGuard>
        }
      >
        <Route index element={<DashboardPage />} />
        
        {/* Core Modules */}
        <Route path="students" element={<StudentsPage />} />
        <Route path="students/:id" element={<StudentDetailPage />} />
        <Route path="enquiries" element={<EnquiriesPage />} />
        <Route path="admissions" element={<AdmissionsPage />} />

        {/* Academics */}
        <Route path="academics" element={<Navigate to="/courses" replace />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="batches" element={<BatchesPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="examinations" element={<ExaminationsPage />} />

        {/* Operations */}
        <Route path="finance" element={<FinancePage />} />
        <Route path="placements" element={<PlacementsPage />} />
        <Route path="certificates" element={<CertificatesPage />} />
        <Route path="communications" element={<CommunicationsPage />} />

        {/* Administration */}
        <Route path="reports" element={<ReportsPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
