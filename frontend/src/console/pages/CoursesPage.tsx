import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Clock,
  DollarSign,
  FileText,
  Layers,
  Edit,
  Trash2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Course } from '@/console/types';
import { formatCurrency } from '@/console/utils/formatters';

export function CoursesPage() {
  const { courses, addCourse, students } = useDataStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(courses[0]?.id || null);

  const [form, setForm] = useState<Partial<Course>>({
    title: '',
    code: '',
    category: 'Technology',
    description: '',
    duration_weeks: 16,
    fee_amount: 50000,
    thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600',
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.fee_amount) return;
    addCourse(form);
    setIsCreateModalOpen(false);
    setForm({
      title: '',
      code: '',
      category: 'Technology',
      description: '',
      duration_weeks: 16,
      fee_amount: 50000,
      thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Course & Curriculum Management</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Define institutional programs, syllabus modules, learning milestones and fee structures.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Add New Course
        </Button>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map(course => {
          const enrolledCount = students.filter(s => s.enrolled_course_id === course.id).length;
          const isExpanded = expandedCourseId === course.id;

          return (
            <Card key={course.id} className="p-0 overflow-hidden flex flex-col justify-between">
              <div>
                <div className="h-36 relative overflow-hidden bg-slate-900">
                  <img
                    src={course.thumbnail_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600'}
                    alt={course.title}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-primary shadow-xs">
                      {course.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-900/80 text-white">
                      {course.code}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <span className="px-3 py-1 rounded-lg text-xs font-bold bg-primary text-white shadow-sm">
                      {formatCurrency(course.fee_amount)}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="font-bold text-base text-text-primary">{course.title}</h3>
                  <p className="text-xs text-text-secondary line-clamp-2">{course.description}</p>

                  <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-border">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-text-secondary" />
                      <span>{course.duration_weeks} Weeks Duration</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-text-secondary" />
                      <span>{enrolledCount} Students Enrolled</span>
                    </div>
                  </div>

                  {/* Modules Accordion */}
                  {course.modules && course.modules.length > 0 && (
                    <div className="pt-2">
                      <button
                        onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                        className="w-full flex items-center justify-between text-xs font-semibold text-primary hover:underline py-1"
                      >
                        <span>Syllabus Modules ({course.modules.length})</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      {isExpanded && (
                        <div className="space-y-2 mt-2 pt-2 border-t border-border/60">
                          {course.modules.map(m => (
                            <div key={m.id} className="p-2.5 rounded-lg bg-background border border-border text-xs">
                              <p className="font-semibold text-text-primary">{m.title}</p>
                              <p className="text-[11px] text-text-secondary mt-0.5">{m.description}</p>
                              <span className="text-[10px] text-primary font-medium mt-1 inline-block">
                                Estimated {m.duration_hours} Training Hours
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-border bg-background/50 flex items-center justify-between">
                <span className="text-xs text-text-secondary font-medium">Status: Active Course</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => alert(`Curriculum syllabus for ${course.code} is available for students.`)}>
                    <FileText className="w-3.5 h-3.5 mr-1" /> View Syllabus
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Modal: Create Course */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add New Program / Course"
        description="Register an educational program with curriculum details and tuition pricing."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Course Title"
            required
            placeholder="e.g. Cloud Computing & DevOps Architecture"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Course Code"
              required
              placeholder="e.g. CCD-501"
              value={form.code}
              onChange={e => setForm({ ...form, code: e.target.value })}
            />
            <Select
              label="Category"
              options={[
                { label: 'Technology', value: 'Technology' },
                { label: 'Marketing', value: 'Marketing' },
                { label: 'Design', value: 'Design' },
                { label: 'Data Science', value: 'Data Science' },
                { label: 'Business', value: 'Business' },
              ]}
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Duration (in Weeks)"
              type="number"
              required
              value={form.duration_weeks}
              onChange={e => setForm({ ...form, duration_weeks: Number(e.target.value) })}
            />
            <Input
              label="Fee Amount (₹ INR)"
              type="number"
              required
              value={form.fee_amount}
              onChange={e => setForm({ ...form, fee_amount: Number(e.target.value) })}
            />
          </div>
          <Input
            label="Program Description"
            placeholder="Overview of tools, topics, prerequisites, and learning outcomes."
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Program
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
