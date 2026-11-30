import React, { useState, useEffect } from 'react';
import {
  getAssignments,
  getSubmissions,
  getCourses,
  getBatches,
  getStudents,
  addAssignment,
  evaluateSubmission,
  subscribeToStore,
} from '../../services/store';
import { Assignment, AssignmentSubmission } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import {
  FileCode,
  Plus,
  CheckCircle,
  ExternalLink,
  Clock,
  Award,
  Calendar,
} from 'lucide-react';

export const AssignmentsPage: React.FC = () => {
  const [, setTick] = useState(0);

  const assignments = getAssignments();
  const submissions = getSubmissions();
  const courses = getCourses();
  const batches = getBatches();
  const students = getStudents();

  // Selected assignment for view
  const [selectedAsgId, setSelectedAsgId] = useState(assignments[0]?.id || '');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [evaluateModalOpen, setEvaluateModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<AssignmentSubmission | null>(null);

  // Assignment form
  const [asgForm, setAsgForm] = useState({
    title: '',
    courseId: courses[0]?.id || '',
    batchId: batches[0]?.id || '',
    description: '',
    totalMarks: 100,
    assignedDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    attachmentUrl: '',
    createdBy: 'Prof. Sameer Joshi',
  });

  // Evaluation form
  const [evalMarks, setEvalMarks] = useState(85);
  const [evalFeedback, setEvalFeedback] = useState('Excellent work!');

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgForm.title || !asgForm.description) {
      toast.error('Title and description are required');
      return;
    }
    const created = addAssignment(asgForm);
    toast.success('Assignment created and published to students');
    setSelectedAsgId(created.id);
    setCreateModalOpen(false);
  };

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;
    evaluateSubmission(selectedSubmission.id, Number(evalMarks), evalFeedback);
    toast.success('Student submission evaluated and graded');
    setEvaluateModalOpen(false);
  };

  const currentAsg = assignments.find((a) => a.id === selectedAsgId) || assignments[0];
  const currentSubmissions = submissions.filter((s) => s.assignmentId === currentAsg?.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Assignment & Project Evaluation</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Publish coding projects, review student repository submissions, and record faculty grades and remarks.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setAsgForm({
              title: '',
              courseId: courses[0]?.id || '',
              batchId: batches[0]?.id || '',
              description: '',
              totalMarks: 100,
              assignedDate: new Date().toISOString().split('T')[0],
              dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              attachmentUrl: '',
              createdBy: 'Prof. Sameer Joshi',
            });
            setCreateModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Create New Assignment
        </Button>
      </div>

      {/* Assignment selector cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {assignments.map((asg) => {
          const isSelected = asg.id === currentAsg?.id;
          const subCount = submissions.filter((s) => s.assignmentId === asg.id).length;
          return (
            <Card
              key={asg.id}
              onClick={() => setSelectedAsgId(asg.id)}
              className={`p-4 cursor-pointer transition-all border-2 ${isSelected ? 'border-primary shadow-subtle bg-blue-50/20' : 'border-border hover:border-slate-300'}`}
            >
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-text-secondary uppercase">
                  Due: {formatDate(asg.dueDate)}
                </span>
                <h3 className="font-bold text-xs text-text-primary line-clamp-2">{asg.title}</h3>
                <div className="flex items-center justify-between text-[11px] text-text-secondary pt-1 border-t border-border">
                  <span>Total: {asg.totalMarks} Marks</span>
                  <span className="font-semibold text-primary">{subCount} Submissions</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Selected Assignment Submissions Table */}
      {currentAsg && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-sm font-bold text-text-primary">{currentAsg.title}</h2>
              <p className="text-xs text-text-secondary mt-0.5">{currentAsg.description}</p>
            </div>
            <div className="text-right text-xs">
              <span className="font-bold text-primary text-sm">{currentAsg.totalMarks} Marks</span>
              <p className="text-text-secondary text-[11px]">Due: {formatDate(currentAsg.dueDate)}</p>
            </div>
          </div>

          <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            Student Submissions ({currentSubmissions.length})
          </h3>

          <div className="divide-y divide-border/60">
            {currentSubmissions.map((sub) => {
              const student = students.find((s) => s.id === sub.studentId);
              return (
                <div key={sub.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-text-primary">{student?.fullName || 'Student'}</p>
                    <p className="text-[11px] text-text-secondary">
                      File: {sub.fileName} • Submitted: {formatDate(sub.submittedAt)}
                    </p>
                    <a
                      href={sub.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline text-[11px] inline-flex items-center mt-1 font-medium"
                    >
                      View Submission Link ↗
                    </a>
                    {sub.feedback && (
                      <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded mt-1 border border-border">
                        <strong>Faculty Remarks:</strong> {sub.feedback}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <span className="font-bold text-primary text-sm">{sub.marksObtained ?? '—'}/100</span>
                      <StatusBadge status={sub.status} />
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs text-primary border-primary/30"
                      onClick={() => {
                        setSelectedSubmission(sub);
                        setEvalMarks(sub.marksObtained || 90);
                        setEvalFeedback(sub.feedback || 'Great implementation of state hooks and error boundary.');
                        setEvaluateModalOpen(true);
                      }}
                    >
                      <Award className="h-3.5 w-3.5 mr-1" />
                      Evaluate & Grade
                    </Button>
                  </div>
                </div>
              );
            })}

            {currentSubmissions.length === 0 && (
              <p className="text-xs text-text-secondary py-8 text-center">
                No submissions received yet for this assignment.
              </p>
            )}
          </div>
        </Card>
      )}

      {/* CREATE ASSIGNMENT MODAL */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen} title="Publish New Assignment" maxWidth="lg">
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <Input
            label="Assignment Title"
            required
            value={asgForm.title}
            onChange={(e) => setAsgForm({ ...asgForm, title: e.target.value })}
            placeholder="e.g. Capstone 1: Enterprise Micro-Frontend Architecture"
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Course"
              value={asgForm.courseId}
              onChange={(e) => setAsgForm({ ...asgForm, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>

            <Select
              label="Target Batch"
              value={asgForm.batchId}
              onChange={(e) => setAsgForm({ ...asgForm, batchId: e.target.value })}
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
              label="Total Marks"
              type="number"
              value={asgForm.totalMarks}
              onChange={(e) => setAsgForm({ ...asgForm, totalMarks: Number(e.target.value) })}
            />
            <Input
              label="Assigned Date"
              type="date"
              value={asgForm.assignedDate}
              onChange={(e) => setAsgForm({ ...asgForm, assignedDate: e.target.value })}
            />
            <Input
              label="Submission Due Date"
              type="date"
              value={asgForm.dueDate}
              onChange={(e) => setAsgForm({ ...asgForm, dueDate: e.target.value })}
            />
          </div>

          <Textarea
            label="Assignment Prompt & Guidelines"
            required
            value={asgForm.description}
            onChange={(e) => setAsgForm({ ...asgForm, description: e.target.value })}
            placeholder="Detailed project requirements, grading rubrics, submission format..."
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish to Batch</Button>
          </div>
        </form>
      </Dialog>

      {/* EVALUATION MODAL */}
      <Dialog
        open={evaluateModalOpen}
        onOpenChange={setEvaluateModalOpen}
        title="Grade Assignment Submission"
        maxWidth="md"
      >
        <form onSubmit={handleEvaluate} className="space-y-4">
          <Input
            label="Marks Obtained (out of 100)"
            type="number"
            required
            min={0}
            max={100}
            value={evalMarks}
            onChange={(e) => setEvalMarks(Number(e.target.value))}
          />

          <Textarea
            label="Faculty Evaluation Feedback"
            required
            value={evalFeedback}
            onChange={(e) => setEvalFeedback(e.target.value)}
            placeholder="Constructive feedback, strengths, and areas for improvement..."
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setEvaluateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Grade & Feedback
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
