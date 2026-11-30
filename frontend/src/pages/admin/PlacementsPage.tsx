import React, { useState, useEffect } from 'react';
import {
  getJobs,
  getJobApplications,
  getInterviews,
  getStudents,
  addJob,
  updateJobApplication,
  scheduleInterview,
  subscribeToStore,
} from '../../services/store';
import { Job, JobApplication, Interview } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import {
  Briefcase,
  Plus,
  Calendar,
  Clock,
  Video,
  CheckCircle,
  XCircle,
  ExternalLink,
  Users,
} from 'lucide-react';

export const PlacementsPage: React.FC = () => {
  const [, setTick] = useState(0);

  const jobs = getJobs();
  const applications = getJobApplications();
  const interviews = getInterviews();
  const students = getStudents();

  // Modals
  const [createJobModalOpen, setCreateJobModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState('');

  // Job form
  const [jobForm, setJobForm] = useState({
    companyName: '',
    companyLogoUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100',
    jobTitle: '',
    jobType: 'Full-time',
    location: 'Pune (Hybrid)',
    salaryRange: '₹ 6,00,000 - ₹ 8,00,000 PA',
    eligibilityCriteria: 'Minimum 75% in assessments, React & TypeScript skills',
    jobDescription: '',
    applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'open' as const,
  });

  // Interview form
  const [interviewForm, setInterviewForm] = useState({
    interviewDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    interviewTime: '11:00 AM',
    mode: 'Online' as const,
    meetingLink: 'https://meet.google.com/xyz-placement-interview',
    roundName: 'Round 1: Technical Coding & Architecture',
    feedback: 'Walk through full stack project architecture.',
    result: 'pending' as const,
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.companyName || !jobForm.jobTitle) {
      toast.error('Company and job title required');
      return;
    }
    addJob(jobForm);
    toast.success('Job opening posted to student placement portal');
    setCreateJobModalOpen(false);
  };

  const handleScheduleInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId) return;

    scheduleInterview({
      jobApplicationId: selectedAppId,
      ...interviewForm,
    });

    toast.success('Interview scheduled! Calendar invite generated.');
    setScheduleModalOpen(false);
  };

  const handleUpdateAppStatus = (appId: string, status: any) => {
    updateJobApplication(appId, { status });
    toast.success(`Application marked as ${status.replace('_', ' ').toUpperCase()}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Corporate Placements & Career Cell</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Manage hiring partner drives, track candidate resume submissions, and coordinate technical interviews.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setJobForm({
              companyName: '',
              companyLogoUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100',
              jobTitle: '',
              jobType: 'Full-time',
              location: 'Pune (Hybrid)',
              salaryRange: '₹ 6,00,000 - ₹ 8,50,000 PA',
              eligibilityCriteria: 'Minimum 75% in Assessments, React & TypeScript skills',
              jobDescription: 'Software engineer opportunity with fast-growing tech company.',
              applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              status: 'open',
            });
            setCreateJobModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Post New Job Opening
        </Button>
      </div>

      {/* Active Job Openings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {jobs.map((job) => {
          const appCount = applications.filter((a) => a.jobId === job.id).length;
          return (
            <Card key={job.id} className="p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-text-primary">{job.companyName}</h3>
                    <p className="text-xs font-semibold text-primary">{job.jobTitle}</p>
                  </div>
                  <StatusBadge status={job.status} />
                </div>

                <div className="space-y-1 text-xs text-text-secondary mt-3">
                  <p>📍 {job.location} • {job.jobType}</p>
                  <p className="font-bold text-emerald-700">💰 {job.salaryRange}</p>
                  <p className="text-[11px] text-slate-500 pt-1 line-clamp-2">{job.eligibilityCriteria}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                <span className="text-text-secondary">Deadline: {formatDate(job.applicationDeadline)}</span>
                <span className="font-bold text-primary">{appCount} Applicants</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Candidate Applications Management */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-bold text-text-primary">Student Applications & Interview Funnel</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-2.5 px-3">Student Candidate</th>
                <th className="py-2.5 px-3">Target Company & Role</th>
                <th className="py-2.5 px-3">Resume Link</th>
                <th className="py-2.5 px-3">Application Date</th>
                <th className="py-2.5 px-3">Pipeline Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {applications.map((app) => {
                const s = students.find((st) => st.id === app.studentId);
                const j = jobs.find((jb) => jb.id === app.jobId);
                const interview = interviews.find((i) => i.jobApplicationId === app.id);

                return (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3">
                      <p className="font-bold text-text-primary">{s?.fullName || 'Student'}</p>
                      <p className="text-[10px] text-text-secondary">{s?.studentId} • {s?.phone}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-text-primary">{j?.companyName}</p>
                      <p className="text-[10px] text-text-secondary">{j?.jobTitle}</p>
                    </td>
                    <td className="py-3 px-3">
                      <a
                        href={app.resumeUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline font-medium text-[11px]"
                      >
                        View Candidate CV ↗
                      </a>
                    </td>
                    <td className="py-3 px-3 text-text-secondary">{formatDate(app.appliedAt)}</td>
                    <td className="py-3 px-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 px-3 text-right space-x-1.5">
                      {app.status === 'applied' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-primary"
                          onClick={() => handleUpdateAppStatus(app.id, 'shortlisted')}
                        >
                          Shortlist
                        </Button>
                      )}

                      {app.status !== 'interview_scheduled' && app.status !== 'selected' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-indigo-600 border-indigo-200"
                          onClick={() => {
                            setSelectedAppId(app.id);
                            setScheduleModalOpen(true);
                          }}
                        >
                          Schedule Interview
                        </Button>
                      )}

                      {app.status === 'interview_scheduled' && (
                        <Button
                          size="sm"
                          variant="success"
                          className="h-7 text-xs"
                          onClick={() => handleUpdateAppStatus(app.id, 'selected')}
                        >
                          Select Candidate
                        </Button>
                      )}

                      {app.status !== 'rejected' && app.status !== 'selected' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-danger hover:bg-rose-50"
                          onClick={() => handleUpdateAppStatus(app.id, 'rejected')}
                        >
                          Reject
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* CREATE JOB MODAL */}
      <Dialog open={createJobModalOpen} onOpenChange={setCreateJobModalOpen} title="Post Job Opportunity" maxWidth="lg">
        <form onSubmit={handleCreateJob} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Hiring Company Name"
              required
              value={jobForm.companyName}
              onChange={(e) => setJobForm({ ...jobForm, companyName: e.target.value })}
              placeholder="e.g. Persistent Systems"
            />
            <Input
              label="Job Designation Title"
              required
              value={jobForm.jobTitle}
              onChange={(e) => setJobForm({ ...jobForm, jobTitle: e.target.value })}
              placeholder="Junior Frontend Engineer"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Location"
              value={jobForm.location}
              onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
            />
            <Input
              label="Annual Salary Range"
              value={jobForm.salaryRange}
              onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
            />
            <Input
              label="Application Deadline"
              type="date"
              value={jobForm.applicationDeadline}
              onChange={(e) => setJobForm({ ...jobForm, applicationDeadline: e.target.value })}
            />
          </div>

          <Input
            label="Eligibility Criteria"
            value={jobForm.eligibilityCriteria}
            onChange={(e) => setJobForm({ ...jobForm, eligibilityCriteria: e.target.value })}
          />

          <Textarea
            label="Job Description & Responsibilities"
            value={jobForm.jobDescription}
            onChange={(e) => setJobForm({ ...jobForm, jobDescription: e.target.value })}
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setCreateJobModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Job Opportunity</Button>
          </div>
        </form>
      </Dialog>

      {/* SCHEDULE INTERVIEW MODAL */}
      <Dialog open={scheduleModalOpen} onOpenChange={setScheduleModalOpen} title="Schedule Technical Interview" maxWidth="md">
        <form onSubmit={handleScheduleInterview} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Interview Date"
              type="date"
              required
              value={interviewForm.interviewDate}
              onChange={(e) => setInterviewForm({ ...interviewForm, interviewDate: e.target.value })}
            />
            <Input
              label="Time"
              value={interviewForm.interviewTime}
              onChange={(e) => setInterviewForm({ ...interviewForm, interviewTime: e.target.value })}
            />
          </div>

          <Input
            label="Round Title"
            value={interviewForm.roundName}
            onChange={(e) => setInterviewForm({ ...interviewForm, roundName: e.target.value })}
          />

          <Input
            label="Meeting Link (Google Meet / Teams)"
            value={interviewForm.meetingLink}
            onChange={(e) => setInterviewForm({ ...interviewForm, meetingLink: e.target.value })}
          />

          <Textarea
            label="Interview Instructions & Preparation Notes"
            value={interviewForm.feedback}
            onChange={(e) => setInterviewForm({ ...interviewForm, feedback: e.target.value })}
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setScheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm & Schedule Interview
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
