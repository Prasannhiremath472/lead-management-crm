import React from 'react';
import { useAuth } from '../../services/authContext';
import { useNavigate } from 'react-router-dom';
import { UserCheck, ArrowRightLeft } from 'lucide-react';
import { toast } from 'sonner';

export const RoleSwitcher: React.FC = () => {
  const { user, loginAs } = useAuth();
  const navigate = useNavigate();

  const handleRoleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as any;
    const res = await loginAs(val);
    if (!res.success) {
      toast.error(res.error || 'Unable to switch role');
      return;
    }
    if (val === 'student') {
      navigate('/student/dashboard');
    } else {
      navigate('/admin/dashboard');
    }
  };

  const getCurrentKey = () => {
    if (!user) return 'admin';
    if (user.role === 'student') return 'student';
    if (user.role === 'counsellor') return 'counsellor';
    if (user.role === 'accounts') return 'accounts';
    if (user.role === 'faculty') return 'faculty';
    if (user.role === 'placement_officer') return 'placement';
    return 'admin';
  };

  return (
    <div className="flex items-center space-x-1.5 bg-slate-100/80 px-2 py-1 rounded-md text-xs border border-border">
      <ArrowRightLeft className="h-3.5 w-3.5 text-text-secondary" />
      <span className="text-text-secondary font-medium hidden sm:inline">Role:</span>
      <select
        value={getCurrentKey()}
        onChange={handleRoleChange}
        className="bg-transparent font-medium text-text-primary focus:outline-none cursor-pointer pr-1 text-xs"
      >
        <option value="admin">Super Admin (Director)</option>
        <option value="counsellor">Counsellor (Admissions)</option>
        <option value="accounts">Accounts Manager</option>
        <option value="faculty">Faculty (Trainer)</option>
        <option value="placement">Placement Officer</option>
        <option value="student">Student (Rohan Mehta)</option>
      </select>
    </div>
  );
};
