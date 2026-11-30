import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Input } from '@/console/components/ui/Input';
import { useDataStore } from '@/console/hooks/useDataStore';
import { toast } from 'sonner';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { requestPasswordReset } = useDataStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to send reset instructions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary">Reset Staff Password</h2>
        <p className="mt-1 text-xs text-text-secondary">
          Enter your institutional staff email address to receive recovery instructions.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-card py-8 px-6 sm:px-10 border border-border rounded-card shadow-subtle">
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-text-primary">Password Reset Link Dispatched</h3>
              <p className="text-xs text-text-secondary">
                If an account exists for <strong>{email}</strong>, a secure reset token has been sent to your email.
              </p>
              <Link to="/console/login">
                <Button variant="secondary" className="w-full mt-4 text-xs">
                  <ArrowLeft className="w-4 h-4 mr-1" /> Return to Login
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Staff Email Address"
                type="email"
                required
                placeholder="staff@piidm.edu"
                leftIcon={<Mail className="w-4 h-4" />}
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <Button type="submit" variant="primary" className="w-full text-xs" isLoading={loading}>
                Send Reset Link
              </Button>
              <div className="text-center pt-2">
                <Link to="/console/login" className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
