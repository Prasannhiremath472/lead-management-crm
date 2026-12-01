import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../services/authContext';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { ShieldCheck, UserCheck, BookOpen, CreditCard, Briefcase, GraduationCap } from 'lucide-react';

// One-click demo sign-in only exists in builds that were given the demo password (never in production).
const DEMO_ENABLED = !!import.meta.env.VITE_DEMO_PASSWORD;

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState(DEMO_ENABLED ? 'rohan.mehta@student.infinitytechnohub.com' : '');
  const [password, setPassword] = useState(DEMO_ENABLED ? import.meta.env.VITE_DEMO_STUDENT_PASSWORD ?? '' : '');
  const [loading, setLoading] = useState(false);
  const [showOtherRoles, setShowOtherRoles] = useState(false);

  const { loginWithCredentials, loginAs } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await loginWithCredentials(email, password);
    setLoading(false);

    if (res.success) {
      toast.success('Successfully authenticated');
      navigate(res.role === 'student' ? '/student/dashboard' : '/admin/dashboard');
    } else {
      toast.error(res.error || 'Authentication failed');
    }
  };

  const handleQuickLogin = async (role: 'admin' | 'counsellor' | 'accounts' | 'faculty' | 'placement' | 'student') => {
    const res = await loginAs(role);
    if (!res.success) {
      toast.error(res.error || 'Authentication failed');
      return;
    }
    toast.success(`Logged in as ${role.replace('_', ' ').toUpperCase()}`);
    navigate(role === 'student' ? '/student/dashboard' : '/admin/dashboard');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-text-primary">Sign in to your account</h3>
        <p className="text-xs text-text-secondary mt-1">
          {DEMO_ENABLED ? 'Enter your credentials or use the 1-click test roles below.' : 'Enter your credentials to continue.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@example.com"
        />

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-text-primary">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
        </div>

        <Button type="submit" className="w-full" loading={loading}>
          Sign In
        </Button>
      </form>

      {DEMO_ENABLED && (
        <div className="pt-4 border-t border-border space-y-3">
          <button
            type="button"
            onClick={() => handleQuickLogin('student')}
            className="w-full flex items-center justify-center space-x-2.5 p-3 rounded-lg border-2 border-primary/20 bg-primary-subtle text-primary hover:bg-primary hover:text-white transition-all shadow-sm font-semibold text-xs"
          >
            <GraduationCap className="h-5 w-5 shrink-0" />
            <span>⚡ 1-Click Enter as Student (Rohan Mehta)</span>
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setShowOtherRoles(!showOtherRoles)}
              className="text-[11px] text-text-secondary hover:text-text-primary underline"
            >
              {showOtherRoles ? 'Hide other demo roles' : 'Looking for staff or admin roles? Click here'}
            </button>
          </div>

          {showOtherRoles && (
            <div className="pt-2 border-t border-dashed border-border">
              <p className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider mb-2 text-center">
                Institute Administration Roles
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-border bg-slate-50 hover:bg-slate-100 text-left transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="font-medium text-text-primary text-[11px]">Super Admin</p>
                    <p className="text-[9px] text-text-secondary">Director Access</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('counsellor')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-border bg-slate-50 hover:bg-slate-100 text-left transition-colors"
                >
                  <UserCheck className="h-4 w-4 text-amber-600 shrink-0" />
                  <div>
                    <p className="font-medium text-text-primary text-[11px]">Counsellor</p>
                    <p className="text-[9px] text-text-secondary">Priya Sharma</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('accounts')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-border bg-slate-50 hover:bg-slate-100 text-left transition-colors"
                >
                  <CreditCard className="h-4 w-4 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-medium text-text-primary text-[11px]">Accounts Head</p>
                    <p className="text-[9px] text-text-secondary">Amit Kulkarni</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('faculty')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-border bg-slate-50 hover:bg-slate-100 text-left transition-colors"
                >
                  <BookOpen className="h-4 w-4 text-purple-600 shrink-0" />
                  <div>
                    <p className="font-medium text-text-primary text-[11px]">Lead Faculty</p>
                    <p className="text-[9px] text-text-secondary">Prof. Sameer</p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
