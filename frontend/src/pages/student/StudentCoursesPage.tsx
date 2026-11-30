import React, { useState, useEffect } from 'react';
import {
  getCourses,
  getModulesByCourseId,
  getStudents,
  getLessonProgress,
  markLessonComplete,
  subscribeToStore,
} from '../../services/store';
import { Course, CourseModule, Lesson } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import {
  BookOpen,
  PlayCircle,
  CheckCircle2,
  Circle,
  FileText,
  Clock,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Award,
} from 'lucide-react';

export const StudentCoursesPage: React.FC = () => {
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];
  const courses = getCourses();
  const course = courses.find((c) => c.id === currentStudent?.enrolledCourseId) || courses[0];

  const modules = course ? getModulesByCourseId(course.id) : [];
  const progressList = currentStudent ? getLessonProgress(currentStudent.id) : [];

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    'mod-1': true,
    'mod-2': true,
    'mod-3': true,
  });

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(
    modules[0]?.lessons[0] || null
  );

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isCompleted = (lessonId: string) => {
    return progressList.some((p) => p.lessonId === lessonId && p.isCompleted);
  };

  const handleToggleComplete = (lessonId: string) => {
    if (!currentStudent) return;
    const currentStatus = isCompleted(lessonId);
    markLessonComplete(currentStudent.id, lessonId, !currentStatus);
    toast.success(
      !currentStatus ? '🎉 Lesson marked as completed!' : 'Lesson marked as uncompleted'
    );
  };

  const allLessons = modules.flatMap((m) => m.lessons);
  const completedCount = allLessons.filter((l) => isCompleted(l.id)).length;
  const progressPct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Course Header */}
      <Card className="p-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 px-2.5 py-0.5 rounded text-blue-300">
              {course?.code} • {course?.category}
            </span>
            <h1 className="text-xl font-bold tracking-tight text-white">{course?.title}</h1>
            <p className="text-xs text-slate-300 max-w-2xl">{course?.description}</p>
          </div>

          <div className="flex items-center space-x-3 bg-white/10 p-3.5 rounded-xl border border-white/20 shrink-0">
            <div>
              <p className="text-[10px] text-slate-300 uppercase font-semibold">Your Course Progress</p>
              <p className="text-xl font-bold text-white mt-0.5">{progressPct}%</p>
              <span className="text-[10px] text-blue-200">{completedCount} of {allLessons.length} lessons completed</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Learning Hub: Video Player + Accordion Syllabus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Video Lecture Player */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="overflow-hidden">
            {activeLesson ? (
              <div className="space-y-4">
                {/* 16:9 Video Canvas */}
                <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center">
                  <iframe
                    className="w-full h-full"
                    src="https://www.youtube.com/embed/ahCwqrYqo9o?autoplay=0"
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-text-primary">{activeLesson.title}</h2>
                      <p className="text-xs text-text-secondary mt-0.5 flex items-center">
                        <Clock className="h-3.5 w-3.5 mr-1 text-slate-400" />
                        {activeLesson.durationMinutes} Minutes • HD Quality Lecture
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant={isCompleted(activeLesson.id) ? 'outline' : 'success'}
                      onClick={() => handleToggleComplete(activeLesson.id)}
                      className="text-xs"
                    >
                      {isCompleted(activeLesson.id) ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-1 text-emerald-600" />
                          Marked Completed
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Mark Lesson Complete
                        </>
                      )}
                    </Button>
                  </div>

                  {activeLesson.description && (
                    <div className="bg-slate-50 p-3 rounded-lg border border-border text-xs text-slate-700 leading-relaxed">
                      <strong>Key Concept Summary:</strong> {activeLesson.description}
                    </div>
                  )}

                  {activeLesson.materialsUrl && (
                    <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                      <span className="text-text-secondary">Official Lecture Materials & PDF:</span>
                      <a
                        href={activeLesson.materialsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline font-semibold flex items-center"
                      >
                        <FileText className="h-3.5 w-3.5 mr-1" />
                        Download Slide Deck (PDF)
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-xs text-text-secondary">
                Select a lesson from the curriculum to begin learning.
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Accordion Curriculum Syllabus */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            Curriculum Modules ({modules.length})
          </h3>

          <div className="space-y-3">
            {modules.map((mod) => {
              const isExpanded = !!expandedModules[mod.id];
              return (
                <Card key={mod.id} className="overflow-hidden">
                  <div
                    onClick={() => toggleModule(mod.id)}
                    className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors border-b border-border/70 select-none"
                  >
                    <div className="flex items-center space-x-2">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-text-secondary" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-text-secondary" />
                      )}
                      <div>
                        <h4 className="font-bold text-xs text-text-primary leading-tight">{mod.title}</h4>
                        <span className="text-[10px] text-text-secondary">{mod.durationHours} Hours • {mod.lessons.length} Lessons</span>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="divide-y divide-border/60">
                      {mod.lessons.map((les) => {
                        const completed = isCompleted(les.id);
                        const isCurrent = activeLesson?.id === les.id;
                        return (
                          <div
                            key={les.id}
                            onClick={() => setActiveLesson(les)}
                            className={`p-3 text-xs flex items-center justify-between cursor-pointer transition-colors ${isCurrent ? 'bg-primary-subtle text-primary font-bold' : 'hover:bg-slate-50 text-text-primary'}`}
                          >
                            <div className="flex items-center space-x-2.5">
                              {completed ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                              ) : (
                                <Circle className="h-4 w-4 text-slate-300 shrink-0" />
                              )}
                              <div>
                                <p className="text-[11px] leading-tight">{les.title}</p>
                                <span className="text-[10px] text-slate-400">{les.durationMinutes}m</span>
                              </div>
                            </div>

                            {isCurrent && (
                              <span className="text-[10px] uppercase font-bold text-primary bg-white px-1.5 py-0.5 rounded border border-blue-200">
                                Playing
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
