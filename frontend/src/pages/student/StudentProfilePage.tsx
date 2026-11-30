import React, { useState } from 'react';
import { getStudents, updateStudent } from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from 'sonner';
import { User, Mail, Phone, MapPin, GraduationCap, Shield } from 'lucide-react';

export const StudentProfilePage: React.FC = () => {
  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];

  const [form, setForm] = useState({
    alternatePhone: currentStudent?.alternatePhone || '+91 98765 11111',
    address: currentStudent?.address || 'Flat 304, Green Park Heights',
    area: currentStudent?.area || 'Aundh',
    city: currentStudent?.city || 'Pune',
    state: currentStudent?.state || 'Maharashtra',
    pinCode: currentStudent?.pinCode || '411007',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) return;
    updateStudent(currentStudent.id, form);
    toast.success('Your contact & residential details have been updated');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">My Student Profile</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Review your enrolled credentials and keep your residential and emergency contact information current.
        </p>
      </div>

      {/* Profile Header */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
          <div className="h-20 w-20 rounded-2xl bg-slate-100 overflow-hidden border-2 border-primary/20 shrink-0">
            <img
              src={currentStudent?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
              alt={currentStudent?.fullName}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center justify-center sm:justify-start space-x-2">
              <h2 className="text-lg font-bold text-text-primary">{currentStudent?.fullName}</h2>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-primary-subtle text-primary font-bold">
                {currentStudent?.studentId}
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-1">{currentStudent?.email} • {currentStudent?.phone}</p>
            <p className="text-xs font-semibold text-emerald-600 mt-1">Status: Active Enrolled Scholar</p>
          </div>
        </div>
      </Card>

      {/* Editable Permitted Fields */}
      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="border-b border-border pb-3">
            <h3 className="text-sm font-bold text-text-primary">Editable Residential & Contact Details</h3>
            <p className="text-xs text-text-secondary">Students may edit address and alternate contacts.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Alternate Emergency Phone"
              value={form.alternatePhone}
              onChange={(e) => setForm({ ...form, alternatePhone: e.target.value })}
            />
            <Input
              label="Area / Locality"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
            />
          </div>

          <Input
            label="Residential Street Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <Input
              label="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
            <Input
              label="PIN Code"
              value={form.pinCode}
              onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
            />
          </div>

          <div className="pt-2">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Card>

      {/* Read-Only Academic Credentials */}
      <Card className="p-6 space-y-3">
        <div className="flex items-center space-x-2 border-b border-border pb-3">
          <Shield className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-bold text-text-primary">Protected Academic Information</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-text-secondary">Full Legal Name:</span>
            <p className="font-semibold text-text-primary mt-0.5">{currentStudent?.fullName}</p>
          </div>
          <div>
            <span className="text-text-secondary">Date of Birth:</span>
            <p className="font-semibold text-text-primary mt-0.5">{currentStudent?.dateOfBirth}</p>
          </div>
          <div>
            <span className="text-text-secondary">Prior University Education:</span>
            <p className="font-semibold text-text-primary mt-0.5">{currentStudent?.highestEducation} ({currentStudent?.college})</p>
          </div>
          <div>
            <span className="text-text-secondary">Parent / Guardian:</span>
            <p className="font-semibold text-text-primary mt-0.5">{currentStudent?.parentName} ({currentStudent?.parentPhone})</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
