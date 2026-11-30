import React, { useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { resetToSeedData } from '../../services/store';
import { toast } from 'sonner';
import {
  Settings,
  Building,
  CreditCard,
  Bell,
  RefreshCw,
  Shield,
  Database,
  Lock,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'academic' | 'finance' | 'multibranch' | 'system'>('general');

  const [generalForm, setGeneralForm] = useState({
    instituteName: 'Infinity Techno Hub',
    code: 'ITH-KOP-01',
    email: 'support@infinitytechnohub.com',
    phone: '+91 75177 32945',
    address: '2nd Floor, Silver Arch Building, 3rd Lane, Rajarampuri',
    city: 'Kolhapur',
    state: 'Maharashtra',
    pinCode: '416008',
    gstin: '27AAACI8823K1ZT',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Institute configuration saved successfully');
  };

  const handleReset = async () => {
    if (window.confirm('Reset all interactive data back to initial seed state?')) {
      try {
        await resetToSeedData();
        toast.success('System restored to pristine seed demo dataset');
        window.location.reload();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Unable to reset demo data');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">System & Institute Settings</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Configure branding, tax identifiers, billing defaults, academic calendars, and multi-tenant branches.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-border pb-2 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'general' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
        >
          General & Branding
        </button>
        <button
          onClick={() => setActiveTab('academic')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'academic' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
        >
          Academic Rules
        </button>
        <button
          onClick={() => setActiveTab('finance')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'finance' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
        >
          Payment & GST
        </button>
        <button
          onClick={() => setActiveTab('multibranch')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'multibranch' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
        >
          Multi-Branch Architecture
        </button>
        <button
          onClick={() => setActiveTab('system')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'system' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
        >
          Database & Reset
        </button>
      </div>

      {activeTab === 'general' && (
        <Card className="p-6">
          <form onSubmit={handleSave} className="space-y-4 max-w-2xl">
            <Input
              label="Institute / Brand Name"
              value={generalForm.instituteName}
              onChange={(e) => setGeneralForm({ ...generalForm, instituteName: e.target.value })}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Official Email"
                type="email"
                value={generalForm.email}
                onChange={(e) => setGeneralForm({ ...generalForm, email: e.target.value })}
              />
              <Input
                label="Helpdesk Phone"
                value={generalForm.phone}
                onChange={(e) => setGeneralForm({ ...generalForm, phone: e.target.value })}
              />
            </div>

            <Input
              label="Campus Address"
              value={generalForm.address}
              onChange={(e) => setGeneralForm({ ...generalForm, address: e.target.value })}
            />

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="City"
                value={generalForm.city}
                onChange={(e) => setGeneralForm({ ...generalForm, city: e.target.value })}
              />
              <Input
                label="State"
                value={generalForm.state}
                onChange={(e) => setGeneralForm({ ...generalForm, state: e.target.value })}
              />
              <Input
                label="PIN Code"
                value={generalForm.pinCode}
                onChange={(e) => setGeneralForm({ ...generalForm, pinCode: e.target.value })}
              />
            </div>

            <Button type="submit">Save General Settings</Button>
          </form>
        </Card>
      )}

      {activeTab === 'academic' && (
        <Card className="p-6 space-y-4 max-w-2xl text-xs">
          <h3 className="text-sm font-bold text-text-primary">Academic Rules & Compliance Thresholds</h3>
          <div className="space-y-3">
            <div>
              <label className="font-medium text-text-primary block mb-1">
                Minimum Attendance Percentage for Placement Eligibility:
              </label>
              <input
                type="number"
                defaultValue={75}
                className="w-32 border border-border rounded-lg p-2 bg-slate-50 text-xs"
              />
              <span className="ml-2 text-text-secondary">% required to sit in placement drives</span>
            </div>

            <div>
              <label className="font-medium text-text-primary block mb-1">
                Passing Marks Threshold for Examination Certification:
              </label>
              <input
                type="number"
                defaultValue={40}
                className="w-32 border border-border rounded-lg p-2 bg-slate-50 text-xs"
              />
              <span className="ml-2 text-text-secondary">% required to receive certificate</span>
            </div>
          </div>
          <Button onClick={() => toast.success('Academic policies saved')} size="sm">
            Save Academic Policies
          </Button>
        </Card>
      )}

      {activeTab === 'finance' && (
        <Card className="p-6 space-y-4 max-w-2xl text-xs">
          <h3 className="text-sm font-bold text-text-primary">Payment Gateway & Invoicing Tax Identifiers</h3>
          <div className="space-y-3">
            <Input label="GSTIN / Corporate Tax Registration" defaultValue="27AAACI8823K1ZT" />
            <Input label="UPI Receiving VPA Address" defaultValue="infinitytechnohub@okhdfcbank" />
            <Input label="Default Fee Installment Grace Period (Days)" type="number" defaultValue={7} />
          </div>
          <Button onClick={() => toast.success('Finance parameters updated')} size="sm">
            Save Finance Configuration
          </Button>
        </Card>
      )}

      {activeTab === 'multibranch' && (
        <Card className="p-6 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-text-primary">Multi-Campus & Multi-Tenant Architecture</h3>
          <p className="text-text-secondary">
            PostgreSQL schema includes `organization_id` and `branch_id` across all relational tables to support unlimited future branches.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-3 bg-slate-50 rounded-lg border border-border">
              <p className="font-bold text-text-primary">Branch 1: Kolhapur Corporate Campus</p>
              <p className="text-[11px] text-text-secondary">Code: ITH-KOP-01 • Rajarampuri, Kolhapur</p>
              <span className="inline-block mt-2 text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                Active HQ
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-border">
              <p className="font-bold text-text-primary">Branch 2: Pune Delivery & Innovation Centre</p>
              <p className="text-[11px] text-text-secondary">Code: ITH-PUN-02 • Baner Tech Hub, Pune</p>
              <span className="inline-block mt-2 text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">
                Operational Satellite
              </span>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'system' && (
        <Card className="p-6 space-y-4 max-w-2xl text-xs">
          <h3 className="text-sm font-bold text-text-primary">Data Engine & Demo Maintenance</h3>
          <p className="text-text-secondary">
            You can restore all tables, students, lead conversions, attendance logs, and fee invoices back to the initial pristine seed demonstration data at any time.
          </p>
          <Button variant="danger" size="sm" onClick={handleReset}>
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Restore Initial Demo Seed Data
          </Button>
        </Card>
      )}
    </div>
  );
};
