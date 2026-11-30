import React from 'react';
import { Outlet } from 'react-router-dom';
import { AdminNavbar } from '../components/layout/AdminNavbar';
import { AdminSidebar } from '../components/layout/AdminSidebar';

export const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AdminNavbar />
      <div className="flex flex-1">
        <AdminSidebar />
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
