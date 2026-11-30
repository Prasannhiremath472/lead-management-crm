import React, { useState, useEffect } from 'react';
import {
  getCourses,
  addCourse,
  updateCourse,
  getModulesByCourseId,
  addModule,
  addLessonToModule,
  subscribeToStore,
} from '../../services/store';
import { Course, CourseModule } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency } from '../../lib/utils';
import { toast } from 'sonner';
import {
  BookOpen,
  Plus,
  Video,
  Clock,
  Layers,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  PlayCircle,
  FileText,
} from 'lucide-react';

export const CoursesPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    'mod-1': true,
    'mod-2': true,
  });

  // Modals
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [moduleModalOpen, setModuleModalOpen] = useState(false);
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [targetModuleId, setTargetModuleId] = useState('');

  // Course Form
  const [courseForm, setCourseForm] = useState({
    title: '',
    code: '',
    category: 'Technology',
    description: '',
    durationWeeks: 16,
    feeAmount: 50000,
    thumbnailUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600',
    isActive: true,
  });

  // Module & Lesson Form
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDesc, setModuleDesc] = useState('');

  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=ahCwqrYqo9o',
    durationMinutes: 45,
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const courses = getCourses();
  const currentCourse = selectedCourse || courses[0];
  const modules = currentCourse ? getModulesByCourseId(currentCourse.id) : [];

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.title || !courseForm.code) {
      toast.error('Title and code are required');
      return;
    }
    const created = addCourse(courseForm);
    toast.success('Course created successfully');
    setSelectedCourse(created);
    setCourseModalOpen(false);
  };

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCourse || !moduleTitle) return;
    addModule(currentCourse.id, moduleTitle, moduleDesc);
    toast.success('Module added to curriculum');
    setModuleModalOpen(false);
    setModuleTitle('');
    setModuleDesc('');
  };

  const handleCreateLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetModuleId || !lessonForm.title) return;
    addLessonToModule(targetModuleId, lessonForm);
    toast.success('Lesson published to module');
    setLessonModalOpen(false);
    setLessonForm({
      title: '',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=ahCwqrYqo9o',
      durationMinutes: 45,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Course & Curriculum Management</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Design accredited syllabi, structure learning modules, embed video lectures, and track course tuition fees.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setCourseForm({
              title: '',
              code: 'COURSE-' + Math.floor(100 + Math.random() * 900),
              category: 'Technology',
              description: '',
              durationWeeks: 16,
              feeAmount: 50000,
              thumbnailUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600',
              isActive: true,
            });
            setCourseModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Create New Course
        </Button>
      </div>

      {/* Course Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {courses.map((c) => {
          const isSelected = (currentCourse?.id === c.id);
          return (
            <Card
              key={c.id}
              onClick={() => setSelectedCourse(c)}
              className={`p-4 cursor-pointer transition-all border-2 ${isSelected ? 'border-primary shadow-subtle bg-blue-50/20' : 'border-border hover:border-slate-300'}`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-bold text-primary px-1.5 py-0.5 rounded bg-primary-subtle uppercase">
                    {c.code}
                  </span>
                  <StatusBadge status={c.isActive ? 'active' : 'dropped'} />
                </div>
                <h3 className="font-bold text-xs text-text-primary line-clamp-2">{c.title}</h3>
                <div className="flex items-center justify-between text-[11px] text-text-secondary pt-1">
                  <span>{c.durationWeeks} Weeks</span>
                  <span className="font-bold text-text-primary">{formatCurrency(c.feeAmount)}</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Selected Course Curriculum Detail */}
      {currentCourse && (
        <Card className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-text-primary">{currentCourse.title}</h2>
                <span className="text-xs text-text-secondary">({currentCourse.code})</span>
              </div>
              <p className="text-xs text-text-secondary mt-1 max-w-2xl">{currentCourse.description}</p>
            </div>

            <div className="flex items-center space-x-2">
              <Button size="sm" variant="outline" onClick={() => setModuleModalOpen(true)}>
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Module
              </Button>
            </div>
          </div>

          {/* Module List with Accordion */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
              Course Modules & Video Lessons ({modules.length} Modules)
            </h3>

            {modules.map((mod) => {
              const isExpanded = !!expandedModules[mod.id];
              return (
                <div key={mod.id} className="border border-border rounded-xl bg-slate-50/50 overflow-hidden">
                  {/* Module Accordion Header */}
                  <div
                    onClick={() => toggleModule(mod.id)}
                    className="flex items-center justify-between p-3.5 bg-slate-100/70 hover:bg-slate-100 cursor-pointer select-none transition-colors"
                  >
                    <div className="flex items-center space-x-2.5">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-text-secondary" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-text-secondary" />
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-text-primary">{mod.title}</h4>
                        {mod.description && (
                          <p className="text-[11px] text-text-secondary mt-0.5">{mod.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-[11px] text-text-secondary">
                        {mod.lessons.length} Lessons • {mod.durationHours} Hours
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTargetModuleId(mod.id);
                          setLessonModalOpen(true);
                        }}
                        className="h-6 text-[10px] px-2 bg-white"
                      >
                        <Plus className="h-2.5 w-2.5 mr-1" />
                        Add Lesson
                      </Button>
                    </div>
                  </div>

                  {/* Lessons list */}
                  {isExpanded && (
                    <div className="p-3 space-y-2 bg-white divide-y divide-border/60">
                      {mod.lessons.map((les) => (
                        <div key={les.id} className="pt-2 pb-2 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                          <div className="flex items-start space-x-2.5">
                            <PlayCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-text-primary">{les.title}</p>
                              {les.description && <p className="text-[11px] text-text-secondary">{les.description}</p>}
                            </div>
                          </div>

                          <div className="flex items-center space-x-3 text-text-secondary text-[11px]">
                            <span className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {les.durationMinutes}m
                            </span>
                            {les.videoUrl && (
                              <a
                                href={les.videoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary hover:underline font-medium"
                              >
                                Watch Video ↗
                              </a>
                            )}
                          </div>
                        </div>
                      ))}

                      {mod.lessons.length === 0 && (
                        <p className="text-xs text-text-secondary py-3 text-center">
                          No lessons added yet. Click "+ Add Lesson" to publish videos and notes.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {modules.length === 0 && (
              <div className="py-12 text-center text-xs text-text-secondary border border-dashed border-border rounded-xl">
                No modules created yet for this course. Click "+ Add Module" to construct the syllabus.
              </div>
            )}
          </div>
        </Card>
      )}

      {/* CREATE COURSE MODAL */}
      <Dialog open={courseModalOpen} onOpenChange={setCourseModalOpen} title="Create Course Specification" maxWidth="lg">
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Course Title"
              required
              value={courseForm.title}
              onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
              placeholder="e.g. Master in Generative AI & Next.js"
            />
            <Input
              label="Course Code"
              required
              value={courseForm.code}
              onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
              placeholder="GAI-501"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Category"
              value={courseForm.category}
              onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
            >
              <option value="Technology">Technology</option>
              <option value="Marketing">Marketing</option>
              <option value="Design">Design</option>
              <option value="Data">Data & AI</option>
            </Select>

            <Input
              label="Duration (Weeks)"
              type="number"
              value={courseForm.durationWeeks}
              onChange={(e) => setCourseForm({ ...courseForm, durationWeeks: Number(e.target.value) })}
            />

            <Input
              label="Standard Course Fee (₹)"
              type="number"
              value={courseForm.feeAmount}
              onChange={(e) => setCourseForm({ ...courseForm, feeAmount: Number(e.target.value) })}
            />
          </div>

          <Textarea
            label="Course Overview & Learning Outcomes"
            value={courseForm.description}
            onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
            placeholder="Comprehensive description of technologies, certifications, and industry projects covered..."
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Course</Button>
          </div>
        </form>
      </Dialog>

      {/* ADD MODULE MODAL */}
      <Dialog open={moduleModalOpen} onOpenChange={setModuleModalOpen} title="Add Curriculum Module" maxWidth="md">
        <form onSubmit={handleCreateModule} className="space-y-4">
          <Input
            label="Module Title"
            required
            value={moduleTitle}
            onChange={(e) => setModuleTitle(e.target.value)}
            placeholder="e.g. Module 4: Cloud Deployment & Dockerization"
          />
          <Textarea
            label="Module Description"
            value={moduleDesc}
            onChange={(e) => setModuleDesc(e.target.value)}
            placeholder="Summary of skills and concepts covered in this module..."
          />
          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setModuleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Module</Button>
          </div>
        </form>
      </Dialog>

      {/* ADD LESSON MODAL */}
      <Dialog open={lessonModalOpen} onOpenChange={setLessonModalOpen} title="Add Video Lesson & Material" maxWidth="md">
        <form onSubmit={handleCreateLesson} className="space-y-4">
          <Input
            label="Lesson Title"
            required
            value={lessonForm.title}
            onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
            placeholder="e.g. Building Resilient Microservices with Express"
          />
          <Input
            label="Video Lecture URL"
            value={lessonForm.videoUrl}
            onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=..."
          />
          <Input
            label="Duration (Minutes)"
            type="number"
            value={lessonForm.durationMinutes}
            onChange={(e) => setLessonForm({ ...lessonForm, durationMinutes: Number(e.target.value) })}
          />
          <Textarea
            label="Lesson Notes / Key Takeaways"
            value={lessonForm.description}
            onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
          />
          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setLessonModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Lesson</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
