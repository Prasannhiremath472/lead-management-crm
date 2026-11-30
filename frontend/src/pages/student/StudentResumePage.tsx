import React, { useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from 'sonner';
import { FileText, Download, Upload, CheckCircle2, Eye, ExternalLink } from 'lucide-react';
import { getStudents } from '../../services/store';

export const StudentResumePage: React.FC = () => {
  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];

  const [resumeUrl, setResumeUrl] = useState('https://infinitytechnohub.com/resumes/rohan-mehta-fullstack-cv.pdf');
  const [headline, setHeadline] = useState('Full Stack Software Engineer | React, TypeScript & PostgreSQL');
  const [skills, setSkills] = useState('React 19, TypeScript, Node.js, Next.js, Supabase, Tailwind CSS, PostgreSQL, REST APIs');

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Your placement resume metadata has been synchronized with the Placement Officer portal');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">My Placement Resume</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Manage your verified CV used for automated corporate placement shortlisting and technical interviews.
          </p>
        </div>

        <a
          href={resumeUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary text-white hover:bg-primary-hover shadow-sm"
        >
          <Download className="h-3.5 w-3.5 mr-1" />
          Download Active CV (PDF)
        </a>
      </div>

      {/* Active Resume Card */}
      <Card className="p-6">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-blue-50 text-primary rounded-xl border border-blue-100">
            <FileText className="h-8 w-8" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-sm text-text-primary">{currentStudent?.fullName} — Master Resume 2026</h3>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full flex items-center">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Verified by Corporate Cell
              </span>
            </div>
            <p className="text-xs text-text-secondary">
              File: <strong className="text-text-primary">rohan-mehta-fullstack-cv.pdf</strong> (1.4 MB) • Last Updated 14 Feb 2026
            </p>
            <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-border mt-2">
              {headline}
            </p>
          </div>
        </div>
      </Card>

      {/* Update Resume Form */}
      <Card className="p-6">
        <form onSubmit={handleUpdate} className="space-y-4">
          <h3 className="text-sm font-bold text-text-primary border-b border-border pb-2">
            Update Resume Details & Core Competencies
          </h3>

          <Input
            label="Professional Headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
          />

          <Input
            label="Key Technical Skills (Comma-separated)"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />

          <Input
            label="Resume Document Cloud Link / URL"
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
          />

          <div className="p-4 border border-dashed border-border rounded-lg bg-slate-50/70 text-center text-xs text-text-secondary space-y-1">
            <Upload className="h-6 w-6 text-slate-400 mx-auto" />
            <p className="font-medium text-text-primary">Replace CV File (PDF Format only)</p>
            <p className="text-[10px] text-slate-400">Max size 5MB. Automatic ATS parsing supported.</p>
          </div>

          <div className="pt-2">
            <Button type="submit">Update Resume Record</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
