import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  BookOpen,
  CalendarCheck,
  FileCheck,
  Award,
  CreditCard,
  Briefcase,
  Layers,
  GraduationCap,
  Bell,
  BarChart3,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/console/utils/cn';
import { useDataStore } from '@/console/hooks/useDataStore';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: SidebarProps) {
  const location = useLocation();
  const { enquiries, invoices, notifications } = useDataStore();

  const newEnquiriesCount = enquiries.filter(e => e.status === 'new' || e.status === 'interested').length;
  const pendingInvoicesCount = invoices.filter(i => i.status === 'pending' || i.status === 'overdue').length;
  const unreadNotifsCount = notifications.filter(n => !n.is_read).length;

  const navGroups = [
    {
      group: 'Core',
      items: [
        { label: 'Dashboard', path: '/console/console', icon: LayoutDashboard },
        { label: 'Enquiries', path: '/console/enquiries', icon: MessageSquare, badge: newEnquiriesCount },
        { label: 'Students', path: '/console/students', icon: Users },
        { label: 'Admissions', path: '/console/admissions', icon: UserPlus },
      ],
    },
    {
      group: 'Academics',
      items: [
        { label: 'Courses', path: '/console/courses', icon: BookOpen },
        { label: 'Batches', path: '/console/batches', icon: Layers },
        { label: 'Attendance', path: '/console/attendance', icon: CalendarCheck },
        { label: 'Assignments', path: '/console/assignments', icon: FileCheck },
        { label: 'Examinations', path: '/console/examinations', icon: GraduationCap },
      ],
    },
    {
      group: 'Operations',
      items: [
        { label: 'Fees & Payments', path: '/console/finance', icon: CreditCard, badge: pendingInvoicesCount },
        { label: 'Placements', path: '/console/placements', icon: Briefcase },
        { label: 'Certificates', path: '/console/certificates', icon: Award },
        { label: 'Communications', path: '/console/communications', icon: Bell, badge: unreadNotifsCount },
      ],
    },
    {
      group: 'Administration',
      items: [
        { label: 'Reports & Analytics', path: '/console/reports', icon: BarChart3 },
        { label: 'Staff & Roles', path: '/console/staff', icon: ShieldCheck },
        { label: 'Settings', path: '/console/settings', icon: Settings },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-card border-r border-border transition-all duration-300',
          collapsed ? 'w-20' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shrink-0 shadow-sm font-bold text-lg">
              E
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="font-bold text-base text-text-primary tracking-tight">EduFlow CRM</span>
                <span className="block text-[11px] text-text-secondary font-medium tracking-wide">
                  ADMIN PORTAL
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {!collapsed && (
                <div className="px-3 pb-1 text-[11px] font-semibold text-text-secondary/70 uppercase tracking-wider">
                  {group.group}
                </div>
              )}
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = location.pathname.replace(/\/$/, '') === item.path;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-btn text-sm font-medium transition-all group relative',
                      isActive
                        ? 'bg-primary-subtle text-primary font-semibold'
                        : 'text-text-secondary hover:text-text-primary hover:bg-slate-50'
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={cn('w-4 h-4 shrink-0 transition-colors', isActive ? 'text-primary' : 'text-text-secondary group-hover:text-text-primary')} />
                    {!collapsed && <span className="truncate flex-1">{item.label}</span>}
                    {!collapsed && item.badge !== undefined && item.badge > 0 && (
                      <span className={cn(
                        'text-[10px] font-bold px-1.5 py-0.2 rounded-full',
                        isActive ? 'bg-primary text-white' : 'bg-slate-200 text-slate-700'
                      )}>
                        {item.badge}
                      </span>
                    )}
                    {collapsed && item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer Info */}
        {!collapsed && (
          <div className="p-3 border-t border-border bg-background/50">
            <div className="flex items-center gap-2 p-2 rounded-lg bg-card border border-border/80">
              <Sparkles className="w-4 h-4 text-primary shrink-0" />
              <div className="truncate text-xs">
                <p className="font-medium text-text-primary truncate">PIIDM Central Campus</p>
                <p className="text-[10px] text-text-secondary">v2.4 Production Admin</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
