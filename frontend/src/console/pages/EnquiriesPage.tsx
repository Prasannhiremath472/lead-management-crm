import React, { useState } from 'react';
import {
  MessageSquare,
  Plus,
  Search,
  Filter,
  UserCheck,
  Calendar,
  Phone,
  Mail,
  UserPlus,
  Clock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Enquiry, LeadStatus } from '@/console/types';
import { formatDate } from '@/console/utils/formatters';

export function EnquiriesPage() {
  const { enquiries, courses, batches, staff, addEnquiry, updateEnquiry, convertEnquiryToAdmission } = useDataStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');

  // Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [targetBatchId, setTargetBatchId] = useState(batches[0]?.id || '');

  const [formData, setFormData] = useState<Partial<Enquiry>>({
    name: '',
    email: '',
    phone: '',
    course_id: courses[0]?.id || '',
    source: 'Website',
    status: 'new',
    counsellor_id: staff.find(s => s.profile?.role === 'counsellor')?.id || staff[0]?.id || '',
    follow_up_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    notes: '',
  });

  const filteredEnquiries = enquiries.filter(e => {
    const matchSearch =
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.phone.includes(searchTerm) ||
      e.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    addEnquiry(formData);
    setIsCreateModalOpen(false);
  };

  const handleConvertSubmit = () => {
    if (selectedEnquiry) {
      convertEnquiryToAdmission(selectedEnquiry.id, targetBatchId);
      setIsConvertModalOpen(false);
      setSelectedEnquiry(null);
    }
  };

  const stages: { key: LeadStatus; label: string; color: string }[] = [
    { key: 'new', label: 'New Inquiries', color: 'border-blue-400' },
    { key: 'contacted', label: 'Contacted', color: 'border-indigo-400' },
    { key: 'interested', label: 'Interested / Demo', color: 'border-amber-400' },
    { key: 'follow_up', label: 'Follow Up Pending', color: 'border-orange-400' },
    { key: 'converted', label: 'Admitted / Converted', color: 'border-emerald-400' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Enquiries & Leads CRM</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Track inquiries, assign admission counsellors, schedule follow-ups and convert prospective leads.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border p-0.5 bg-background text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                viewMode === 'table' ? 'bg-card text-text-primary shadow-xs font-semibold' : 'text-text-secondary'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                viewMode === 'kanban' ? 'bg-card text-text-primary shadow-xs font-semibold' : 'text-text-secondary'
              }`}
            >
              Pipeline Kanban
            </button>
          </div>
          <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Enquiry Lead
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Input
              placeholder="Search enquiries by name, phone, or email..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <Select
            options={[
              { label: 'All Stages', value: 'all' },
              { label: 'New', value: 'new' },
              { label: 'Contacted', value: 'contacted' },
              { label: 'Interested', value: 'interested' },
              { label: 'Follow Up', value: 'follow_up' },
              { label: 'Converted', value: 'converted' },
            ]}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Table View */}
      {viewMode === 'table' ? (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">Prospect</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Interested Course</th>
                  <th className="py-3 px-4">Lead Source</th>
                  <th className="py-3 px-4">Assigned Counsellor</th>
                  <th className="py-3 px-4">Next Follow-up</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredEnquiries.map(enq => (
                  <tr key={enq.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-bold text-text-primary">{enq.name}</td>
                    <td className="py-3 px-4 text-text-secondary">
                      <div className="flex items-center gap-1 font-mono text-text-primary">
                        <Phone className="w-3 h-3 text-text-secondary" /> {enq.phone}
                      </div>
                      <div className="text-[10px]">{enq.email}</div>
                    </td>
                    <td className="py-3 px-4 font-medium text-text-primary">{enq.course_title}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                        {enq.source}
                      </span>
                    </td>
                    <td className="py-3 px-4">{enq.counsellor_name}</td>
                    <td className="py-3 px-4 font-semibold text-amber-700">{formatDate(enq.follow_up_date)}</td>
                    <td className="py-3 px-4">
                      <Badge status={enq.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      {enq.status !== 'converted' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setSelectedEnquiry(enq);
                            setIsConvertModalOpen(true);
                          }}
                        >
                          <UserPlus className="w-3.5 h-3.5 mr-1" /> Convert
                        </Button>
                      ) : (
                        <span className="text-emerald-700 font-semibold text-[11px] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Admitted
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Kanban Pipeline View */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {stages.map(stage => {
            const stageLeads = enquiries.filter(e => e.status === stage.key);
            return (
              <div key={stage.key} className="space-y-3">
                <div className={`p-2.5 rounded-lg bg-card border-t-4 border border-border shadow-xs ${stage.color}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs text-text-primary">{stage.label}</h3>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100">
                      {stageLeads.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {stageLeads.map(lead => (
                    <div
                      key={lead.id}
                      className="p-3 bg-card border border-border rounded-xl shadow-xs hover:border-primary/50 transition-all text-xs space-y-2 cursor-pointer"
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-bold text-text-primary">{lead.name}</span>
                        <span className="text-[10px] text-text-secondary">{lead.source}</span>
                      </div>
                      <p className="text-primary font-medium line-clamp-1">{lead.course_title}</p>
                      <p className="text-[11px] text-text-secondary font-mono">{lead.phone}</p>
                      <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[10px] text-text-secondary">
                        <span>Counsellor: {lead.counsellor_name?.split(' ')[0]}</span>
                        <span className="text-amber-700 font-medium">Due: {formatDate(lead.follow_up_date)}</span>
                      </div>
                      {lead.status !== 'converted' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full mt-1 text-[11px] py-1"
                          onClick={() => {
                            setSelectedEnquiry(lead);
                            setIsConvertModalOpen(true);
                          }}
                        >
                          Convert to Student
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Add Enquiry */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add New Enquiry Lead"
        description="Record prospective student inquiry and allocate to an admission counsellor."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Prospect Name"
            required
            placeholder="e.g. Nikita Kulkarni"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Phone Number"
              required
              placeholder="+91 98220 33445"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="nikita@example.com"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Interested Program"
              options={courses.map(c => ({ label: c.title, value: c.id }))}
              value={formData.course_id}
              onChange={e => setFormData({ ...formData, course_id: e.target.value })}
            />
            <Select
              label="Lead Source"
              options={[
                { label: 'Website Inquiry', value: 'Website' },
                { label: 'Campus Walk-in', value: 'Walk-in' },
                { label: 'Instagram Ads', value: 'Instagram Ads' },
                { label: 'Google Search', value: 'Google Search' },
                { label: 'Referral', value: 'Referral' },
              ]}
              value={formData.source}
              onChange={e => setFormData({ ...formData, source: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Assign Counsellor"
              options={staff.map(s => ({ label: s.profile?.full_name || s.staff_code, value: s.id }))}
              value={formData.counsellor_id}
              onChange={e => setFormData({ ...formData, counsellor_id: e.target.value })}
            />
            <Input
              label="Next Follow-up Date"
              type="date"
              value={formData.follow_up_date}
              onChange={e => setFormData({ ...formData, follow_up_date: e.target.value })}
            />
          </div>
          <Input
            label="Initial Conversation Notes"
            placeholder="Wants demo class for React and Supabase."
            value={formData.notes}
            onChange={e => setFormData({ ...formData, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Lead Record
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Convert Enquiry to Admission */}
      <Modal
        isOpen={isConvertModalOpen}
        onClose={() => setIsConvertModalOpen(false)}
        title="Convert Lead to Enrolled Student"
        description="Formalize admission, generate official student ID and allocate batch."
      >
        <div className="space-y-4 text-xs">
          <div className="p-3 bg-primary-50 rounded-lg border border-primary/20">
            <p className="font-bold text-primary">{selectedEnquiry?.name}</p>
            <p className="text-text-secondary mt-0.5">Phone: {selectedEnquiry?.phone} • Email: {selectedEnquiry?.email}</p>
            <p className="text-text-primary mt-1 font-medium">Selected Course: {selectedEnquiry?.course_title}</p>
          </div>

          <Select
            label="Allocate Academic Batch"
            options={batches.map(b => ({
              label: `${b.name} (${b.timetable || ''}) - Cap: ${b.capacity}`,
              value: b.id,
            }))}
            value={targetBatchId}
            onChange={e => setTargetBatchId(e.target.value)}
          />

          <p className="text-text-secondary">
            Upon confirmation, an official <strong>Student ID</strong> will be generated, the enquiry status updated to <strong>Converted</strong>, and the initial course fee invoice generated automatically.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setIsConvertModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConvertSubmit}>
              Confirm Admission
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
