import React, { useState } from 'react';
import {
  Award,
  Plus,
  Download,
  CheckCircle2,
  Search,
  ExternalLink,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Certificate } from '@/console/types';
import { formatDate } from '@/console/utils/formatters';
import { generateCertificatePDF } from '@/console/utils/pdfGenerator';

export function CertificatesPage() {
  const { certificates, students, courses, issueCertificate } = useDataStore();

  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [verifySearchCode, setVerifySearchCode] = useState('');
  const [verificationResult, setVerificationResult] = useState<Certificate | null | 'not_found'>(null);

  const [issueForm, setIssueForm] = useState({
    student_id: students[0]?.id || '',
    course_id: courses[0]?.id || '',
    grade: 'A+ (Distinction)',
  });

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueForm.student_id || !issueForm.course_id) return;
    issueCertificate(issueForm.student_id, issueForm.course_id, issueForm.grade);
    setIsIssueModalOpen(false);
  };

  const handleVerify = () => {
    if (!verifySearchCode.trim()) return;
    const found = certificates.find(
      c =>
        c.verification_code.toLowerCase() === verifySearchCode.trim().toLowerCase() ||
        c.certificate_number.toLowerCase() === verifySearchCode.trim().toLowerCase()
    );
    setVerificationResult(found || 'not_found');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Certification & Credential Registry</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Issue accredited certificates of completion, verify security hashes, and download signed PDF credentials.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsIssueModalOpen(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Issue New Certificate
        </Button>
      </div>

      {/* Verification Lookup Tool Card */}
      <Card className="p-5 bg-gradient-to-r from-primary-50/60 to-background border-primary/20">
        <div className="max-w-2xl space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <ShieldCheck className="w-5 h-5" />
            <span>Public Certificate Verification Desk</span>
          </div>
          <p className="text-xs text-text-secondary">
            Enter the unique Certificate ID (e.g. CERT-2026-001) or Verification Hash to confirm credential authenticity.
          </p>
          <div className="flex gap-2 pt-1">
            <Input
              placeholder="e.g. PIIDM-FSW-98210 or CERT-2026-001"
              value={verifySearchCode}
              onChange={e => setVerifySearchCode(e.target.value)}
              className="bg-card"
            />
            <Button variant="primary" onClick={handleVerify}>
              Verify Credential
            </Button>
          </div>

          {/* Verification Result Banner */}
          {verificationResult && verificationResult !== 'not_found' && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Credential Authenticated & Verified</p>
                <p className="text-[11px] mt-0.5">
                  Awarded to <strong>{verificationResult.student_name}</strong> for successfully completing{' '}
                  <strong>{verificationResult.course_title}</strong> with Grade {verificationResult.grade} on{' '}
                  {formatDate(verificationResult.issue_date)}.
                </p>
              </div>
            </div>
          )}

          {verificationResult === 'not_found' && (
            <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-danger">
              No matching credential record found in the institutional database. Please re-check the entered verification code.
            </div>
          )}
        </div>
      </Card>

      {/* Certificates Roster */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-bold text-sm text-text-primary">Issued Credentials ({certificates.length})</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-3 px-4">Certificate No</th>
                <th className="py-3 px-4">Student Recipient</th>
                <th className="py-3 px-4">Completed Program</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4">Verification Hash</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">PDF Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {certificates.map(cert => {
                const student = students.find(s => s.id === cert.student_id);
                const course = courses.find(c => c.id === cert.course_id);

                return (
                  <tr key={cert.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{cert.certificate_number}</td>
                    <td className="py-3 px-4 font-bold text-text-primary">{cert.student_name}</td>
                    <td className="py-3 px-4 font-medium text-text-primary">{cert.course_title}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-700">{cert.grade}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-text-secondary">{cert.verification_code}</td>
                    <td className="py-3 px-4">{formatDate(cert.issue_date)}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ISSUED
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => generateCertificatePDF(cert, student, course)}
                      >
                        <Download className="w-3.5 h-3.5 mr-1 text-primary" /> Download PDF
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal: Issue Certificate */}
      <Modal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        title="Issue Official Completion Certificate"
        description="Award accredited credential with cryptographic verification hash and director signatures."
      >
        <form onSubmit={handleIssueSubmit} className="space-y-4">
          <Select
            label="Select Candidate Student"
            options={students.map(s => ({ label: `${s.full_name} (${s.student_id})`, value: s.id }))}
            value={issueForm.student_id}
            onChange={e => setIssueForm({ ...issueForm, student_id: e.target.value })}
          />
          <Select
            label="Accredited Course"
            options={courses.map(c => ({ label: c.title, value: c.id }))}
            value={issueForm.course_id}
            onChange={e => setIssueForm({ ...issueForm, course_id: e.target.value })}
          />
          <Select
            label="Awarded Grade"
            options={[
              { label: 'A+ (Distinction)', value: 'A+ (Distinction)' },
              { label: 'A (First Class with Honours)', value: 'A (First Class with Honours)' },
              { label: 'B+ (First Class)', value: 'B+ (First Class)' },
              { label: 'B (Second Class)', value: 'B (Second Class)' },
            ]}
            value={issueForm.grade}
            onChange={e => setIssueForm({ ...issueForm, grade: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsIssueModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Generate & Award Certificate
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
