import React, { useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Users,
  Check,
  X,
  Mail,
  Phone,
  Edit2,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Staff, UserRole } from '@/console/types';

export function StaffPage() {
  const { staff, updateStaffRole } = useDataStore();

  const [activeTab, setActiveTab] = useState<'roster' | 'permissions'>('roster');
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [editRoleModalOpen, setEditRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');

  const handleRoleChange = () => {
    if (selectedStaff) {
      updateStaffRole(selectedStaff.id, selectedRole);
      setEditRoleModalOpen(false);
      setSelectedStaff(null);
    }
  };

  const modules = [
    { name: 'Dashboard Overview', super_admin: true, admin: true, counsellor: true, accounts: true, faculty: true, placement_officer: true },
    { name: 'Enquiries & Leads', super_admin: true, admin: true, counsellor: true, accounts: false, faculty: false, placement_officer: false },
    { name: 'Student 360 Profiles', super_admin: true, admin: true, counsellor: true, accounts: true, faculty: true, placement_officer: true },
    { name: 'Admissions Processing', super_admin: true, admin: true, counsellor: true, accounts: false, faculty: false, placement_officer: false },
    { name: 'Courses & Curriculum', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: true, placement_officer: false },
    { name: 'Batches & Timetable', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: true, placement_officer: false },
    { name: 'Attendance Marking', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: true, placement_officer: false },
    { name: 'Assignments & Grading', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: true, placement_officer: false },
    { name: 'Examinations & Marks', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: true, placement_officer: false },
    { name: 'Fee Invoices & Payments', super_admin: true, admin: true, counsellor: false, accounts: true, faculty: false, placement_officer: false },
    { name: 'Placement Drives & Jobs', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: false, placement_officer: true },
    { name: 'Certificates Issuance', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: true, placement_officer: false },
    { name: 'Staff & Security Matrix', super_admin: true, admin: false, counsellor: false, accounts: false, faculty: false, placement_officer: false },
    { name: 'System Settings', super_admin: true, admin: true, counsellor: false, accounts: false, faculty: false, placement_officer: false },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Staff & Role-Based Access Control (RBAC)</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Administer institutional faculty, academic counsellors, finance officers and enforce backend permission policies.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border p-0.5 bg-background text-xs">
            <button
              onClick={() => setActiveTab('roster')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                activeTab === 'roster' ? 'bg-card text-text-primary shadow-xs font-semibold' : 'text-text-secondary'
              }`}
            >
              Staff Directory
            </button>
            <button
              onClick={() => setActiveTab('permissions')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                activeTab === 'permissions' ? 'bg-card text-text-primary shadow-xs font-semibold' : 'text-text-secondary'
              }`}
            >
              Permission Matrix
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Staff Roster */}
      {activeTab === 'roster' && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Staff Member</th>
                  <th className="py-3 px-4">Staff Code</th>
                  <th className="py-3 px-4">Designation & Department</th>
                  <th className="py-3 px-4">Institutional Role</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Qualifications</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {staff.map(st => (
                  <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 flex items-center gap-2.5">
                      <img
                        src={st.profile?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-border"
                      />
                      <div>
                        <p className="font-bold text-text-primary">{st.profile?.full_name}</p>
                        <p className="text-[10px] text-text-secondary">{st.profile?.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">{st.staff_code}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-text-primary">{st.designation}</p>
                      <p className="text-[10px] text-text-secondary">{st.department}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-primary-50 text-primary border border-primary/20 capitalize">
                        {st.profile?.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-text-secondary">{st.profile?.phone}</td>
                    <td className="py-3 px-4 text-text-secondary">{st.qualifications}</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedStaff(st);
                          setSelectedRole(st.profile?.role || 'admin');
                          setEditRoleModalOpen(true);
                        }}
                      >
                        <Edit2 className="w-3 h-3 mr-1 text-primary" /> Modify Role
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 2: Permission Matrix */}
      {activeTab === 'permissions' && (
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-border bg-background/50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-text-primary">System Clearance Matrix</h3>
              <p className="text-xs text-text-secondary">Enforced via PostgreSQL Row Level Security (RLS) policies</p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              6 System Roles Configured
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Module / Resource</th>
                  <th className="py-3 px-3 text-center">Super Admin</th>
                  <th className="py-3 px-3 text-center">Admin</th>
                  <th className="py-3 px-3 text-center">Counsellor</th>
                  <th className="py-3 px-3 text-center">Accounts</th>
                  <th className="py-3 px-3 text-center">Faculty</th>
                  <th className="py-3 px-3 text-center">Placement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {modules.map((m, i) => (
                  <tr key={i} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-semibold text-text-primary">{m.name}</td>
                    <td className="py-2.5 px-3 text-center">
                      <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {m.admin ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {m.counsellor ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {m.accounts ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {m.faculty ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {m.placement_officer ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal: Edit Staff Role */}
      <Modal
        isOpen={editRoleModalOpen}
        onClose={() => setEditRoleModalOpen(false)}
        title="Modify Staff Clearance Role"
        description={`Adjust RBAC permissions for ${selectedStaff?.profile?.full_name}`}
      >
        <div className="space-y-4">
          <Select
            label="Designate Role"
            options={[
              { label: 'Super Admin (Unrestricted Director Access)', value: 'super_admin' },
              { label: 'Administrator (Institutional Operations)', value: 'admin' },
              { label: 'Admissions Counsellor (Leads & Enrollments)', value: 'counsellor' },
              { label: 'Accounts & Finance (Billing, Invoices & Payments)', value: 'accounts' },
              { label: 'Faculty / Trainer (Curriculum, Attendance & Grades)', value: 'faculty' },
              { label: 'Placement Officer (Jobs, Shortlists & Interviews)', value: 'placement_officer' },
            ]}
            value={selectedRole}
            onChange={e => setSelectedRole(e.target.value as any)}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setEditRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleRoleChange}>
              Save Role Clearance
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
