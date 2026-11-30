import React, { useState, useEffect } from 'react';
import {
  getAssignments,
  getSubmissions,
  submitAssignment,
  getStudents,
  getCourses,
  subscribeToStore,
} from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import { FileCode, Upload, CheckCircle2, Clock, Award, ExternalLink } from 'lucide-react';

export const StudentAssignmentsPage: React.FC = () => {
  const [, setTick] = useState(0);

  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];
  const courses = getCourses();
  const course = courses.find((c) => c.id === currentStudent?.enrolledCourseId);

  const assignments = getAssignments().filter((a) => a.courseId === course?.id);
  const submissions = getSubmissions().filter((s) => s.studentId === currentStudent?.id);

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedAsgId, setSelectedAsgId] = useState('');
  const [submissionForm, setSubmissionForm] = useState({
    fileUrl: '',
    fileName: '',
    submissionText: '',
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const handleOpenSubmit = (asgId: string) => {
    setSelectedAsgId(asgId);
    const existing = submissions.find((s) => s.assignmentId === asgId);
    setSubmissionForm({
      fileUrl: existing?.fileUrl || 'https://github.com/rohanmehta-dev/my-project-submission',
      fileName: existing?.fileName || 'capstone-project-final.zip',
      submissionText: existing?.submissionText || 'Completed all core requirements with full test suites.',
    });
    setSubmitModalOpen(true);
  };

  const handleSubmitWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionForm.fileUrl) {
      toast.error('Please provide a repository link or file submission URL');
      return;
    }

    if (!currentStudent) return;
    submitAssignment(selectedAsgId, currentStudent.id, submissionForm);
    toast.success('Assignment submitted successfully for faculty review!');
    setSubmitModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">Course Assignments & Projects</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Submit coding tasks, track deadlines, and receive detailed evaluation feedback from lead faculty.
        </p>
      </div>

      <div className="space-y-4">
        {assignments.map((asg) => {
          const sub = submissions.find((s) => s.assignmentId === asg.id);

          return (
            <Card key={asg.id} className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-sm text-text-primary">{asg.title}</h3>
                    <StatusBadge status={sub ? sub.status : 'assigned'} />
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed max-w-2xl">{asg.description}</p>
                </div>

                <div className="text-right text-xs shrink-0">
                  <span className="font-bold text-primary text-base">{asg.totalMarks} Marks</span>
                  <p className="text-text-secondary text-[11px] mt-0.5">Due: {formatDate(asg.dueDate)}</p>
                </div>
              </div>

              {/* Submission Status Box */}
              {sub ? (
                <div className="bg-slate-50 rounded-xl p-4 border border-border text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-text-primary">Your Submission: {sub.fileName}</p>
                      <a
                        href={sub.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline text-[11px]"
                      >
                        {sub.fileUrl} ↗
                      </a>
                    </div>
                    {sub.marksObtained !== undefined && (
                      <div className="text-right">
                        <span className="text-lg font-bold text-emerald-600">{sub.marksObtained} / 100</span>
                        <p className="text-[10px] text-text-secondary">Grade Recorded</p>
                      </div>
                    )}
                  </div>

                  {sub.feedback && (
                    <div className="bg-white p-3 rounded-lg border border-border mt-2">
                      <p className="font-semibold text-text-primary text-[11px]">Faculty Feedback:</p>
                      <p className="text-slate-600 mt-0.5">{sub.feedback}</p>
                      <p className="text-[10px] text-slate-400 mt-1">— Evaluated by {sub.evaluatedBy}</p>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <Button size="sm" variant="outline" onClick={() => handleOpenSubmit(asg.id)} className="text-xs">
                      Update / Resubmit Work
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="text-xs text-amber-700 font-medium">Pending Submission</span>
                  <Button size="sm" onClick={() => handleOpenSubmit(asg.id)}>
                    <Upload className="h-3.5 w-3.5 mr-1" />
                    Submit Solution Now
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* SUBMIT WORK MODAL */}
      <Dialog open={submitModalOpen} onOpenChange={setSubmitModalOpen} title="Submit Assignment Work" maxWidth="md">
        <form onSubmit={handleSubmitWork} className="space-y-4">
          <Input
            label="File / Project Name"
            required
            value={submissionForm.fileName}
            onChange={(e) => setSubmissionForm({ ...submissionForm, fileName: e.target.value })}
            placeholder="e.g. rohan-mehta-capstone-project.zip"
          />

          <Input
            label="Submission Repository URL or Cloud Drive Link"
            required
            value={submissionForm.fileUrl}
            onChange={(e) => setSubmissionForm({ ...submissionForm, fileUrl: e.target.value })}
            placeholder="https://github.com/..."
          />

          <Textarea
            label="Submission Notes & Solution Details"
            value={submissionForm.submissionText}
            onChange={(e) => setSubmissionForm({ ...submissionForm, submissionText: e.target.value })}
            placeholder="Briefly describe your approach, architecture, instructions to test..."
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setSubmitModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit to Faculty</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
