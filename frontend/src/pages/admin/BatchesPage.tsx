import React, { useState, useEffect } from 'react';
import {
  getBatches,
  getCourses,
  getStaff,
  getStudents,
  addBatch,
  updateBatch,
  updateStudent,
  subscribeToStore,
} from '../../services/store';
import { Batch, Student } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import {
  CalendarDays,
  Plus,
  Users,
  Clock,
  ArrowRightLeft,
  Calendar,
  CheckCircle,
} from 'lucide-react';

export const BatchesPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedStudentForTransfer, setSelectedStudentForTransfer] = useState<Student | null>(null);
  const [targetBatchId, setTargetBatchId] = useState('');

  const [batchForm, setBatchForm] = useState({
    name: '',
    code: 'BAT-2026-',
    courseId: '',
    facultyId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    timetable: 'Mon - Fri | 10:00 AM - 01:00 PM',
    capacity: 30,
    status: 'ongoing' as const,
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const batches = getBatches();
  const courses = getCourses();
  const staff = getStaff().filter((s) => s.role === 'faculty' || s.role === 'super_admin');
  const students = getStudents();

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchForm.name || !batchForm.courseId) {
      toast.error('Batch name and course are required');
      return;
    }
    addBatch(batchForm);
    toast.success('Cohort batch scheduled successfully');
    setAddModalOpen(false);
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForTransfer || !targetBatchId) return;

    updateStudent(selectedStudentForTransfer.id, {
      enrolledBatchId: targetBatchId,
    });

    const target = batches.find((b) => b.id === targetBatchId);
    toast.success(`Transferred ${selectedStudentForTransfer.fullName} to batch: ${target?.name}`);
    setTransferModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Batch & Cohort Management</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Organize student cohorts, schedule class timetables, assign trainers, and manage batch transfers.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setBatchForm({
              name: '',
              code: 'BAT-' + Math.floor(100 + Math.random() * 900),
              courseId: courses[0]?.id || '',
              facultyId: staff[0]?.id || '',
              startDate: new Date().toISOString().split('T')[0],
              endDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              timetable: 'Mon - Fri | 09:30 AM - 12:30 PM',
              capacity: 30,
              status: 'ongoing',
            });
            setAddModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Create New Batch
        </Button>
      </div>

      {/* Batches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {batches.map((batch) => {
          const course = courses.find((c) => c.id === batch.courseId);
          const faculty = staff.find((s) => s.id === batch.facultyId);
          const enrolledStudents = students.filter((s) => s.enrolledBatchId === batch.id);

          return (
            <Card key={batch.id} className="p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-primary px-1.5 py-0.5 rounded bg-primary-subtle uppercase">
                      {batch.code}
                    </span>
                    <h3 className="font-bold text-sm text-text-primary mt-1">{batch.name}</h3>
                  </div>
                  <StatusBadge status={batch.status} />
                </div>

                <div className="space-y-1.5 text-xs text-text-secondary border-t border-border pt-3">
                  <p>
                    <strong className="text-text-primary">Course:</strong> {course?.title || '—'}
                  </p>
                  <p>
                    <strong className="text-text-primary">Trainer:</strong> {faculty?.fullName || 'Assigned Faculty'}
                  </p>
                  <p className="flex items-center">
                    <Clock className="h-3.5 w-3.5 mr-1 text-slate-400" />
                    {batch.timetable}
                  </p>
                  <p className="flex items-center">
                    <Calendar className="h-3.5 w-3.5 mr-1 text-slate-400" />
                    {formatDate(batch.startDate)} → {formatDate(batch.endDate)}
                  </p>
                </div>

                {/* Capacity progress */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-text-secondary">Enrolled Capacity</span>
                    <span className="font-bold text-text-primary">
                      {enrolledStudents.length} / {batch.capacity} Students
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${Math.min(100, (enrolledStudents.length / batch.capacity) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Enrolled Students Quick List */}
              <div className="border-t border-border pt-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">Enrolled Roster</span>
                  <span className="text-[11px] text-text-secondary">{enrolledStudents.length} candidates</span>
                </div>

                <div className="max-h-36 overflow-y-auto divide-y divide-border/60">
                  {enrolledStudents.map((s) => (
                    <div key={s.id} className="py-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-text-primary truncate max-w-[140px]">{s.fullName}</span>
                      <button
                        onClick={() => {
                          setSelectedStudentForTransfer(s);
                          setTargetBatchId(batches.find((b) => b.id !== batch.id)?.id || '');
                          setTransferModalOpen(true);
                        }}
                        className="text-[10px] text-primary hover:underline flex items-center"
                        title="Transfer to different batch"
                      >
                        <ArrowRightLeft className="h-2.5 w-2.5 mr-1" />
                        Transfer
                      </button>
                    </div>
                  ))}
                  {enrolledStudents.length === 0 && (
                    <p className="text-[11px] text-slate-400 py-2 text-center">No students enrolled yet</p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* CREATE BATCH MODAL */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen} title="Schedule New Batch" maxWidth="md">
        <form onSubmit={handleCreateBatch} className="space-y-4">
          <Input
            label="Batch Name"
            required
            value={batchForm.name}
            onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
            placeholder="e.g. FSW Evening Batch 2026-B"
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Assigned Course"
              required
              value={batchForm.courseId}
              onChange={(e) => setBatchForm({ ...batchForm, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>

            <Select
              label="Lead Trainer / Faculty"
              value={batchForm.facultyId}
              onChange={(e) => setBatchForm({ ...batchForm, facultyId: e.target.value })}
            >
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.designation})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              required
              value={batchForm.startDate}
              onChange={(e) => setBatchForm({ ...batchForm, startDate: e.target.value })}
            />
            <Input
              label="Estimated End Date"
              type="date"
              value={batchForm.endDate}
              onChange={(e) => setBatchForm({ ...batchForm, endDate: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Timetable Schedule"
              value={batchForm.timetable}
              onChange={(e) => setBatchForm({ ...batchForm, timetable: e.target.value })}
              placeholder="Mon-Fri 09:30 AM - 12:30 PM"
            />
            <Input
              label="Max Student Capacity"
              type="number"
              value={batchForm.capacity}
              onChange={(e) => setBatchForm({ ...batchForm, capacity: Number(e.target.value) })}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Cohort Batch</Button>
          </div>
        </form>
      </Dialog>

      {/* TRANSFER STUDENT MODAL */}
      <Dialog
        open={transferModalOpen}
        onOpenChange={setTransferModalOpen}
        title={`Transfer ${selectedStudentForTransfer?.fullName} to Another Batch`}
        maxWidth="sm"
      >
        <form onSubmit={handleTransfer} className="space-y-4">
          <Select
            label="Target Batch"
            value={targetBatchId}
            onChange={(e) => setTargetBatchId(e.target.value)}
          >
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.timetable})
              </option>
            ))}
          </Select>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setTransferModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Confirm Transfer</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
