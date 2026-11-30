import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  UserPlus,
  CheckCircle2,
  Clock,
  FileCheck,
  Search,
  Filter,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { formatDate } from '@/console/utils/formatters';

export function AdmissionsPage() {
  const navigate = useNavigate();
  const { students, courses, batches, addStudent, updateStudent } = useDataStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedStudentForApproval, setSelectedStudentForApproval] = useState<any>(null);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    course_id: courses[0]?.id || '',
    batch_id: batches[0]?.id || '',
    highest_education: 'B.E. / B.Tech Computer Engineering',
    admission_date: new Date().toISOString().split('T')[0],
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.phone) return;
    const newSt = addStudent({
      full_name: form.full_name,
      email: form.email,
      phone: form.phone,
      enrolled_course_id: form.course_id,
      enrolled_batch_id: form.batch_id,
      highest_education: form.highest_education,
      admission_date: form.admission_date,
      admission_status: 'enrolled',
    });
    setIsRegisterModalOpen(false);
    navigate(`/console/students/${newSt.id}`);
  };

  const handleApprove = (stId: string) => {
    updateStudent(stId, { admission_status: 'enrolled', status: 'active' });
    setSelectedStudentForApproval(null);
  };

  const filtered = students.filter(s =>
    s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.student_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Admissions & Enrollment Desk</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Process new candidate enrollments, verify prerequisite documents, allocate batches and generate institutional student IDs.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsRegisterModalOpen(true)}>
          <UserPlus className="w-3.5 h-3.5 mr-1" /> New Admission Registration
        </Button>
      </div>

      {/* Admission Pipeline Status KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Total Admitted (Session)</p>
            <h3 className="text-2xl font-bold text-text-primary mt-1">{students.length}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-primary-50 text-primary">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Under Document Verification</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">2</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
            <FileCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Confirmed Batches</p>
            <h3 className="text-2xl font-bold text-emerald-700 mt-1">{batches.length}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <Layers className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-border">
          <Input
            placeholder="Search admission records by name or student ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Student Candidate</th>
                <th className="py-3 px-4">Admitted Course</th>
                <th className="py-3 px-4">Batch Allocation</th>
                <th className="py-3 px-4">Date of Admission</th>
                <th className="py-3 px-4">Document Verification</th>
                <th className="py-3 px-4">Admission Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map(st => (
                <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-primary">{st.student_id}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-text-primary">{st.full_name}</p>
                    <p className="text-[10px] text-text-secondary">{st.email} • {st.phone}</p>
                  </td>
                  <td className="py-3 px-4 font-medium">{st.course_title}</td>
                  <td className="py-3 px-4 text-text-secondary font-mono">{st.batch_name || 'Assigned'}</td>
                  <td className="py-3 px-4">{formatDate(st.admission_date)}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Verified (3/3)
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <Badge status={st.admission_status || 'enrolled'} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/console/students/${st.id}`)}>
                      360° Profile <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal: New Admission Registration */}
      <Modal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        title="Candidate Admission Registration"
        description="Formal admission onboarding workflow with batch allocation and student ID generation."
      >
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <Input
            label="Candidate Full Name"
            required
            placeholder="e.g. Varun Shastry"
            value={form.full_name}
            onChange={e => setForm({ ...form, full_name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="varun@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Mobile Number"
              required
              placeholder="+91 98220 55667"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Select Course"
              options={courses.map(c => ({ label: `${c.title} (₹${c.fee_amount})`, value: c.id }))}
              value={form.course_id}
              onChange={e => setForm({ ...form, course_id: e.target.value })}
            />
            <Select
              label="Allocate Batch"
              options={batches.map(b => ({ label: `${b.name} (${b.timetable || ''})`, value: b.id }))}
              value={form.batch_id}
              onChange={e => setForm({ ...form, batch_id: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Highest Qualification"
              value={form.highest_education}
              onChange={e => setForm({ ...form, highest_education: e.target.value })}
            />
            <Input
              label="Admission Date"
              type="date"
              value={form.admission_date}
              onChange={e => setForm({ ...form, admission_date: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsRegisterModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Generate ID & Complete Enrollment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
