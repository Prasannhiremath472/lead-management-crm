import React, { useState, useEffect } from 'react';
import {
  getJobs,
  getJobApplications,
  getInterviews,
  applyForJob,
  getStudents,
  subscribeToStore,
} from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import { Briefcase, Video, Calendar, Clock, CheckCircle2, ExternalLink } from 'lucide-react';

export const StudentPlacementsPage: React.FC = () => {
  const [, setTick] = useState(0);

  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];

  const jobs = getJobs();
  const applications = getJobApplications().filter((a) => a.studentId === currentStudent?.id);
  const interviews = getInterviews();

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const handleApply = (jobId: string) => {
    if (!currentStudent) return;
    applyForJob(jobId, currentStudent.id);
    toast.success('🎉 Application submitted with your active placement resume!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">Corporate Placement Drives & Openings</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Apply to vetted hiring partners, track interview rounds, and prepare for scheduled evaluations.
        </p>
      </div>

      {/* Available Jobs */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
          Open Hiring Opportunities ({jobs.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => {
            const hasApplied = applications.some((a) => a.jobId === job.id);
            const myApp = applications.find((a) => a.jobId === job.id);
            const myInterview = interviews.find((i) => i.jobApplicationId === myApp?.id);

            return (
              <Card key={job.id} className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-base text-text-primary">{job.companyName}</h3>
                      <p className="text-xs font-semibold text-primary">{job.jobTitle}</p>
                    </div>
                    {hasApplied ? <StatusBadge status={myApp?.status || 'applied'} /> : <StatusBadge status="open" />}
                  </div>

                  <div className="space-y-1 text-xs text-text-secondary">
                    <p>📍 {job.location} • {job.jobType}</p>
                    <p className="font-bold text-emerald-700">💰 {job.salaryRange}</p>
                    <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded border border-border">
                      <strong>Eligibility:</strong> {job.eligibilityCriteria}
                    </p>
                  </div>

                  {/* If Interview Scheduled */}
                  {myInterview && (
                    <div className="p-3 bg-blue-50/70 border border-blue-200/70 rounded-lg text-xs space-y-1.5">
                      <div className="flex items-center text-primary font-bold">
                        <Video className="h-4 w-4 mr-1.5" />
                        {myInterview.roundName}
                      </div>
                      <p className="text-text-secondary text-[11px]">
                        Scheduled for: <strong className="text-text-primary">{formatDate(myInterview.interviewDate)}</strong> at{' '}
                        <strong className="text-text-primary">{myInterview.interviewTime}</strong>
                      </p>
                      {myInterview.meetingLink && (
                        <a
                          href={myInterview.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-primary hover:underline font-semibold text-[11px] pt-1"
                        >
                          Join Google Meet Room ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                  <span className="text-[11px] text-text-secondary">
                    Deadline: {formatDate(job.applicationDeadline)}
                  </span>

                  {hasApplied ? (
                    <span className="text-xs text-emerald-700 font-semibold flex items-center">
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                      Applied
                    </span>
                  ) : (
                    <Button size="sm" onClick={() => handleApply(job.id)} className="text-xs">
                      Apply with Active Resume
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
