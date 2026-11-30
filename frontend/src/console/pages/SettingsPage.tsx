import React, { useState } from 'react';
import {
  Settings,
  Building,
  Mail,
  Phone,
  Shield,
  CreditCard,
  Bell,
  Save,
  CheckCircle2,
  Database,
  Lock,
  Globe,
  Upload,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { useDataStore } from '@/console/hooks/useDataStore';

export function SettingsPage() {
  const { currentUser } = useDataStore();

  const [activeSection, setActiveSection] = useState<'institute' | 'academic' | 'payment' | 'security' | 'database'>('institute');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form states
  const [instituteData, setInstituteData] = useState({
    name: 'PIIDM Institute of Digital Marketing & Tech',
    code: 'PIIDM-PUN',
    website: 'https://piidm.edu',
    email: 'admissions@piidm.edu',
    phone: '+91 98230 45678',
    address: '402, Pinnacle Business Park, FC Road, Shivajinagar, Pune 411005',
    currency: 'INR (₹)',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">System & Institutional Configuration</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Configure institute profile, academic sessions, tax rates, payment gateways and Supabase PostgreSQL credentials.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={handleSave}>
          <Save className="w-3.5 h-3.5 mr-1" /> Save All Configurations
        </Button>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>System configuration successfully synchronized and persisted.</span>
        </div>
      )}

      {/* Settings Grid with Left Sub-Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="space-y-1">
          {[
            { id: 'institute', label: 'Institute Information', icon: Building },
            { id: 'academic', label: 'Academic Sessions', icon: Globe },
            { id: 'payment', label: 'Payment & Invoicing', icon: CreditCard },
            { id: 'security', label: 'Admin Security & Auth', icon: Shield },
            { id: 'database', label: 'Supabase PostgreSQL', icon: Database },
          ].map(s => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id as any)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors ${
                  activeSection === s.id
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Section Contents */}
        <div className="md:col-span-3">
          {/* Section 1: Institute Info */}
          {activeSection === 'institute' && (
            <Card className="p-6 space-y-5">
              <h3 className="font-bold text-sm text-text-primary">Institute Identity & Campus Details</h3>
              <form onSubmit={handleSave} className="space-y-4">
                <Input
                  label="Official Institute Name"
                  value={instituteData.name}
                  onChange={e => setInstituteData({ ...instituteData, name: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Institute Code"
                    value={instituteData.code}
                    onChange={e => setInstituteData({ ...instituteData, code: e.target.value })}
                  />
                  <Input
                    label="Official Website URL"
                    value={instituteData.website}
                    onChange={e => setInstituteData({ ...instituteData, website: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Admissions Email"
                    value={instituteData.email}
                    onChange={e => setInstituteData({ ...instituteData, email: e.target.value })}
                  />
                  <Input
                    label="Campus Helpline Phone"
                    value={instituteData.phone}
                    onChange={e => setInstituteData({ ...instituteData, phone: e.target.value })}
                  />
                </div>
                <Input
                  label="Campus Physical Address"
                  value={instituteData.address}
                  onChange={e => setInstituteData({ ...instituteData, address: e.target.value })}
                />
              </form>
            </Card>
          )}

          {/* Section 2: Academic */}
          {activeSection === 'academic' && (
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-sm text-text-primary">Academic Session & Grading Parameters</h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <Input label="Current Academic Year" defaultValue="2026-2027" />
                <Input label="Default Passing Percentage (%)" defaultValue="40%" />
                <Input label="Minimum Attendance Required (%)" defaultValue="75%" />
                <Select
                  label="Student ID Format Pattern"
                  options={[
                    { label: 'STU-YYYY-XXX (e.g. STU-2026-001)', value: 'STU-YYYY-XXX' },
                    { label: 'PIIDM-XXX (e.g. PIIDM-001)', value: 'PIIDM-XXX' },
                  ]}
                  defaultValue="STU-YYYY-XXX"
                />
              </div>
            </Card>
          )}

          {/* Section 3: Payments */}
          {activeSection === 'payment' && (
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-sm text-text-primary">Payment & Invoicing Gateway Settings</h3>
              <div className="space-y-3 text-xs">
                <Input label="Default Invoice Prefix" defaultValue="INV-2026-" />
                <Input label="Default Receipt Prefix" defaultValue="REC-2026-" />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Default Tax / GST Rate (%)" defaultValue="0% (Education Exemption)" />
                  <Input label="Payment Grace Period (Days)" defaultValue="15 Days" />
                </div>
              </div>
            </Card>
          )}

          {/* Section 4: Security */}
          {activeSection === 'security' && (
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-sm text-text-primary">Administrative Security & Session Policy</h3>
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 border border-border rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-text-primary">Session Timeout</p>
                    <p className="text-text-secondary text-[11px]">Automatically terminate idle admin sessions</p>
                  </div>
                  <span className="font-bold text-primary">60 Minutes</span>
                </div>
                <div className="p-3 bg-slate-50 border border-border rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-text-primary">Role-Based RLS Enforcement</p>
                    <p className="text-text-secondary text-[11px]">Strict database policies based on auth.uid() role</p>
                  </div>
                  <span className="text-emerald-700 font-bold">Active & Enforced</span>
                </div>
              </div>
            </Card>
          )}

          {/* Section 5: Database Architecture */}
          {activeSection === 'database' && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-text-primary">Supabase PostgreSQL Connection</h3>
                  <p className="text-xs text-text-secondary mt-0.5">Compatible with Student CRM schema migrations</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Schema Synced
                </span>
              </div>

              <div className="space-y-3 text-xs pt-2">
                <Input
                  label="Supabase Project URL"
                  defaultValue="https://your-project.supabase.co"
                  readOnly
                />
                <Input
                  label="Supabase Anon Key"
                  type="password"
                  defaultValue="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_anon_key"
                  readOnly
                />
                <div className="p-3.5 bg-primary-50/60 border border-primary/20 rounded-xl text-xs space-y-1">
                  <p className="font-bold text-primary">Connected Entities:</p>
                  <p className="text-text-secondary">
                    organizations, profiles, staff, students, enquiries, courses, batches, attendance, assignments, examinations, fee_invoices, payments, jobs, certificates, notifications, activity_logs.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
