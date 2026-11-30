import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Plus,
  Menu,
  ChevronDown,
  User,
  LogOut,
  Shield,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { useDataStore } from '@/console/hooks/useDataStore';
import { UserRole } from '@/console/types';
import { formatDateTime } from '@/console/utils/formatters';

interface HeaderProps {
  collapsed: boolean;
  setMobileOpen: (val: boolean) => void;
  onOpenQuickModal: (type: 'student' | 'enquiry' | 'payment') => void;
}

export function Header({ collapsed, setMobileOpen, onOpenQuickModal }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, switchRole, logout, notifications, markNotificationAsRead, students, enquiries, courses } = useDataStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) {
        setQuickActionsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute Breadcrumb
  const pathParts = location.pathname.split('/').filter(Boolean).slice(1); // drop the /console prefix
  const breadcrumb = pathParts.length === 0 ? 'Dashboard' : pathParts[0].charAt(0).toUpperCase() + pathParts[0].slice(1);

  // Search Results
  const filteredStudents = searchQuery.trim()
    ? students.filter(s => s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || s.student_id.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3)
    : [];
  const filteredEnquiries = searchQuery.trim()
    ? enquiries.filter(e => e.name.toLowerCase().includes(searchQuery.toLowerCase()) || e.phone.includes(searchQuery)).slice(0, 3)
    : [];
  const filteredCourses = searchQuery.trim()
    ? courses.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.code.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3)
    : [];

  const hasSearchResults = filteredStudents.length > 0 || filteredEnquiries.length > 0 || filteredCourses.length > 0;

  const roles: { role: UserRole; label: string }[] = [
    { role: 'super_admin', label: 'Super Admin (Director)' },
    { role: 'admin', label: 'Administrator' },
    { role: 'counsellor', label: 'Admissions Counsellor' },
    { role: 'accounts', label: 'Accounts Head' },
    { role: 'faculty', label: 'Faculty / Trainer' },
    { role: 'placement_officer', label: 'Placement Officer' },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 bg-card border-b border-border flex items-center justify-between px-4 sm:px-6 shadow-subtle">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="flex items-center gap-2 text-sm">
          <span className="text-text-secondary">Admin</span>
          <span className="text-border-strong font-light">/</span>
          <span className="font-semibold text-text-primary capitalize">{breadcrumb}</span>
        </nav>
      </div>

      {/* Center: Global Search */}
      <div ref={searchRef} className="hidden md:block relative w-72 lg:w-96">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none" />
          <input
            type="text"
            placeholder="Search students, leads, courses..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-background border border-border rounded-full text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>

        {/* Search Results Dropdown */}
        {searchFocused && searchQuery.trim() && (
          <div className="absolute left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-dropdown p-2 text-xs z-50 animate-in fade-in">
            {hasSearchResults ? (
              <div className="space-y-3">
                {filteredStudents.length > 0 && (
                  <div>
                    <p className="font-bold text-[10px] text-text-secondary uppercase px-2 py-1">Students</p>
                    {filteredStudents.map(st => (
                      <div
                        key={st.id}
                        onClick={() => {
                          navigate(`/console/students/${st.id}`);
                          setSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        <span className="font-medium text-text-primary">{st.full_name}</span>
                        <span className="text-[10px] text-text-secondary font-mono">{st.student_id}</span>
                      </div>
                    ))}
                  </div>
                )}
                {filteredEnquiries.length > 0 && (
                  <div>
                    <p className="font-bold text-[10px] text-text-secondary uppercase px-2 py-1">Enquiries</p>
                    {filteredEnquiries.map(enq => (
                      <div
                        key={enq.id}
                        onClick={() => {
                          navigate('/console/enquiries');
                          setSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        <span className="font-medium text-text-primary">{enq.name}</span>
                        <span className="text-[10px] text-text-secondary">{enq.course_title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-center py-3 text-text-secondary">No matching records found.</p>
            )}
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Actions Dropdown */}
        <div ref={quickRef} className="relative">
          <Button
            size="sm"
            variant="primary"
            onClick={() => setQuickActionsOpen(!quickActionsOpen)}
            className="hidden sm:inline-flex text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Quick Action
            <ChevronDown className="w-3 h-3 ml-1 opacity-70" />
          </Button>

          {quickActionsOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-xl shadow-dropdown py-1.5 z-50 animate-in fade-in">
              <button
                onClick={() => {
                  setQuickActionsOpen(false);
                  onOpenQuickModal('student');
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-text-primary hover:bg-slate-50 flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5 text-primary" />
                Enroll New Student
              </button>
              <button
                onClick={() => {
                  setQuickActionsOpen(false);
                  onOpenQuickModal('enquiry');
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-text-primary hover:bg-slate-50 flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                Create Enquiry Lead
              </button>
              <button
                onClick={() => {
                  setQuickActionsOpen(false);
                  onOpenQuickModal('payment');
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-text-primary hover:bg-slate-50 flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Record Fee Payment
              </button>
            </div>
          )}
        </div>

        {/* Notifications Button & Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {notifications.some(n => !n.is_read) && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger animate-pulse" />
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-dropdown z-50 overflow-hidden animate-in fade-in">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-background/50">
                <span className="font-semibold text-xs text-text-primary">Administrative Alerts</span>
                <span className="text-[10px] text-text-secondary font-medium">
                  {notifications.filter(n => !n.is_read).length} Unread
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-border/60">
                {notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationAsRead(n.id)}
                    className={`p-3 text-xs cursor-pointer hover:bg-slate-50 transition-colors ${!n.is_read ? 'bg-primary-50/40' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-text-primary">{n.title}</p>
                      {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1" />}
                    </div>
                    <p className="text-text-secondary text-[11px] mt-1 line-clamp-2">{n.message}</p>
                    <span className="text-[10px] text-text-secondary/70 mt-1.5 block">
                      {formatDateTime(n.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <img
              src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt="Admin"
              className="w-8 h-8 rounded-lg object-cover border border-border"
            />
            <div className="hidden xl:block text-left">
              <p className="text-xs font-semibold text-text-primary leading-tight">
                {currentUser?.full_name || 'Administrator'}
              </p>
              <p className="text-[10px] text-primary font-medium capitalize">
                {currentUser?.role?.replace('_', ' ')}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-text-secondary" />
          </button>

          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-dropdown py-2 z-50 animate-in fade-in">
              <div className="px-4 py-2 border-b border-border/80">
                <p className="font-semibold text-xs text-text-primary">{currentUser?.full_name}</p>
                <p className="text-[11px] text-text-secondary">{currentUser?.email}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  Authenticated Session
                </div>
              </div>

              {/* Role Simulation Switcher */}
              <div className="px-4 py-2 border-b border-border/80">
                <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-primary" /> Switch Admin Role
                </p>
                <div className="space-y-1">
                  {roles.map(r => (
                    <button
                      key={r.role}
                      onClick={() => {
                        switchRole(r.role);
                        setProfileDropdownOpen(false);
                      }}
                      className={`w-full text-left px-2 py-1 rounded text-xs transition-colors flex items-center justify-between ${
                        currentUser?.role === r.role ? 'bg-primary-50 text-primary font-bold' : 'text-text-primary hover:bg-slate-50'
                      }`}
                    >
                      <span>{r.label}</span>
                      {currentUser?.role === r.role && <span className="text-[10px]">✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-1">
                <button
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    logout();
                    navigate('/console/login');
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-semibold text-danger hover:bg-rose-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
