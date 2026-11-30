import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from '@/console/layouts/AdminLayout';
import { RoleGuard } from '@/console/features/auth/RoleGuard';

// Pages
import { DashboardPage } from '@/console/pages/DashboardPage';
import { LoginPage } from '@/console/pages/LoginPage';
import { ForgotPasswordPage } from '@/console/pages/ForgotPasswordPage';
import { StudentsPage } from '@/console/pages/StudentsPage';
import { StudentDetailPage } from '@/console/pages/StudentDetailPage';
import { EnquiriesPage } from '@/console/pages/EnquiriesPage';
import { AdmissionsPage } from '@/console/pages/AdmissionsPage';
import { CoursesPage } from '@/console/pages/CoursesPage';
import { BatchesPage } from '@/console/pages/BatchesPage';
import { AttendancePage } from '@/console/pages/AttendancePage';
import { AssignmentsPage } from '@/console/pages/AssignmentsPage';
import { ExaminationsPage } from '@/console/pages/ExaminationsPage';
import { FinancePage } from '@/console/pages/FinancePage';
import { PlacementsPage } from '@/console/pages/PlacementsPage';
import { CertificatesPage } from '@/console/pages/CertificatesPage';
import { CommunicationsPage } from '@/console/pages/CommunicationsPage';
import { ReportsPage } from '@/console/pages/ReportsPage';
import { StaffPage } from '@/console/pages/StaffPage';
import { SettingsPage } from '@/console/pages/SettingsPage';

/** Routes of the administration console; mounted at /console/* by the main router. */
export function ConsoleRoutes() {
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
        <Route path="academics" element={<Navigate to="/console/courses" replace />} />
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
      <Route path="*" element={<Navigate to="/console/" replace />} />
    </Routes>
  );
}

export default ConsoleRoutes;
