import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FolderOpen,
  CreditCard,
  FileText,
  BookOpen,
  FileCode,
  CalendarCheck2,
  GraduationCap,
  Briefcase,
  Award,
  Bell,
  HelpCircle,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { getAssignments, getInvoices, getNotifications } from '../../services/store';

export const StudentSidebar: React.FC = () => {
  const assignments = getAssignments();
  const invoices = getInvoices();
  const pendingFees = invoices.some((i) => (i.studentId === 'stu-1' || i.studentId === 'ITH-2026-001') && i.status !== 'paid');

  const navItems = [
    { label: 'Dashboard', to: '/student/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'My Profile', to: '/student/profile', icon: <User className="h-4 w-4" /> },
    { label: 'My Documents', to: '/student/documents', icon: <FolderOpen className="h-4 w-4" /> },
    {
      label: 'Payment Details',
      to: '/student/payments',
      icon: <CreditCard className="h-4 w-4" />,
      badge: pendingFees ? 'Due' : undefined,
    },
    { label: 'My Resume', to: '/student/resume', icon: <FileText className="h-4 w-4" /> },
    { label: 'My Courses & Lessons', to: '/student/courses', icon: <BookOpen className="h-4 w-4" /> },
    { label: 'Assignments', to: '/student/assignments', icon: <FileCode className="h-4 w-4" /> },
    { label: 'Attendance', to: '/student/attendance', icon: <CalendarCheck2 className="h-4 w-4" /> },
    { label: 'Examinations', to: '/student/examinations', icon: <GraduationCap className="h-4 w-4" /> },
    { label: 'Placements & Jobs', to: '/student/placements', icon: <Briefcase className="h-4 w-4" /> },
    { label: 'Certificates', to: '/student/certificates', icon: <Award className="h-4 w-4" /> },
    { label: 'Notifications', to: '/student/notifications', icon: <Bell className="h-4 w-4" /> },
    { label: 'Student Support', to: '/student/support', icon: <HelpCircle className="h-4 w-4" /> },
  ];

  return (
    <aside className="w-64 border-r border-border bg-white flex flex-col shrink-0 h-[calc(100vh-4rem)] sticky top-16 select-none overflow-y-auto">
      <div className="p-4 space-y-1">
        <p className="px-2.5 text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-2">
          STUDENT NAVIGATION
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                isActive
                  ? 'bg-primary-subtle text-primary font-semibold'
                  : 'text-text-secondary hover:text-text-primary hover:bg-slate-50'
              )
            }
          >
            <div className="flex items-center space-x-2.5">
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </div>
            {item.badge && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>

      <div className="mt-auto p-4 border-t border-border bg-slate-50/50">
        <div className="rounded-lg bg-primary-subtle/60 p-3 border border-blue-100 text-xs">
          <p className="font-semibold text-primary">Academic Helpdesk</p>
          <p className="text-[11px] text-text-secondary mt-0.5">Need help with batch timing or fee installments?</p>
          <NavLink
            to="/student/support"
            className="text-[11px] font-semibold text-primary hover:underline mt-1.5 inline-block"
          >
            Contact Counsellor →
          </NavLink>
        </div>
      </div>
    </aside>
  );
};
