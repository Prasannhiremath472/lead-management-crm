import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Input } from '@/console/components/ui/Input';
import { useDataStore } from '@/console/hooks/useDataStore';
import { UserRole } from '@/console/types';
import { toast } from 'sonner';

// One-click demo sign-in only exists in builds that were given the demo password (never in production).
const DEMO_ENABLED = !!import.meta.env.VITE_DEMO_PASSWORD;
const INSTITUTE = import.meta.env.VITE_INSTITUTE_NAME || 'EduFlow';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, demoLogin } = useDataStore();

  const [email, setEmail] = useState(DEMO_ENABLED ? 'director@piidm.edu' : '');
  const [password, setPassword] = useState(DEMO_ENABLED ? import.meta.env.VITE_DEMO_PASSWORD ?? '' : '');
  const [role, setRole] = useState<UserRole>('super_admin');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate('/console/');
    } else {
      toast.error(result.error || 'Authentication failed');
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoRole: UserRole) => {
    setEmail(demoEmail);
    setRole(demoRole);
    const result = await demoLogin(demoEmail);
    if (result.success) {
      navigate('/console/');
    } else {
      toast.error(result.error || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary text-white font-bold text-2xl shadow-sm mb-4">
          {INSTITUTE.charAt(0).toUpperCase()}
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-text-primary">{INSTITUTE} CRM</h2>
        <p className="mt-1 text-xs text-text-secondary">Official Administration & Management Portal</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-card py-8 px-6 sm:px-10 border border-border rounded-card shadow-subtle">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Staff / Administrator Email"
              type="email"
              required
              leftIcon={<Mail className="w-4 h-4" />}
              value={email}
              onChange={e => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              required
              leftIcon={<Lock className="w-4 h-4" />}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center text-text-secondary cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-border text-primary mr-2" />
                Remember this workstation
              </label>
              <Link to="/console/forgot-password" className="text-primary hover:underline font-medium">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" className="w-full text-sm" isLoading={loading}>
              Sign In to Admin Console <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </form>

          {DEMO_ENABLED && (
            <div className="mt-6 pt-5 border-t border-border">
              <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2.5">
                Quick Role Switch for Evaluation:
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('director@piidm.edu', 'super_admin')}
                  className="p-2 text-left rounded-lg bg-background hover:bg-slate-100 border border-border text-text-primary transition-colors"
                >
                  <div className="font-semibold text-[11px]">Dr. Rajesh (Director)</div>
                  <div className="text-[10px] text-primary">Super Admin</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('priya.counsellor@piidm.edu', 'counsellor')}
                  className="p-2 text-left rounded-lg bg-background hover:bg-slate-100 border border-border text-text-primary transition-colors"
                >
                  <div className="font-semibold text-[11px]">Priya Sharma</div>
                  <div className="text-[10px] text-emerald-600">Counsellor</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('accounts@piidm.edu', 'accounts')}
                  className="p-2 text-left rounded-lg bg-background hover:bg-slate-100 border border-border text-text-primary transition-colors"
                >
                  <div className="font-semibold text-[11px]">Amit Kulkarni</div>
                  <div className="text-[10px] text-amber-600">Accounts Head</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('placements@piidm.edu', 'placement_officer')}
                  className="p-2 text-left rounded-lg bg-background hover:bg-slate-100 border border-border text-text-primary transition-colors"
                >
                  <div className="font-semibold text-[11px]">Neha Saxena</div>
                  <div className="text-[10px] text-blue-600">Placement Officer</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
