import React, { useState, useEffect } from 'react';
import {
  getExaminations,
  getExamResults,
  getCourses,
  getBatches,
  getStudents,
  addExamination,
  recordExamResult,
  subscribeToStore,
} from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import {
  FileCheck2,
  Plus,
  Award,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';

export const ExaminationsPage: React.FC = () => {
  const [, setTick] = useState(0);

  const examinations = getExaminations();
  const examResults = getExamResults();
  const courses = getCourses();
  const batches = getBatches();
  const students = getStudents();

  const [selectedExamId, setSelectedExamId] = useState(examinations[0]?.id || '');

  // Modals
  const [createExamModalOpen, setCreateExamModalOpen] = useState(false);
  const [scoreModalOpen, setScoreModalOpen] = useState(false);
  const [selectedStudentForScore, setSelectedStudentForScore] = useState<string>('');

  // Exam Form
  const [examForm, setExamForm] = useState({
    title: '',
    courseId: courses[0]?.id || '',
    batchId: batches[0]?.id || '',
    examDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: '10:00 AM',
    durationMinutes: 90,
    totalMarks: 100,
    passingMarks: 40,
    instructions: 'Multiple choice theory and practical programming assessment.',
    isPublished: true,
  });

  // Score Form
  const [scoreForm, setScoreForm] = useState({
    marksObtained: 85,
    remarks: 'Grade A. Well done on practical test.',
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.title) {
      toast.error('Exam title is required');
      return;
    }
    const created = addExamination(examForm);
    toast.success('Examination scheduled successfully');
    setSelectedExamId(created.id);
    setCreateExamModalOpen(false);
  };

  const handleRecordScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForScore) return;

    recordExamResult({
      examinationId: selectedExamId,
      studentId: selectedStudentForScore,
      marksObtained: Number(scoreForm.marksObtained),
      remarks: scoreForm.remarks,
    });

    toast.success('Student examination score recorded');
    setScoreModalOpen(false);
  };

  const currentExam = examinations.find((e) => e.id === selectedExamId) || examinations[0];
  const currentBatch = batches.find((b) => b.id === currentExam?.batchId);
  const enrolledStudents = currentBatch
    ? students.filter((s) => s.enrolledBatchId === currentBatch.id)
    : students;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Examination & Assessment Results</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Schedule midterm evaluations, capstone juries, publish scores, and generate academic performance reports.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setExamForm({
              title: '',
              courseId: courses[0]?.id || '',
              batchId: batches[0]?.id || '',
              examDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              startTime: '10:00 AM',
              durationMinutes: 90,
              totalMarks: 100,
              passingMarks: 40,
              instructions: 'Theory & practical coding questions.',
              isPublished: true,
            });
            setCreateExamModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Schedule Examination
        </Button>
      </div>

      {/* Exam selector cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {examinations.map((exam) => {
          const isSelected = exam.id === currentExam?.id;
          return (
            <Card
              key={exam.id}
              onClick={() => setSelectedExamId(exam.id)}
              className={`p-4 cursor-pointer transition-all border-2 ${isSelected ? 'border-primary shadow-subtle bg-blue-50/20' : 'border-border hover:border-slate-300'}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-text-secondary uppercase">
                    {formatDate(exam.examDate)}
                  </span>
                  <StatusBadge status={exam.isPublished ? 'published' : 'upcoming'} />
                </div>
                <h3 className="font-bold text-xs text-text-primary line-clamp-2">{exam.title}</h3>
                <div className="flex items-center justify-between text-[11px] text-text-secondary pt-1 border-t border-border">
                  <span>Pass: {exam.passingMarks}/{exam.totalMarks}</span>
                  <span className="font-semibold text-primary">{exam.durationMinutes} mins</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Selected Exam Roster & Grading Table */}
      {currentExam && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-sm font-bold text-text-primary">{currentExam.title}</h2>
              <p className="text-xs text-text-secondary mt-0.5">{currentExam.instructions}</p>
            </div>
            <div className="text-right text-xs">
              <span className="font-bold text-primary text-sm">
                Total: {currentExam.totalMarks} Marks (Passing: {currentExam.passingMarks})
              </span>
              <p className="text-text-secondary text-[11px]">
                Date: {formatDate(currentExam.examDate)} • {currentExam.startTime}
              </p>
            </div>
          </div>

          <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            Student Assessment Scores & Pass/Fail Status
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Student ID</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Marks Obtained</th>
                  <th className="py-2.5 px-3">Percentage</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">Faculty Remarks</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {enrolledStudents.map((student) => {
                  const res = examResults.find(
                    (r) => r.examinationId === currentExam.id && r.studentId === student.id
                  );
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono font-semibold text-primary">{student.studentId}</td>
                      <td className="py-2.5 px-3 font-bold text-text-primary">{student.fullName}</td>
                      <td className="py-2.5 px-3 font-bold text-text-primary">
                        {res ? `${res.marksObtained} / ${currentExam.totalMarks}` : '—'}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-text-secondary">
                        {res ? `${res.percentage}%` : '—'}
                      </td>
                      <td className="py-2.5 px-3">
                        {res ? (
                          <StatusBadge status={res.isPassed ? 'passed' : 'failed'} />
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-text-secondary text-[11px]">
                        {res?.remarks || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-primary border-primary/30"
                          onClick={() => {
                            setSelectedStudentForScore(student.id);
                            setScoreForm({
                              marksObtained: res?.marksObtained || 85,
                              remarks: res?.remarks || 'Good analytical and coding approach.',
                            });
                            setScoreModalOpen(true);
                          }}
                        >
                          Record / Edit Score
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* CREATE EXAM MODAL */}
      <Dialog open={createExamModalOpen} onOpenChange={setCreateExamModalOpen} title="Schedule Examination" maxWidth="md">
        <form onSubmit={handleCreateExam} className="space-y-4">
          <Input
            label="Examination Title"
            required
            value={examForm.title}
            onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
            placeholder="e.g. End-Term Full-Stack Practical Evaluation"
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Course"
              value={examForm.courseId}
              onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>

            <Select
              label="Target Batch"
              value={examForm.batchId}
              onChange={(e) => setExamForm({ ...examForm, batchId: e.target.value })}
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Date"
              type="date"
              value={examForm.examDate}
              onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })}
            />
            <Input
              label="Start Time"
              value={examForm.startTime}
              onChange={(e) => setExamForm({ ...examForm, startTime: e.target.value })}
              placeholder="10:00 AM"
            />
            <Input
              label="Duration (Mins)"
              type="number"
              value={examForm.durationMinutes}
              onChange={(e) => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Total Marks"
              type="number"
              value={examForm.totalMarks}
              onChange={(e) => setExamForm({ ...examForm, totalMarks: Number(e.target.value) })}
            />
            <Input
              label="Passing Marks"
              type="number"
              value={examForm.passingMarks}
              onChange={(e) => setExamForm({ ...examForm, passingMarks: Number(e.target.value) })}
            />
          </div>

          <Textarea
            label="Instructions for Candidates"
            value={examForm.instructions}
            onChange={(e) => setExamForm({ ...examForm, instructions: e.target.value })}
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setCreateExamModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Examination</Button>
          </div>
        </form>
      </Dialog>

      {/* RECORD SCORE MODAL */}
      <Dialog open={scoreModalOpen} onOpenChange={setScoreModalOpen} title="Record Examination Score" maxWidth="sm">
        <form onSubmit={handleRecordScore} className="space-y-4">
          <Input
            label={`Marks Obtained (Out of ${currentExam?.totalMarks})`}
            type="number"
            required
            min={0}
            max={currentExam?.totalMarks || 100}
            value={scoreForm.marksObtained}
            onChange={(e) => setScoreForm({ ...scoreForm, marksObtained: Number(e.target.value) })}
          />

          <Textarea
            label="Faculty Remarks & Performance Notes"
            value={scoreForm.remarks}
            onChange={(e) => setScoreForm({ ...scoreForm, remarks: e.target.value })}
            placeholder="e.g. Grade A+. Excellent performance on algorithm questions."
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setScoreModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Score
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
