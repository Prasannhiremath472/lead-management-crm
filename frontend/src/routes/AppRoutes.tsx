import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../services/authContext';

// Layouts
import { AdminLayout } from '../layouts/AdminLayout';
import { StudentLayout } from '../layouts/StudentLayout';
import { AuthLayout } from '../layouts/AuthLayout';

// Auth Pages
import { LoginPage } from '../pages/auth/LoginPage';
import { ForgotPasswordPage, ResetPasswordPage } from '../pages/auth/ForgotPasswordPage';

// Admin Pages
import { DashboardPage } from '../pages/admin/DashboardPage';
import { EnquiriesPage } from '../pages/admin/EnquiriesPage';
import { StudentsPage } from '../pages/admin/StudentsPage';
import { StudentDetailPage } from '../pages/admin/StudentDetailPage';
import { AdmissionsPage } from '../pages/admin/AdmissionsPage';
import { CoursesPage } from '../pages/admin/CoursesPage';
import { BatchesPage } from '../pages/admin/BatchesPage';
import { AttendancePage } from '../pages/admin/AttendancePage';
import { AssignmentsPage } from '../pages/admin/AssignmentsPage';
import { ExaminationsPage } from '../pages/admin/ExaminationsPage';
import { FeesPage } from '../pages/admin/FeesPage';
import { PaymentsPage } from '../pages/admin/PaymentsPage';
import { PlacementsPage } from '../pages/admin/PlacementsPage';
import { CertificatesPage } from '../pages/admin/CertificatesPage';
import { CommunicationsPage } from '../pages/admin/CommunicationsPage';
import { ReportsPage } from '../pages/admin/ReportsPage';
import { StaffPage } from '../pages/admin/StaffPage';
import { SettingsPage } from '../pages/admin/SettingsPage';
import { ActivityLogsPage } from '../pages/admin/ActivityLogsPage';

// Student Pages
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { StudentProfilePage } from '../pages/student/StudentProfilePage';
import { StudentDocumentsPage } from '../pages/student/StudentDocumentsPage';
import { StudentPaymentsPage } from '../pages/student/StudentPaymentsPage';
import { StudentResumePage } from '../pages/student/StudentResumePage';
import { StudentCoursesPage } from '../pages/student/StudentCoursesPage';
import { StudentAssignmentsPage } from '../pages/student/StudentAssignmentsPage';
import { StudentAttendancePage } from '../pages/student/StudentAttendancePage';
import { StudentExaminationsPage } from '../pages/student/StudentExaminationsPage';
import { StudentPlacementsPage } from '../pages/student/StudentPlacementsPage';
import { StudentCertificatesPage } from '../pages/student/StudentCertificatesPage';
import { StudentNotificationsPage } from '../pages/student/StudentNotificationsPage';
import { StudentSupportPage } from '../pages/student/StudentSupportPage';

// Administration console (second admin UI). Loaded on demand; it has its own login, layout and data store.
const ConsoleRoutes = lazy(() => import('../console/routes'));

// Protected Route Guard
const ProtectedRoute: React.FC<{
  allowedRoles?: string[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-text-secondary" role="status">
        Loading your workspace…
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If student tries to visit admin routes, route to student portal
    if (user.role === 'student') {
      return <Navigate to="/student/dashboard" replace />;
    }
    // If admin tries to visit student routes, route to admin
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Root redirect - Dedicated Student Portal as primary experience */}
      <Route
        path="/"
        element={<Navigate to={user && user.role !== 'student' ? '/admin/dashboard' : '/student/dashboard'} replace />}
      />

      {/* Authentication Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* ADMIN CRM ROUTES */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute
            allowedRoles={[
              'super_admin',
              'admin',
              'counsellor',
              'accounts',
              'faculty',
              'placement_officer',
            ]}
          >
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="enquiries" element={<EnquiriesPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="students/:id" element={<StudentDetailPage />} />
        <Route path="admissions" element={<AdmissionsPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="batches" element={<BatchesPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="examinations" element={<ExaminationsPage />} />
        <Route path="fees" element={<FeesPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="placements" element={<PlacementsPage />} />
        <Route path="certificates" element={<CertificatesPage />} />
        <Route path="communications" element={<CommunicationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="activity-logs" element={<ActivityLogsPage />} />
      </Route>

      {/* STUDENT PORTAL ROUTES */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboardPage />} />
        <Route path="profile" element={<StudentProfilePage />} />
        <Route path="documents" element={<StudentDocumentsPage />} />
        <Route path="payments" element={<StudentPaymentsPage />} />
        <Route path="resume" element={<StudentResumePage />} />
        <Route path="courses" element={<StudentCoursesPage />} />
        <Route path="assignments" element={<StudentAssignmentsPage />} />
        <Route path="attendance" element={<StudentAttendancePage />} />
        <Route path="examinations" element={<StudentExaminationsPage />} />
        <Route path="placements" element={<StudentPlacementsPage />} />
        <Route path="certificates" element={<StudentCertificatesPage />} />
        <Route path="notifications" element={<StudentNotificationsPage />} />
        <Route path="support" element={<StudentSupportPage />} />
      </Route>

      {/* ADMINISTRATION CONSOLE (EduFlow) */}
      <Route
        path="/console/*"
        element={
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center text-sm text-text-secondary" role="status">
                Loading console…
              </div>
            }
          >
            <ConsoleRoutes />
          </Suspense>
        }
      />

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
