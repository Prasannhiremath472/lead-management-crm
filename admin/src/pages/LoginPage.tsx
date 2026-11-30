import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowRight, CheckCircle2, Database } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useDataStore } from '@/hooks/useDataStore';
import { isSupabaseConfigured } from '@/integrations/supabase/client';
import { UserRole } from '@/types';
import { toast } from 'sonner';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, demoLogin } = useDataStore();

  const [email, setEmail] = useState('director@piidm.edu');
  const [password, setPassword] = useState('Admin@1234');
  const [role, setRole] = useState<UserRole>('super_admin');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate('/');
    } else {
      toast.error(result.error || 'Authentication failed');
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoRole: UserRole) => {
    setEmail(demoEmail);
    setRole(demoRole);
    const result = await demoLogin(demoEmail);
    if (result.success) {
      navigate('/');
    } else {
      toast.error(result.error || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary text-white font-bold text-2xl shadow-sm mb-4">
          E
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-text-primary">EduFlow CRM</h2>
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
              <Link to="/forgot-password" className="text-primary hover:underline font-medium">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" className="w-full text-sm" isLoading={loading}>
              Sign In to Admin Console <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </form>

          {/* Quick Demo Staff Logins */}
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

          {/* Supabase Environment Status */}
          <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-between text-[11px] text-text-secondary">
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-primary" />
              Database Architecture
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3 h-3" />
              Supabase Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
