import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Calendar,
  Clock,
  Users,
  UserCheck,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Batch } from '@/console/types';
import { formatDate } from '@/console/utils/formatters';

export function BatchesPage() {
  const { batches, courses, staff, students, addBatch } = useDataStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedBatchForStudents, setSelectedBatchForStudents] = useState<Batch | null>(null);

  const [form, setForm] = useState<Partial<Batch>>({
    name: '',
    code: '',
    course_id: courses[0]?.id || '',
    faculty_id: staff.find(s => s.profile?.role === 'faculty')?.id || staff[0]?.id || '',
    start_date: new Date().toISOString().split('T')[0],
    timetable: 'Mon - Fri | 10:00 AM - 01:00 PM',
    capacity: 30,
    status: 'ongoing',
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.course_id) return;
    addBatch(form);
    setIsCreateModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Batch & Cohort Management</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Organize academic batches, schedule daily timetables, assign faculty and monitor cohort capacity.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Create Academic Batch
        </Button>
      </div>

      {/* Batches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {batches.map(batch => {
          const batchStudents = students.filter(s => s.enrolled_batch_id === batch.id);
          const occupancy = Math.round((batchStudents.length / batch.capacity) * 100);

          return (
            <Card key={batch.id} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-primary-50 text-primary border border-primary/20">
                    {batch.code}
                  </span>
                  <Badge status={batch.status} />
                </div>

                <h3 className="font-bold text-base text-text-primary mt-2">{batch.name}</h3>
                <p className="text-xs text-primary font-medium">{batch.course_title}</p>

                <div className="space-y-2 mt-4 text-xs text-text-secondary">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-text-secondary/70" />
                    <span>Faculty: <strong>{batch.faculty_name}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-text-secondary/70" />
                    <span>Timetable: {batch.timetable}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-text-secondary/70" />
                    <span>Commenced: {formatDate(batch.start_date)}</span>
                  </div>
                </div>

                {/* Capacity Progress Bar */}
                <div className="mt-4 pt-3 border-t border-border space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Enrollment Capacity</span>
                    <span className="font-bold text-text-primary">
                      {batchStudents.length} / {batch.capacity} Students ({occupancy}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        occupancy > 90 ? 'bg-danger' : occupancy > 60 ? 'bg-primary' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${Math.min(100, occupancy)}%` }}
                    />
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => setSelectedBatchForStudents(batch)}
              >
                <Users className="w-3.5 h-3.5 mr-1" /> View Enrolled Students ({batchStudents.length})
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Modal: Create Batch */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Academic Batch"
        description="Configure cohort schedule, timetable, and faculty allocation."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Batch Name"
            required
            placeholder="e.g. FSW Batch 26-B (Evening)"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Batch Code"
              required
              placeholder="e.g. FSW-26B"
              value={form.code}
              onChange={e => setForm({ ...form, code: e.target.value })}
            />
            <Input
              label="Seat Capacity"
              type="number"
              required
              value={form.capacity}
              onChange={e => setForm({ ...form, capacity: Number(e.target.value) })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Associated Course"
              options={courses.map(c => ({ label: c.title, value: c.id }))}
              value={form.course_id}
              onChange={e => setForm({ ...form, course_id: e.target.value })}
            />
            <Select
              label="Assign Faculty / Lead Trainer"
              options={staff.map(s => ({ label: s.profile?.full_name || s.staff_code, value: s.id }))}
              value={form.faculty_id}
              onChange={e => setForm({ ...form, faculty_id: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Commencement Date"
              type="date"
              required
              value={form.start_date}
              onChange={e => setForm({ ...form, start_date: e.target.value })}
            />
            <Input
              label="Timetable Schedule"
              required
              placeholder="Mon - Fri | 02:00 PM - 05:00 PM"
              value={form.timetable}
              onChange={e => setForm({ ...form, timetable: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm & Launch Batch
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: View Enrolled Students for Batch */}
      <Modal
        isOpen={Boolean(selectedBatchForStudents)}
        onClose={() => setSelectedBatchForStudents(null)}
        title={`Roster: ${selectedBatchForStudents?.name}`}
        description={`Enrolled learners in ${selectedBatchForStudents?.code}`}
        size="lg"
      >
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Student ID</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3">Fees Status</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students
                  .filter(s => s.enrolled_batch_id === selectedBatchForStudents?.id)
                  .map(st => (
                    <tr key={st.id}>
                      <td className="py-2.5 px-3 font-semibold text-text-primary">{st.full_name}</td>
                      <td className="py-2.5 px-3 font-mono font-medium text-primary">{st.student_id}</td>
                      <td className="py-2.5 px-3">{st.phone}</td>
                      <td className="py-2.5 px-3">
                        <Badge status={st.fees_status || 'pending'} />
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge status={st.status} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end pt-2 border-t border-border">
            <Button variant="secondary" onClick={() => setSelectedBatchForStudents(null)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
