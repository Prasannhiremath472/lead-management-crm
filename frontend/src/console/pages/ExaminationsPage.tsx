import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Calendar,
  Clock,
  Award,
  CheckCircle2,
  FileSpreadsheet,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Examination } from '@/console/types';
import { formatDate } from '@/console/utils/formatters';

export function ExaminationsPage() {
  const { examinations, courses, batches, students, addExamination } = useDataStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedExamForResults, setSelectedExamForResults] = useState<Examination | null>(null);

  const [form, setForm] = useState<Partial<Examination>>({
    title: '',
    course_id: courses[0]?.id || '',
    batch_id: batches[0]?.id || '',
    exam_date: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    start_time: '10:00 AM',
    duration_minutes: 90,
    total_marks: 100,
    passing_marks: 40,
    instructions: 'Comprehensive practical and multiple choice assessment.',
    is_published: true,
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.course_id) return;
    addExamination(form);
    setIsCreateModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Examinations & Certifications Desk</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Schedule formal examinations, set passing cutoffs, verify score sheets and publish final results.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Schedule Examination
        </Button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {examinations.map(exam => (
          <Card key={exam.id} className="p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold text-primary">{exam.course_title}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Published
                </span>
              </div>

              <h3 className="font-bold text-base text-text-primary mt-2">{exam.title}</h3>
              <p className="text-xs text-text-secondary mt-1">{exam.instructions}</p>

              <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-border text-xs text-text-secondary">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-text-secondary/70" />
                  <span>Date: <strong>{formatDate(exam.exam_date)}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-text-secondary/70" />
                  <span>Time: {exam.start_time} ({exam.duration_minutes}m)</span>
                </div>
                <div>
                  <span>Total Marks: <strong>{exam.total_marks}</strong></span>
                </div>
                <div>
                  <span>Passing Cutoff: <strong className="text-emerald-700">{exam.passing_marks} marks</strong></span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border/60 flex items-center justify-between">
              <span className="text-xs text-text-secondary font-mono">Cohort: {exam.batch_name || 'All Batches'}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedExamForResults(exam)}
              >
                <Award className="w-3.5 h-3.5 mr-1" /> View Results Sheet
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal: Create Examination */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Schedule Official Examination"
        description="Configure exam duration, marks distribution and passing threshold."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Examination Title"
            required
            placeholder="e.g. End-Term React & Cloud Infrastructure Assessment"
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
              label="Batch"
              options={[
                { label: 'All Active Batches', value: '' },
                ...batches.map(b => ({ label: b.name, value: b.id })),
              ]}
              value={form.batch_id}
              onChange={e => setForm({ ...form, batch_id: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Exam Date"
              type="date"
              required
              value={form.exam_date}
              onChange={e => setForm({ ...form, exam_date: e.target.value })}
            />
            <Input
              label="Start Time"
              placeholder="10:00 AM"
              value={form.start_time}
              onChange={e => setForm({ ...form, start_time: e.target.value })}
            />
            <Input
              label="Duration (mins)"
              type="number"
              value={form.duration_minutes}
              onChange={e => setForm({ ...form, duration_minutes: Number(e.target.value) })}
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
              label="Passing Marks"
              type="number"
              required
              value={form.passing_marks}
              onChange={e => setForm({ ...form, passing_marks: Number(e.target.value) })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Schedule Exam
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: View Results */}
      <Modal
        isOpen={Boolean(selectedExamForResults)}
        onClose={() => setSelectedExamForResults(null)}
        title={`Results Sheet: ${selectedExamForResults?.title}`}
        description="Official student score sheet and distinction status."
        size="lg"
      >
        <div className="space-y-4">
          <table className="w-full text-xs text-left">
            <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">Student ID</th>
                <th className="py-2.5 px-3">Marks Obtained</th>
                <th className="py-2.5 px-3">Percentage</th>
                <th className="py-2.5 px-3">Result Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {[
                { name: 'Rohan Mehta', code: 'STU-2026-001', score: 92, max: 100, pass: true },
                { name: 'Vikramaditya Shinde', code: 'STU-2026-003', score: 88, max: 100, pass: true },
                { name: 'Sneha Kulkarni', code: 'STU-2026-004', score: 95, max: 100, pass: true },
                { name: 'Tanmay Gaikwad', code: 'STU-2026-005', score: 78, max: 100, pass: true },
              ].map((res, i) => (
                <tr key={i}>
                  <td className="py-2.5 px-3 font-semibold text-text-primary">{res.name}</td>
                  <td className="py-2.5 px-3 font-mono font-medium text-primary">{res.code}</td>
                  <td className="py-2.5 px-3 font-bold">{res.score} / {res.max}</td>
                  <td className="py-2.5 px-3 text-primary font-medium">{res.score}%</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      PASSED (DISTINCTION)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-end pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setSelectedExamForResults(null)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
