import React from 'react';
import {
  getExaminations,
  getExamResults,
  getStudents,
  getCourses,
} from '../../services/store';
import { Card } from '../../components/ui/card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { GraduationCap, Award, Calendar, Clock, CheckCircle } from 'lucide-react';

export const StudentExaminationsPage: React.FC = () => {
  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];
  const courses = getCourses();
  const course = courses.find((c) => c.id === currentStudent?.enrolledCourseId);

  const examinations = getExaminations().filter((e) => e.courseId === course?.id);
  const results = getExamResults().filter((r) => r.studentId === currentStudent?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">Examinations & Academic Scores</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          View scheduled assessments, grading rubrics, published results, and faculty performance evaluation.
        </p>
      </div>

      <div className="space-y-4">
        {examinations.map((exam) => {
          const res = results.find((r) => r.examinationId === exam.id);

          return (
            <Card key={exam.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-sm text-text-primary">{exam.title}</h3>
                    {res ? (
                      <StatusBadge status={res.isPassed ? 'passed' : 'failed'} />
                    ) : (
                      <StatusBadge status={exam.isPublished ? 'upcoming' : 'scheduled'} />
                    )}
                  </div>
                  <p className="text-xs text-text-secondary max-w-2xl">{exam.instructions}</p>
                </div>

                <div className="text-right text-xs shrink-0">
                  <span className="font-bold text-primary text-base">
                    Passing: {exam.passingMarks}/{exam.totalMarks} Marks
                  </span>
                  <p className="text-text-secondary text-[11px] mt-0.5">
                    Date: {formatDate(exam.examDate)} • {exam.startTime} ({exam.durationMinutes} mins)
                  </p>
                </div>
              </div>

              {res ? (
                <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-800">Your Published Score</span>
                    <p className="text-lg font-bold text-emerald-700 mt-0.5">
                      {res.marksObtained} / {exam.totalMarks} ({res.percentage}%)
                    </p>
                    {res.remarks && <p className="text-[11px] text-emerald-800 mt-1">"{res.remarks}"</p>}
                  </div>
                  <div className="p-2.5 rounded-full bg-emerald-100 text-emerald-700">
                    <Award className="h-6 w-6" />
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 rounded-lg border border-border text-xs text-text-secondary flex items-center justify-between">
                  <span>Awaiting scheduled examination session.</span>
                  <span className="font-medium text-text-primary">Hall Ticket: Verified</span>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
