import React, { useState, useEffect } from 'react';
import {
  getCertificates,
  getStudents,
  getCourses,
  issueCertificate,
  subscribeToStore,
} from '../../services/store';
import { Certificate } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Select } from '../../components/ui/select';
import { Input } from '../../components/ui/input';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { generateCertificatePDF } from '../../lib/pdf';
import { toast } from 'sonner';
import {
  Award,
  Plus,
  Download,
  Search,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';

export const CertificatesPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [certForm, setCertForm] = useState({
    studentId: '',
    courseId: '',
    grade: 'A+ (Distinction)',
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const certificates = getCertificates();
  const students = getStudents();
  const courses = getCourses();

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.studentId || !certForm.courseId) {
      toast.error('Student and course are required');
      return;
    }
    const cert = issueCertificate({
      studentId: certForm.studentId,
      courseId: certForm.courseId,
      grade: certForm.grade,
    });
    toast.success(`Certificate ${cert.certificateNumber} issued successfully!`);
    setIssueModalOpen(false);
  };

  const filtered = certificates.filter((c) => {
    const s = students.find((st) => st.id === c.studentId);
    const q = search.toLowerCase();
    return (
      c.certificateNumber.toLowerCase().includes(q) ||
      c.verificationCode.toLowerCase().includes(q) ||
      (s && s.fullName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Certificate Issuance & Verification</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Issue cryptographically verifiable graduation certificates, verify academic credentials, and generate high-res PDFs.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            const firstStudent = students[0];
            setCertForm({
              studentId: firstStudent?.id || '',
              courseId: firstStudent?.enrolledCourseId || courses[0]?.id || '',
              grade: 'A+ (Distinction)',
            });
            setIssueModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Issue New Certificate
        </Button>
      </div>

      {/* Search */}
      <Card className="p-3">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by student name, certificate ID, or verification code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
          />
        </div>
      </Card>

      {/* Certificates Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Certificate ID</th>
                <th className="py-3 px-4">Recipient Graduate</th>
                <th className="py-3 px-4">Accredited Program</th>
                <th className="py-3 px-4">Grade Awarded</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Verification Code</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Download PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.map((cert) => {
                const s = students.find((st) => st.id === cert.studentId);
                const course = courses.find((c) => c.id === cert.courseId);

                return (
                  <tr key={cert.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{cert.certificateNumber}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-text-primary">{s?.fullName || 'Student'}</p>
                      <p className="text-[10px] text-text-secondary">{s?.studentId}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-text-primary">{course?.title}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">{cert.grade}</td>
                    <td className="py-3 px-4 text-text-secondary">{formatDate(cert.issueDate)}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-text-secondary">{cert.verificationCode}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={cert.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      {s && course && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-primary border-primary/30 hover:bg-primary-subtle"
                          onClick={() => generateCertificatePDF(cert, s, course)}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Certificate PDF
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

      {/* ISSUE CERTIFICATE MODAL */}
      <Dialog open={issueModalOpen} onOpenChange={setIssueModalOpen} title="Issue Accredited Certificate" maxWidth="md">
        <form onSubmit={handleIssue} className="space-y-4">
          <Select
            label="Select Graduate Student"
            required
            value={certForm.studentId}
            onChange={(e) => {
              const sId = e.target.value;
              const s = students.find((st) => st.id === sId);
              setCertForm({
                ...certForm,
                studentId: sId,
                courseId: s?.enrolledCourseId || courses[0]?.id || '',
              });
            }}
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} ({s.studentId})
              </option>
            ))}
          </Select>

          <Select
            label="Program Completed"
            required
            value={certForm.courseId}
            onChange={(e) => setCertForm({ ...certForm, courseId: e.target.value })}
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.code})
              </option>
            ))}
          </Select>

          <Select
            label="Graduation Grade"
            value={certForm.grade}
            onChange={(e) => setCertForm({ ...certForm, grade: e.target.value })}
          >
            <option value="A+ (Distinction)">A+ (Distinction — Above 90%)</option>
            <option value="A (First Class with Distinction)">A (First Class with Distinction — 80-89%)</option>
            <option value="B+ (First Class)">B+ (First Class — 70-79%)</option>
            <option value="B (Higher Second Class)">B (Higher Second Class — 60-69%)</option>
          </Select>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setIssueModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Issue & Provision Certificate
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
