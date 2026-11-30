import React from 'react';
import { Outlet } from 'react-router-dom';
import { StudentNavbar } from '../components/layout/StudentNavbar';
import { StudentSidebar } from '../components/layout/StudentSidebar';

export const StudentLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <StudentNavbar />
      <div className="flex flex-1">
        <StudentSidebar />
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
