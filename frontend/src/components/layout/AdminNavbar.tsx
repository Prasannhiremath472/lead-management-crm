import React, { useState } from 'react';
import { useAuth } from '../../services/authContext';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Bell,
  Calendar,
  LogOut,
  User,
  Infinity as InfinityIcon,
  ExternalLink,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '../../lib/utils';
import { demoPasswordFor } from '../../services/demoUsers';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { QuickSearchModal } from '../common/QuickSearchModal';
import { getNotifications, markNotificationAsRead } from '../../services/store';

export const AdminNavbar: React.FC = () => {
  const { user, logout, loginAs } = useAuth();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  // Role switcher / student preview sign in with demo accounts, which only exist in demo builds
  // (production builds blank the demo passwords). Admin sessions cannot open /student/* directly.
  const demoEnabled = !!demoPasswordFor('student') && !!demoPasswordFor('admin');
  const openStudentView = async () => {
    const res = await loginAs('student');
    if (!res.success) {
      toast.error(res.error || 'Unable to open the student portal');
      return;
    }
    navigate('/student/dashboard');
  };

  const notifications = getNotifications();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-white px-4 sm:px-6">
        {/* Left: Branding & Search */}
        <div className="flex items-center space-x-4">
          <Link to="/admin/dashboard" className="flex items-center space-x-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
              <InfinityIcon className="h-5 w-5" />
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-bold tracking-tight text-text-primary block leading-none">
                Infinity Techno Hub
              </span>
              <span className="text-[10px] text-text-secondary leading-none">Admin Enterprise CRM</span>
            </div>
          </Link>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center space-x-2 text-xs text-text-secondary bg-slate-50 hover:bg-slate-100 border border-border rounded-lg px-3 py-1.5 transition-colors"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden md:inline">Quick search students, leads, courses...</span>
            <span className="md:hidden">Search...</span>
            <kbd className="hidden lg:inline-block bg-white px-1.5 py-0.5 rounded border border-border text-[10px] font-mono text-slate-500">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Date, Role Switcher, Notifications, Student Portal Link, User */}
        <div className="flex items-center space-x-3">
          <div className="hidden xl:flex items-center space-x-1.5 text-xs text-text-secondary bg-slate-50 px-2.5 py-1 rounded-md border border-border">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatDate(new Date().toISOString(), 'EEEE, dd MMM yyyy')}</span>
          </div>

          {demoEnabled && (
            <>
              {/* Quick Role Switcher */}
              <RoleSwitcher />

              {/* Switch to Student Portal View (signs in as the demo student) */}
              <button
                type="button"
                onClick={openStudentView}
                className="hidden sm:flex items-center space-x-1 text-xs font-medium text-primary bg-primary-subtle hover:bg-blue-100 px-2.5 py-1 rounded-md transition-colors"
                title="Preview Student Portal"
              >
                <span>Student View</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </>
          )}

          {/* Notification Menu */}
          <div className="relative">
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="relative p-2 rounded-lg text-text-secondary hover:bg-slate-100 hover:text-text-primary transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-danger animate-pulse" />
              )}
            </button>

            {notifDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-card border border-border bg-white shadow-elevated z-50 p-2">
                <div className="flex items-center justify-between px-3 py-2 border-b border-border">
                  <span className="text-xs font-semibold text-text-primary">Notifications</span>
                  <span className="text-[10px] text-text-secondary">{unreadCount} unread</span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-border/60">
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationAsRead(n.id)}
                      className={`p-2.5 text-xs cursor-pointer hover:bg-slate-50 ${!n.isRead ? 'bg-blue-50/40' : ''}`}
                    >
                      <div className="flex items-start justify-between">
                        <p className="font-semibold text-text-primary">{n.title}</p>
                        {!n.isRead && <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1" />}
                      </div>
                      <p className="text-text-secondary mt-0.5 line-clamp-2 text-[11px]">{n.message}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{formatDate(n.createdAt)}</span>
                    </div>
                  ))}
                </div>
                <Link
                  to="/admin/communications"
                  onClick={() => setNotifDropdownOpen(false)}
                  className="block text-center text-xs font-medium text-primary py-2 border-t border-border hover:bg-slate-50"
                >
                  View All Communications
                </Link>
              </div>
            )}
          </div>

          {/* User profile pill */}
          <div className="flex items-center space-x-2 pl-2 border-l border-border">
            <div className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center border border-border">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="h-full w-full object-cover" />
              ) : (
                <User className="h-4 w-4 text-slate-500" />
              )}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-text-primary leading-none">{user?.fullName}</p>
              <p className="text-[10px] text-text-secondary capitalize leading-none mt-1">
                {user?.role.replace('_', ' ')}
              </p>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-danger rounded-md hover:bg-rose-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Global Quick Search Modal */}
      <QuickSearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
};
