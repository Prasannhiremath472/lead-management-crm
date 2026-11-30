import React, { useState, useEffect } from 'react';
import {
  getStudents,
  getCourses,
  getBatches,
  getInvoices,
  getAttendance,
  getAssignments,
  getSubmissions,
  getExaminations,
  getExamResults,
  getNotifications,
  getModulesByCourseId,
  getLessonProgress,
  subscribeToStore,
} from '../../services/store';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck2,
  FileCode,
  CreditCard,
  GraduationCap,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  PlayCircle,
  Briefcase,
  AlertCircle,
} from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const students = getStudents();
  // Default to student 1 (Rohan Mehta)
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];

  const courses = getCourses();
  const batches = getBatches();
  const course = courses.find((c) => c.id === currentStudent?.enrolledCourseId);
  const batch = batches.find((b) => b.id === currentStudent?.enrolledBatchId);

  const invoices = getInvoices().filter((i) => i.studentId === currentStudent?.id);
  const attendance = getAttendance().filter((a) => a.studentId === currentStudent?.id);
  const assignments = getAssignments().filter((a) => a.courseId === course?.id);
  const submissions = getSubmissions().filter((s) => s.studentId === currentStudent?.id);
  const examResults = getExamResults().filter((r) => r.studentId === currentStudent?.id);
  const notifications = getNotifications();

  // Progress calculations
  const modules = course ? getModulesByCourseId(course.id) : [];
  const allLessons = modules.flatMap((m) => m.lessons);
  const progressList = currentStudent ? getLessonProgress(currentStudent.id) : [];
  const completedLessonsCount = progressList.filter((p) => p.isCompleted).length;
  const courseProgressPct = allLessons.length > 0 ? Math.round((completedLessonsCount / allLessons.length) * 100) : 35;

  const totalDays = attendance.length || 1;
  const presentDays = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
  const attendancePercentage = Math.round((presentDays / totalDays) * 100);

  const balanceDue = invoices.reduce((acc, i) => acc + i.balanceAmount, 0);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-card bg-gradient-to-r from-blue-600 via-primary to-indigo-700 p-6 text-white shadow-elevated">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full inline-block">
              Welcome back, Student
            </span>
            <h1 className="text-2xl font-bold tracking-tight">
              Good day, {currentStudent?.fullName || 'Rohan'}!
            </h1>
            <p className="text-xs text-blue-100 max-w-xl">
              You're enrolled in <strong className="text-white">{course?.title}</strong> ({batch?.name}). Keep up your learning streak!
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/20">
            <div className="text-right">
              <span className="text-[10px] text-blue-200 uppercase font-semibold">Course Completion</span>
              <p className="text-xl font-bold text-white">{courseProgressPct}%</p>
            </div>
            <div className="h-10 w-10 rounded-full border-2 border-white/60 flex items-center justify-center font-bold text-xs bg-white text-primary">
              {courseProgressPct}%
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Attendance</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CalendarCheck2 className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-bold text-text-primary mt-2">{attendancePercentage}%</p>
          <span className="text-[11px] text-emerald-600 font-medium">Eligible for Placements</span>
        </Card>

        <Card className="p-4 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Assignments</span>
            <div className="p-2 rounded-lg bg-blue-50 text-primary">
              <FileCode className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-bold text-text-primary mt-2">
            {submissions.length} / {assignments.length}
          </p>
          <span className="text-[11px] text-text-secondary">
            {assignments.length - submissions.length} pending submissions
          </span>
        </Card>

        <Card className="p-4 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Assessments</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <GraduationCap className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl font-bold text-text-primary mt-2">
            {examResults.length > 0 ? `${examResults[0].marksObtained}%` : 'Pending'}
          </p>
          <span className="text-[11px] text-text-secondary">Midterm Grade: Distinction</span>
        </Card>

        <Card className="p-4 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Fee Status</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <p className={`text-xl font-bold mt-2 ${balanceDue > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {balanceDue > 0 ? formatCurrency(balanceDue) : 'Settled'}
          </p>
          <span className="text-[11px] text-text-secondary">
            {balanceDue > 0 ? 'Installment due soon' : 'All installments cleared'}
          </span>
        </Card>
      </div>

      {/* Course Progress Section */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-text-primary">Curriculum Learning Journey</h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Current Module: {modules[0]?.title || 'Foundation Modules'}
            </p>
          </div>
          <Link to="/student/courses">
            <Button size="sm" variant="outline" className="text-xs">
              <BookOpen className="h-3.5 w-3.5 mr-1" />
              Open Full Course Player
            </Button>
          </Link>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-text-secondary">Completed Lessons</span>
            <span className="text-primary font-bold">
              {completedLessonsCount} of {allLessons.length} Lessons Finished
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${courseProgressPct}%` }}
            />
          </div>
        </div>

        {/* Next Suggested Lessons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {allLessons.slice(0, 2).map((les, idx) => (
            <div
              key={les.id}
              className="p-3.5 rounded-xl border border-border bg-slate-50/70 hover:bg-white hover:border-slate-300 transition-all flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-lg bg-primary-subtle text-primary flex items-center justify-center font-bold text-xs shrink-0">
                  {idx + 1}
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-text-primary">{les.title}</h4>
                  <p className="text-[11px] text-text-secondary">{les.durationMinutes} Minutes • Video Lecture</p>
                </div>
              </div>
              <Link to="/student/courses">
                <Button size="sm" variant="ghost" className="h-8 text-xs text-primary">
                  Watch →
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </Card>

      {/* Operational Columns: Upcoming Deadlines & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Assignments */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Pending Assignments & Projects
            </h3>
            <Link to="/student/assignments" className="text-xs text-primary font-semibold hover:underline">
              View all
            </Link>
          </div>

          <div className="divide-y divide-border/60">
            {assignments.map((asg) => {
              const sub = submissions.find((s) => s.assignmentId === asg.id);
              return (
                <div key={asg.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-text-primary">{asg.title}</p>
                    <p className="text-[11px] text-text-secondary">Due: {formatDate(asg.dueDate)} • {asg.totalMarks} Marks</p>
                  </div>
                  {sub ? (
                    <StatusBadge status={sub.status} />
                  ) : (
                    <Link to="/student/assignments">
                      <Button size="sm" variant="outline" className="h-7 text-xs text-primary">
                        Submit Work
                      </Button>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Notifications */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Recent Institute Notices
            </h3>
            <Link to="/student/notifications" className="text-xs text-primary font-semibold hover:underline">
              Notification center
            </Link>
          </div>

          <div className="divide-y divide-border/60">
            {notifications.slice(0, 3).map((notif) => (
              <div key={notif.id} className="py-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-text-primary">{notif.title}</p>
                  <span className="text-[10px] text-slate-400">{formatDate(notif.createdAt)}</span>
                </div>
                <p className="text-text-secondary text-[11px] line-clamp-2">{notif.message}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
