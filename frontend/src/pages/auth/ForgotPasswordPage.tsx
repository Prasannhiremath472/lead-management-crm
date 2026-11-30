import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { requestPasswordReset, resetPassword } from '../../services/authContext';
import { ApiError } from '../../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
      toast.success('Password reset instructions sent to your email.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.friendlyMessage : 'Unable to send reset instructions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/login" className="inline-flex items-center text-xs text-text-secondary hover:text-text-primary mb-3">
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to sign in
        </Link>
        <h3 className="text-lg font-semibold text-text-primary">Reset your password</h3>
        <p className="text-xs text-text-secondary mt-1">
          Enter your registered email address and we'll send you a password recovery link.
        </p>
      </div>

      {submitted ? (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200/60 text-center space-y-2">
          <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
          <h4 className="text-sm font-semibold text-emerald-800">Check your inbox</h4>
          <p className="text-xs text-emerald-700">
            We sent a reset link to <strong>{email}</strong>. Check your spam folder if it doesn't arrive within a few minutes.
          </p>
          <div className="pt-2">
            <Link to="/login" className="text-xs font-semibold text-primary hover:underline">
              Return to Login
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />

          <Button type="submit" className="w-full" loading={loading}>
            Send Reset Link
          </Button>
        </form>
      )}
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!token) {
      toast.error('This reset link is invalid. Please request a new one.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, password);
      setSuccess(true);
      toast.success('Your password has been reset successfully.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.friendlyMessage : 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-text-primary">Set new password</h3>
        <p className="text-xs text-text-secondary mt-1">
          Please enter your new password below.
        </p>
      </div>

      {success ? (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200/60 text-center space-y-2">
          <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
          <h4 className="text-sm font-semibold text-emerald-800">Password Updated</h4>
          <p className="text-xs text-emerald-700">You can now sign in with your new credentials.</p>
          <div className="pt-2">
            <Link to="/login" className="text-xs font-semibold text-primary hover:underline">
              Sign In Now →
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="New password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Minimum 8 characters"
          />
          <Input
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="Re-enter password"
          />
          <Button type="submit" className="w-full" loading={loading}>
            Update Password
          </Button>
        </form>
      )}
    </div>
  );
};
