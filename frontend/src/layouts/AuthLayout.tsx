import React from 'react';
import { Outlet } from 'react-router-dom';
import { Infinity as InfinityIcon } from 'lucide-react';

const INSTITUTE = import.meta.env.VITE_INSTITUTE_NAME || 'Infinity Techno Hub';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-md">
          <InfinityIcon className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-text-primary">
          {INSTITUTE}
        </h2>
        <p className="mt-1 text-xs text-text-secondary">
          Student CRM, Training Management & Placement Suite
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-subtle border border-border sm:rounded-card sm:px-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
