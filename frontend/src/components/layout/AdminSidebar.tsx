import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  GraduationCap,
  BookOpen,
  CalendarDays,
  CheckSquare,
  FileCode,
  FileCheck2,
  CreditCard,
  Receipt,
  Briefcase,
  Award,
  Megaphone,
  BarChart3,
  ShieldCheck,
  Settings,
  History,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { getEnquiries, getInvoices } from '../../services/store';

interface NavSection {
  title: string;
  items: {
    label: string;
    to: string;
    icon: React.ReactNode;
    badge?: number | string;
  }[];
}

export const AdminSidebar: React.FC = () => {
  const enquiries = getEnquiries();
  const newLeadsCount = enquiries.filter((e) => e.status === 'new' || e.status === 'follow_up').length;

  const invoices = getInvoices();
  const pendingInvoicesCount = invoices.filter((i) => i.status === 'pending' || i.status === 'partially_paid').length;

  const sections: NavSection[] = [
    {
      title: 'OVERVIEW & CRM',
      items: [
        { label: 'Dashboard', to: '/admin/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
        {
          label: 'Enquiries / Leads',
          to: '/admin/enquiries',
          icon: <UserPlus className="h-4 w-4" />,
          badge: newLeadsCount > 0 ? newLeadsCount : undefined,
        },
        { label: 'Admissions', to: '/admin/admissions', icon: <GraduationCap className="h-4 w-4" /> },
        { label: 'Students Directory', to: '/admin/students', icon: <Users className="h-4 w-4" /> },
      ],
    },
    {
      title: 'ACADEMICS',
      items: [
        { label: 'Courses & Curriculum', to: '/admin/courses', icon: <BookOpen className="h-4 w-4" /> },
        { label: 'Batches & Schedule', to: '/admin/batches', icon: <CalendarDays className="h-4 w-4" /> },
        { label: 'Attendance', to: '/admin/attendance', icon: <CheckSquare className="h-4 w-4" /> },
        { label: 'Assignments', to: '/admin/assignments', icon: <FileCode className="h-4 w-4" /> },
        { label: 'Examinations', to: '/admin/examinations', icon: <FileCheck2 className="h-4 w-4" /> },
      ],
    },
    {
      title: 'FINANCE & BILLING',
      items: [
        {
          label: 'Fee Invoices',
          to: '/admin/fees',
          icon: <CreditCard className="h-4 w-4" />,
          badge: pendingInvoicesCount > 0 ? pendingInvoicesCount : undefined,
        },
        { label: 'Payments & Receipts', to: '/admin/payments', icon: <Receipt className="h-4 w-4" /> },
      ],
    },
    {
      title: 'CAREERS & ACHIEVEMENTS',
      items: [
        { label: 'Placements & Jobs', to: '/admin/placements', icon: <Briefcase className="h-4 w-4" /> },
        { label: 'Certificates', to: '/admin/certificates', icon: <Award className="h-4 w-4" /> },
      ],
    },
    {
      title: 'SYSTEM & LOGS',
      items: [
        { label: 'Communications', to: '/admin/communications', icon: <Megaphone className="h-4 w-4" /> },
        { label: 'Reports & Analytics', to: '/admin/reports', icon: <BarChart3 className="h-4 w-4" /> },
        { label: 'Staff & Roles', to: '/admin/staff', icon: <ShieldCheck className="h-4 w-4" /> },
        { label: 'Settings', to: '/admin/settings', icon: <Settings className="h-4 w-4" /> },
        { label: 'Activity Logs', to: '/admin/activity-logs', icon: <History className="h-4 w-4" /> },
      ],
    },
  ];

  return (
    <aside className="w-64 border-r border-border bg-white flex flex-col shrink-0 h-[calc(100vh-4rem)] sticky top-16 select-none overflow-y-auto">
      <div className="p-4 space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            <h3 className="px-2.5 text-[10px] font-bold text-text-secondary uppercase tracking-wider">
              {section.title}
            </h3>
            <div className="space-y-0.5 pt-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors',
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
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-primary text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer System Status */}
      <div className="mt-auto p-4 border-t border-border bg-slate-50/50">
        <div className="flex items-center justify-between text-[11px] text-text-secondary">
          <div className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-success"></span>
            <span>Local DB & Sync Active</span>
          </div>
          <span className="text-[10px] text-slate-400">v2.4 Pro</span>
        </div>
      </div>
    </aside>
  );
};
