import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, UserRole } from '../types';
import { api, ApiError, tokenStore, AUTH_EXPIRED_EVENT } from './api';
import { initStore, clearStore } from './store';
import { DEMO_ACCOUNTS, demoPasswordFor, DemoRoleKey } from './demoUsers';

interface LoginResult {
  success: boolean;
  role?: UserRole;
  error?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  /** True while a stored session is being restored / the initial data is loading. */
  loading: boolean;
  loginAs: (roleKey: DemoRoleKey) => Promise<LoginResult>;
  loginWithCredentials: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export async function requestPasswordReset(email: string): Promise<void> {
  await api('POST', '/auth/forgot-password', { email });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await api('POST', '/auth/reset-password', { token, password });
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(() => !!tokenStore.get());

  const endSession = useCallback(() => {
    tokenStore.clear();
    clearStore();
    setUser(null);
  }, []);

  // Restore a stored session on first load.
  useEffect(() => {
    if (!tokenStore.get()) return;
    let cancelled = false;
    (async () => {
      try {
        const profile = await api<UserProfile>('GET', '/auth/me');
        await initStore();
        if (!cancelled) setUser(profile);
      } catch {
        if (!cancelled) endSession();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [endSession]);

  // Server rejected our token (expired / account disabled): sign out locally.
  useEffect(() => {
    const onExpired = () => endSession();
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [endSession]);

  const loginWithCredentials = async (email: string, password: string): Promise<LoginResult> => {
    try {
      const result = await api<{ token: string; user: UserProfile }>('POST', '/auth/login', {
        email: email.trim(),
        password,
      });
      tokenStore.set(result.token);
      await initStore();
      setUser(result.user);
      return { success: true, role: result.user.role };
    } catch (err) {
      tokenStore.clear();
      clearStore();
      return {
        success: false,
        error: err instanceof ApiError ? err.friendlyMessage : 'Authentication failed',
      };
    }
  };

  const loginAs = async (roleKey: DemoRoleKey): Promise<LoginResult> => {
    const password = demoPasswordFor(roleKey);
    if (!password) {
      return { success: false, error: 'Demo sign-in is not enabled for this environment' };
    }
    return loginWithCredentials(DEMO_ACCOUNTS[roleKey].email, password);
  };

  const logout = () => {
    if (tokenStore.get()) api('POST', '/auth/logout').catch(() => undefined);
    endSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'student',
        isAuthenticated: !!user,
        loading,
        loginAs,
        loginWithCredentials,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
