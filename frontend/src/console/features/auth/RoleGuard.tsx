import React from 'react';
import { Navigate } from 'react-router-dom';
import { useDataStore } from '@/console/hooks/useDataStore';
import { UserRole } from '@/console/types';

interface RoleGuardProps {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { currentUser, authLoading } = useDataStore();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-text-secondary" role="status">
        Loading your workspace…
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/console/login" replace />;
  }

  // Super admin has full access everywhere
  if (currentUser.role === 'super_admin') {
    return <>{children}</>;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="bg-card border border-border rounded-card p-10 text-center max-w-lg mx-auto mt-12 shadow-subtle">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-danger flex items-center justify-center mx-auto mb-4 font-bold text-xl">
          !
        </div>
        <h3 className="text-lg font-bold text-text-primary">Access Restricted</h3>
        <p className="text-xs text-text-secondary mt-2">
          Your current administrative role (<strong>{currentUser.role.replace('_', ' ')}</strong>) does not have sufficient clearance to view or modify this module.
        </p>
        <p className="text-xs text-text-secondary mt-1">
          To test this module, switch to <strong>Super Admin</strong> in the top-right profile dropdown.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
