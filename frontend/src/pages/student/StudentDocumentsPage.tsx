import React, { useState } from 'react';
import { getDocuments, uploadDocument, getStudents } from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import { FolderOpen, Plus, FileText, Download, CheckCircle, AlertTriangle } from 'lucide-react';

export const StudentDocumentsPage: React.FC = () => {
  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    documentType: 'educational_certificate' as const,
  });

  const documents = getDocuments(currentStudent?.id);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) {
      toast.error('Document title is required');
      return;
    }

    if (!currentStudent) return;
    uploadDocument({
      studentId: currentStudent.id,
      title: form.title,
      documentType: form.documentType,
    });

    toast.success('Document uploaded for administration verification');
    setModalOpen(false);
    setForm({ title: '', documentType: 'educational_certificate' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">My Documents & Verification</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Upload verification records required for course accreditation and placement clearance.
          </p>
        </div>

        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-3.5 w-3.5 mr-1" />
          Upload New Document
        </Button>
      </div>

      {/* Documents List */}
      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
          Enrolled Student Documents ({documents.length})
        </h3>

        <div className="divide-y divide-border/60">
          {documents.map((doc) => (
            <div key={doc.id} className="py-3.5 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-lg bg-blue-50 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-text-primary text-sm">{doc.title}</h4>
                  <p className="text-[11px] text-text-secondary capitalize mt-0.5">
                    Category: {doc.documentType.replace('_', ' ')} • Uploaded: {formatDate(doc.uploadedAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <StatusBadge status={doc.status} />
                <a
                  href={`#`}
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info(`Downloading preview of ${doc.title}`);
                  }}
                  className="inline-flex items-center text-xs text-primary font-medium hover:underline"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  View File
                </a>
              </div>
            </div>
          ))}

          {documents.length === 0 && (
            <p className="text-xs text-text-secondary py-8 text-center">No documents uploaded yet.</p>
          )}
        </div>
      </Card>

      {/* UPLOAD MODAL */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen} title="Upload Verification Document" maxWidth="md">
        <form onSubmit={handleUpload} className="space-y-4">
          <Input
            label="Document Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. B.E. Graduation Transcript or Government ID"
          />

          <Select
            label="Document Type"
            value={form.documentType}
            onChange={(e) => setForm({ ...form, documentType: e.target.value as any })}
          >
            <option value="educational_certificate">Educational Certificate / Marksheet</option>
            <option value="government_id">Government ID (Aadhaar / Voter ID)</option>
            <option value="passport_photo">Passport Photo</option>
            <option value="resume">Resume / CV</option>
            <option value="other">Other Document</option>
          </Select>

          <div className="border border-dashed border-border rounded-lg p-6 text-center text-xs text-text-secondary bg-slate-50">
            <FolderOpen className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="font-semibold text-text-primary">Click to choose file or drag and drop</p>
            <p className="text-[10px] text-slate-400 mt-0.5">PDF, PNG, JPG up to 10MB</p>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Upload for Review</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
