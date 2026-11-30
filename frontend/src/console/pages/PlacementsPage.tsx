import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Building2,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Users,
  CheckCircle2,
  Filter,
  Search,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Job, Interview } from '@/console/types';
import { formatDate } from '@/console/utils/formatters';

export function PlacementsPage() {
  const { jobs, interviews, students, addJob, scheduleInterview } = useDataStore();

  const [activeTab, setActiveTab] = useState<'jobs' | 'interviews' | 'analytics'>('jobs');
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);

  const [jobForm, setJobForm] = useState<Partial<Job>>({
    company_name: '',
    job_title: '',
    job_type: 'Full-time',
    location: 'Pune',
    salary_range: '₹ 6.0 LPA - ₹ 8.5 LPA',
    eligibility_criteria: 'Min 75% attendance and passing marks in core modules.',
    job_description: '',
    application_deadline: new Date(Date.now() + 20 * 86400000).toISOString().split('T')[0],
  });

  const [interviewForm, setInterviewForm] = useState<Partial<Interview>>({
    student_name: students[0]?.full_name || '',
    company_name: jobs[0]?.company_name || 'Persistent Systems',
    job_title: jobs[0]?.job_title || 'React Developer',
    interview_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    interview_time: '11:00 AM',
    mode: 'Online',
    round_name: 'Technical Round 1',
    meeting_link: 'https://meet.google.com/abc-xyz-pune',
  });

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.company_name || !jobForm.job_title) return;
    addJob(jobForm);
    setIsJobModalOpen(false);
  };

  const handleScheduleInterview = (e: React.FormEvent) => {
    e.preventDefault();
    scheduleInterview(interviewForm);
    setIsInterviewModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Corporate Placement & Career Cell</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Manage partner recruiters, track job eligibility, schedule candidate interviews, and monitor placement ratios.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setIsInterviewModalOpen(true)}>
            <Calendar className="w-3.5 h-3.5 mr-1" /> Schedule Interview
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsJobModalOpen(true)}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Post Job Opening
          </Button>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Active Openings</p>
            <h3 className="text-2xl font-bold text-text-primary mt-1">{jobs.length}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-primary-50 text-primary">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Scheduled Interviews</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">{interviews.length}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Placement Rate</p>
            <h3 className="text-2xl font-bold text-emerald-700 mt-1">88.4%</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-card shadow-subtle flex items-center justify-between">
          <div>
            <p className="text-xs text-text-secondary uppercase font-semibold">Highest Package</p>
            <h3 className="text-2xl font-bold text-primary mt-1">₹ 14.2 LPA</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50 text-primary">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-2 text-xs">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'jobs' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Corporate Job Postings ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab('interviews')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'interviews' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Scheduled Interviews ({interviews.length})
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'analytics' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Placement Analytics
        </button>
      </div>

      {/* Tab 1: Job Postings */}
      {activeTab === 'jobs' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {jobs.map(job => (
            <Card key={job.id} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={job.company_logo_url || 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100'}
                      alt=""
                      className="w-10 h-10 rounded-xl object-cover border border-border"
                    />
                    <div>
                      <h3 className="font-bold text-sm text-text-primary">{job.company_name}</h3>
                      <span className="text-[11px] text-text-secondary flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-text-secondary/70" /> {job.location}
                      </span>
                    </div>
                  </div>
                  <Badge status={job.status} />
                </div>

                <div className="pt-2">
                  <h4 className="font-bold text-base text-text-primary">{job.job_title}</h4>
                  <p className="text-xs font-semibold text-emerald-700 mt-1">{job.salary_range}</p>
                  <p className="text-xs text-text-secondary mt-2 line-clamp-2">{job.job_description}</p>
                </div>

                <div className="p-2.5 bg-background rounded-lg border border-border text-[11px] text-text-secondary mt-3">
                  <strong>Eligibility:</strong> {job.eligibility_criteria}
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-text-secondary">
                <span>Deadline: {formatDate(job.application_deadline)}</span>
                <span className="font-bold text-primary">{job.applications_count || 12} Applied</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Tab 2: Scheduled Interviews */}
      {activeTab === 'interviews' && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Candidate Student</th>
                  <th className="py-3 px-4">Hiring Company</th>
                  <th className="py-3 px-4">Job Designation</th>
                  <th className="py-3 px-4">Interview Schedule</th>
                  <th className="py-3 px-4">Round</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {interviews.map(int => (
                  <tr key={int.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-bold text-text-primary">{int.student_name}</td>
                    <td className="py-3 px-4 font-bold text-primary">{int.company_name}</td>
                    <td className="py-3 px-4 text-text-secondary">{int.job_title}</td>
                    <td className="py-3 px-4 font-medium">
                      {formatDate(int.interview_date)} at {int.interview_time}
                    </td>
                    <td className="py-3 px-4">{int.round_name}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 font-medium">
                        {int.mode}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={int.result} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Analytics */}
      {activeTab === 'analytics' && (
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-sm text-text-primary">Corporate Hiring Partner Analytics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-border bg-background space-y-1">
              <span className="text-text-secondary">Average Candidate Package</span>
              <p className="text-xl font-bold text-text-primary">₹ 6.4 LPA</p>
              <p className="text-[11px] text-emerald-700">↑ 14% higher than last academic year</p>
            </div>
            <div className="p-4 rounded-xl border border-border bg-background space-y-1">
              <span className="text-text-secondary">Active Recruiter Network</span>
              <p className="text-xl font-bold text-text-primary">45+ Tech & Agency Companies</p>
              <p className="text-[11px] text-primary">Pune, Bengaluru, Mumbai, Hyderabad</p>
            </div>
            <div className="p-4 rounded-xl border border-border bg-background space-y-1">
              <span className="text-text-secondary">Average Selection Time</span>
              <p className="text-xl font-bold text-text-primary">18 Days</p>
              <p className="text-[11px] text-text-secondary">From profile shortlist to offer letter</p>
            </div>
          </div>
        </Card>
      )}

      {/* Modal: Post Job */}
      <Modal
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
        title="Post Corporate Job Opening"
        description="List campus placement opportunity for eligible students."
      >
        <form onSubmit={handleCreateJob} className="space-y-4">
          <Input
            label="Hiring Company Name"
            required
            placeholder="e.g. Cognizant Technology Solutions"
            value={jobForm.company_name}
            onChange={e => setJobForm({ ...jobForm, company_name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Job Designation"
              required
              placeholder="e.g. Associate Software Engineer"
              value={jobForm.job_title}
              onChange={e => setJobForm({ ...jobForm, job_title: e.target.value })}
            />
            <Input
              label="Salary Range (CTC)"
              required
              placeholder="e.g. ₹ 5.5 LPA - ₹ 7.5 LPA"
              value={jobForm.salary_range}
              onChange={e => setJobForm({ ...jobForm, salary_range: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Location"
              placeholder="Pune / Hinjawadi"
              value={jobForm.location}
              onChange={e => setJobForm({ ...jobForm, location: e.target.value })}
            />
            <Input
              label="Application Deadline"
              type="date"
              required
              value={jobForm.application_deadline}
              onChange={e => setJobForm({ ...jobForm, application_deadline: e.target.value })}
            />
          </div>
          <Input
            label="Eligibility Criteria"
            placeholder="e.g. Min 75% attendance in React & TypeScript track."
            value={jobForm.eligibility_criteria}
            onChange={e => setJobForm({ ...jobForm, eligibility_criteria: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsJobModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Publish Job Listing
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Schedule Interview */}
      <Modal
        isOpen={isInterviewModalOpen}
        onClose={() => setIsInterviewModalOpen(false)}
        title="Schedule Placement Interview"
        description="Coordinate interview slot between candidate and corporate technical panel."
      >
        <form onSubmit={handleScheduleInterview} className="space-y-4">
          <Select
            label="Select Candidate"
            options={students.map(s => ({ label: `${s.full_name} (${s.student_id})`, value: s.full_name }))}
            value={interviewForm.student_name}
            onChange={e => setInterviewForm({ ...interviewForm, student_name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Company Name"
              required
              value={interviewForm.company_name}
              onChange={e => setInterviewForm({ ...interviewForm, company_name: e.target.value })}
            />
            <Input
              label="Job Role"
              required
              value={interviewForm.job_title}
              onChange={e => setInterviewForm({ ...interviewForm, job_title: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Date"
              type="date"
              required
              value={interviewForm.interview_date}
              onChange={e => setInterviewForm({ ...interviewForm, interview_date: e.target.value })}
            />
            <Input
              label="Time"
              value={interviewForm.interview_time}
              onChange={e => setInterviewForm({ ...interviewForm, interview_time: e.target.value })}
            />
            <Select
              label="Mode"
              options={[
                { label: 'Online (Video)', value: 'Online' },
                { label: 'In-Person (Campus)', value: 'In-Person' },
              ]}
              value={interviewForm.mode}
              onChange={e => setInterviewForm({ ...interviewForm, mode: e.target.value as any })}
            />
          </div>
          <Input
            label="Meeting / Location Link"
            placeholder="https://meet.google.com/..."
            value={interviewForm.meeting_link}
            onChange={e => setInterviewForm({ ...interviewForm, meeting_link: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsInterviewModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm & Schedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
