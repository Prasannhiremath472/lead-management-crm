import React, { useState, useEffect } from 'react';
import {
  getStaff,
  addStaff,
  updateStaff,
  subscribeToStore,
} from '../../services/store';
import { StaffMember, UserRole } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import { ShieldCheck, Plus, User, Mail, Phone, Lock, Check } from 'lucide-react';

export const StaffPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const [staffForm, setStaffForm] = useState({
    profileId: 'usr-new-' + Date.now(),
    fullName: '',
    email: '',
    phone: '',
    designation: 'Academic Counsellor',
    department: 'Admissions',
    role: 'counsellor' as UserRole,
    isActive: true,
    dateOfJoining: new Date().toISOString().split('T')[0],
    qualifications: 'MBA Marketing',
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const staff = getStaff();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.fullName || !staffForm.email) {
      toast.error('Staff name and email are required');
      return;
    }
    addStaff(staffForm);
    toast.success(`Staff user created: ${staffForm.fullName}`);
    setModalOpen(false);
  };

  const handleToggleStatus = (member: StaffMember) => {
    updateStaff(member.id, { isActive: !member.isActive });
    toast.info(`Account status for ${member.fullName} updated`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Staff Directory & Role Permissions</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Manage administrators, academic counsellors, finance accountants, trainers, and placement officers.
          </p>
        </div>

        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-3.5 w-3.5 mr-1" />
          Add Staff Member
        </Button>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {staff.map((member) => (
          <Card key={member.id} className="p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100 border border-border flex items-center justify-center font-bold text-primary">
                    {member.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-text-primary">{member.fullName}</h3>
                    <p className="text-[11px] text-text-secondary">{member.designation}</p>
                  </div>
                </div>

                <StatusBadge status={member.isActive ? 'active' : 'suspended'} />
              </div>

              <div className="space-y-1.5 text-xs text-text-secondary border-t border-border pt-3">
                <p className="flex items-center">
                  <Mail className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
                  {member.email}
                </p>
                <p className="flex items-center">
                  <Phone className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
                  {member.phone}
                </p>
                <p>
                  <strong className="text-text-primary">Role:</strong>{' '}
                  <span className="font-semibold text-primary capitalize">{member.role.replace('_', ' ')}</span>
                </p>
                <p>
                  <strong className="text-text-primary">Department:</strong> {member.department}
                </p>
                {member.qualifications && (
                  <p className="text-[11px] text-slate-500 pt-1">
                    Qualification: {member.qualifications}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-400 font-mono">{member.staffCode}</span>
              <button
                onClick={() => handleToggleStatus(member)}
                className={`text-[11px] font-semibold hover:underline ${member.isActive ? 'text-danger' : 'text-success'}`}
              >
                {member.isActive ? 'Deactivate Account' : 'Activate Account'}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* ADD STAFF MODAL */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen} title="Provision Staff User Account" maxWidth="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={staffForm.fullName}
            onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
            placeholder="e.g. Anjali Deshmukh"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Official Email"
              type="email"
              required
              value={staffForm.email}
              onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
              placeholder="anjali@infinitytechnohub.com"
            />
            <Input
              label="Contact Phone"
              required
              value={staffForm.phone}
              onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
              placeholder="+91 98220 99887"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Role & Access Tier"
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value as any })}
            >
              <option value="super_admin">Super Admin (Director)</option>
              <option value="admin">Administrator</option>
              <option value="counsellor">Admissions Counsellor</option>
              <option value="accounts">Finance & Accounts</option>
              <option value="faculty">Academic Faculty / Trainer</option>
              <option value="placement_officer">Corporate Placement Officer</option>
            </Select>

            <Input
              label="Designation Title"
              value={staffForm.designation}
              onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })}
              placeholder="Senior Counsellor"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Department"
              value={staffForm.department}
              onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
              placeholder="Admissions"
            />
            <Input
              label="Qualifications"
              value={staffForm.qualifications}
              onChange={(e) => setStaffForm({ ...staffForm, qualifications: e.target.value })}
              placeholder="M.Com, B.Tech"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Provision Staff Account</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
