import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/console/components/layout/Sidebar';
import { Header } from '@/console/components/layout/Header';
import { QuickActionModals } from '@/console/components/layout/QuickActionModals';
import { cn } from '@/console/utils/cn';

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickModal, setQuickModal] = useState<'student' | 'enquiry' | 'payment' | null>(null);

  return (
    <div className="min-h-screen bg-background flex text-text-primary">
      {/* Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content Area */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-300',
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        )}
      >
        <Header
          collapsed={collapsed}
          setMobileOpen={setMobileOpen}
          onOpenQuickModal={type => setQuickModal(type)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Quick Action Modals */}
      <QuickActionModals
        type={quickModal}
        onClose={() => setQuickModal(null)}
      />
    </div>
  );
}
