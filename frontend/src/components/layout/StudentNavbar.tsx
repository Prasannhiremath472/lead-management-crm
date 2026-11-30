import React from 'react';
import { useAuth } from '../../services/authContext';
import { useNavigate, Link } from 'react-router-dom';
import { Infinity as InfinityIcon, Bell, LogOut } from 'lucide-react';
import { getNotifications, getStudents } from '../../services/store';

export const StudentNavbar: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'ITH-2026-001' || s.studentId === 'STU-2026-001') || students[0];

  const notifications = getNotifications();
  const studentNotifs = notifications.filter(
    (n) => n.targetAudience === 'all' || (n.targetAudience === 'individual' && n.targetId === currentStudent?.id)
  );
  const unreadCount = studentNotifs.filter((n) => !n.isRead).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-white px-4 sm:px-6">
      {/* Left: Branding & Student Title */}
      <div className="flex items-center space-x-3">
        <Link to="/student/dashboard" className="flex items-center space-x-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
            <InfinityIcon className="h-5 w-5" />
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-text-primary block leading-none">
              Infinity Techno Hub
            </span>
            <span className="text-[10px] text-text-secondary leading-none">Student Portal & Learning Suite</span>
          </div>
        </Link>
      </div>

      {/* Right: Notifications & Student Profile */}
      <div className="flex items-center space-x-4">
        {/* Notifications */}
        <Link
          to="/student/notifications"
          className="relative p-2 rounded-lg text-text-secondary hover:bg-slate-100 hover:text-text-primary transition-colors"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary animate-pulse" />
          )}
        </Link>

        {/* Student Avatar & Info */}
        <div className="flex items-center space-x-3 pl-3 border-l border-border">
          <Link to="/student/profile" className="flex items-center space-x-2.5 group">
            <div className="h-8 w-8 rounded-full overflow-hidden border border-border bg-slate-100 group-hover:border-primary transition-colors">
              <img
                src={currentStudent?.avatarUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'}
                alt={currentStudent?.fullName || 'Student'}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-text-primary leading-none group-hover:text-primary transition-colors">
                {currentStudent?.fullName || 'Rohan Mehta'}
              </p>
              <p className="text-[10px] text-text-secondary leading-none mt-1">
                {currentStudent?.studentId || 'ITH-2026-001'}
              </p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-1.5 text-slate-400 hover:text-danger rounded-md hover:bg-rose-50 transition-colors ml-1"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
