import React, { useState } from 'react';
import {
  FileCheck,
  Plus,
  Calendar,
  Clock,
  Layers,
  Award,
  CheckCircle2,
  FileText,
  Upload,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Assignment } from '@/console/types';
import { formatDate } from '@/console/utils/formatters';

export function AssignmentsPage() {
  const { assignments, courses, batches, addAssignment } = useDataStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAsgForSubmissions, setSelectedAsgForSubmissions] = useState<Assignment | null>(null);

  const [form, setForm] = useState<Partial<Assignment>>({
    title: '',
    course_id: courses[0]?.id || '',
    batch_id: batches[0]?.id || '',
    description: '',
    total_marks: 100,
    due_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.course_id) return;
    addAssignment(form);
    setIsCreateModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Assignment & Project Evaluation</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Assign capstones and lab tasks, evaluate submissions, and publish faculty marks.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Create Assignment
        </Button>
      </div>

      {/* Grid of Assignments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {assignments.map(asg => (
          <Card key={asg.id} className="p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold text-primary">{asg.course_title}</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Total Marks: {asg.total_marks}
                </span>
              </div>

              <h3 className="font-bold text-base text-text-primary mt-2">{asg.title}</h3>
              <p className="text-xs text-text-secondary mt-1">{asg.description}</p>

              <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-border text-xs text-text-secondary">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-text-secondary/70" />
                  <span>Batch: {asg.batch_name || 'All Cohorts'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-text-secondary/70" />
                  <span>Due: <strong className="text-danger">{formatDate(asg.due_date)}</strong></span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border/60 flex items-center justify-between">
              <span className="text-xs text-text-secondary font-medium">
                Submissions: <strong>{asg.submissions_count || 18} received</strong>
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedAsgForSubmissions(asg)}
              >
                Evaluate Submissions
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal: Create Assignment */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Publish New Assignment"
        description="Set problem statement, allocate to student batches and set deadline."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Assignment Title"
            required
            placeholder="e.g. Supabase Edge Functions & Authentication"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Course"
              options={courses.map(c => ({ label: c.title, value: c.id }))}
              value={form.course_id}
              onChange={e => setForm({ ...form, course_id: e.target.value })}
            />
            <Select
              label="Target Batch"
              options={[
                { label: 'All Active Batches', value: '' },
                ...batches.map(b => ({ label: b.name, value: b.id })),
              ]}
              value={form.batch_id}
              onChange={e => setForm({ ...form, batch_id: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Total Marks"
              type="number"
              required
              value={form.total_marks}
              onChange={e => setForm({ ...form, total_marks: Number(e.target.value) })}
            />
            <Input
              label="Due Date"
              type="date"
              required
              value={form.due_date}
              onChange={e => setForm({ ...form, due_date: e.target.value })}
            />
          </div>
          <Input
            label="Detailed Task Instructions"
            required
            placeholder="Requirements, acceptance criteria, submission format (GitHub PR / Live Demo URL)."
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Submissions Review */}
      <Modal
        isOpen={Boolean(selectedAsgForSubmissions)}
        onClose={() => setSelectedAsgForSubmissions(null)}
        title={`Submissions: ${selectedAsgForSubmissions?.title}`}
        description="Student code repositories, demo links and grading matrix."
        size="lg"
      >
        <div className="space-y-4">
          <table className="w-full text-xs text-left">
            <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3">Submission Link</th>
                <th className="py-2.5 px-3">Submitted Date</th>
                <th className="py-2.5 px-3">Score</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {[
                { name: 'Rohan Mehta', code: 'STU-2026-001', repo: 'github.com/rohan/kanban-supabase', date: '25 Nov 2026', score: '48 / 50', status: 'evaluated' },
                { name: 'Vikramaditya Shinde', code: 'STU-2026-003', repo: 'github.com/vikram/flow-crm', date: '26 Nov 2026', score: '46 / 50', status: 'evaluated' },
                { name: 'Sneha Kulkarni', code: 'STU-2026-004', repo: 'figma.com/@sneha/design-tokens', date: '27 Nov 2026', score: '49 / 50', status: 'evaluated' },
              ].map((sub, i) => (
                <tr key={i}>
                  <td className="py-2.5 px-3 font-semibold text-text-primary">
                    {sub.name} <span className="font-mono text-text-secondary font-normal">({sub.code})</span>
                  </td>
                  <td className="py-2.5 px-3 text-primary font-mono text-[11px] underline">
                    {sub.repo}
                  </td>
                  <td className="py-2.5 px-3">{sub.date}</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-700">{sub.score}</td>
                  <td className="py-2.5 px-3">
                    <Badge status={sub.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-end pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setSelectedAsgForSubmissions(null)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
