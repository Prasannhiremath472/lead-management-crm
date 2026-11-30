import React, { useState, useEffect } from 'react';
import {
  getEnquiries,
  addEnquiry,
  updateEnquiry,
  deleteEnquiry,
  convertEnquiryToAdmission,
  getCourses,
  getStaff,
  getBatches,
  subscribeToStore,
} from '../../services/store';
import { Enquiry, LeadStatus } from '../../types';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Textarea } from '../../components/ui/input';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { formatDate, formatCurrency } from '../../lib/utils';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Search,
  Filter,
  Phone,
  Mail,
  Calendar,
  ArrowRight,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Layers,
  List,
} from 'lucide-react';

export const EnquiriesPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [viewMode, setViewMode] = useState<'pipeline' | 'table'>('pipeline');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [courseFilter, setCourseFilter] = useState<string>('all');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Selected item
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    courseId: '',
    source: 'Website',
    status: 'new' as LeadStatus,
    counsellorId: '',
    followUpDate: '',
    notes: '',
  });

  // Conversion form state
  const [convertData, setConvertData] = useState({
    courseId: '',
    batchId: '',
    admissionFee: 15000,
    paymentMethod: 'upi' as const,
    transactionRef: '',
  });

  const navigate = useNavigate();

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const enquiries = getEnquiries();
  const courses = getCourses();
  const staff = getStaff();
  const batches = getBatches();

  // Filtered
  const filteredEnquiries = enquiries.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.phone.includes(search) ||
      (e.email && e.email.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    const matchesCourse = courseFilter === 'all' || e.courseId === courseFilter;

    return matchesSearch && matchesStatus && matchesCourse;
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      courseId: courses[0]?.id || '',
      source: 'Website',
      status: 'new',
      counsellorId: staff.find((s) => s.role === 'counsellor')?.id || '',
      followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: '',
    });
    setAddModalOpen(true);
  };

  const handleOpenEdit = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setFormData({
      name: enquiry.name,
      email: enquiry.email,
      phone: enquiry.phone,
      courseId: enquiry.courseId,
      source: enquiry.source,
      status: enquiry.status,
      counsellorId: enquiry.counsellorId || '',
      followUpDate: enquiry.followUpDate || '',
      notes: enquiry.notes || '',
    });
    setEditModalOpen(true);
  };

  const handleOpenConvert = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    const crs = courses.find((c) => c.id === enquiry.courseId) || courses[0];
    const matchingBatches = batches.filter((b) => b.courseId === crs?.id);
    setConvertData({
      courseId: crs?.id || '',
      batchId: matchingBatches[0]?.id || '',
      admissionFee: 15000,
      paymentMethod: 'upi',
      transactionRef: 'UPI-' + Date.now().toString().slice(-6),
    });
    setConvertModalOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error('Please fill in candidate name and phone');
      return;
    }
    addEnquiry(formData);
    toast.success('Lead enquiry created successfully');
    setAddModalOpen(false);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    updateEnquiry(selectedEnquiry.id, formData);
    toast.success('Lead details updated');
    setEditModalOpen(false);
  };

  const handleDelete = () => {
    if (!selectedEnquiry) return;
    deleteEnquiry(selectedEnquiry.id);
    toast.success('Lead deleted/archived');
    setDeleteModalOpen(false);
  };

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;

    try {
      const student = convertEnquiryToAdmission(selectedEnquiry.id, {
        courseId: convertData.courseId,
        batchId: convertData.batchId,
        admissionFee: Number(convertData.admissionFee),
        paymentMethod: convertData.paymentMethod,
        transactionRef: convertData.transactionRef,
      });

      toast.success(`Enquiry converted to Student: ${student.fullName} (${student.studentId})`);
      setConvertModalOpen(false);
      navigate(`/admin/students/${student.id}`);
    } catch (err: any) {
      toast.error(err.message || 'Conversion failed');
    }
  };

  const pipelineStages: { key: LeadStatus; label: string; color: string }[] = [
    { key: 'new', label: 'New Inbound', color: 'border-blue-400' },
    { key: 'contacted', label: 'Contacted', color: 'border-sky-400' },
    { key: 'interested', label: 'Interested / Demo', color: 'border-amber-400' },
    { key: 'follow_up', label: 'Follow-Up Due', color: 'border-orange-400' },
    { key: 'converted', label: 'Converted to Admission', color: 'border-emerald-500' },
    { key: 'not_interested', label: 'Lost / Closed', color: 'border-slate-300' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Enquiries & Lead CRM</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Manage prospective student inquiries, schedule follow-ups, and convert qualified leads into admissions.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* View toggle */}
          <div className="flex items-center border border-border rounded-lg bg-white p-0.5">
            <button
              onClick={() => setViewMode('pipeline')}
              className={`p-1.5 rounded text-xs font-medium flex items-center space-x-1 ${viewMode === 'pipeline' ? 'bg-primary-subtle text-primary' : 'text-text-secondary'}`}
              title="Pipeline View"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pipeline</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded text-xs font-medium flex items-center space-x-1 ${viewMode === 'table' ? 'bg-primary-subtle text-primary' : 'text-text-secondary'}`}
              title="Table View"
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <Button size="sm" onClick={handleOpenAdd}>
            <UserPlus className="h-3.5 w-3.5 mr-1" />
            Add New Lead
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search leads by name, phone or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none"
            >
              <option value="all">All Lead Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="interested">Interested</option>
              <option value="follow_up">Follow Up</option>
              <option value="converted">Converted</option>
              <option value="not_interested">Not Interested</option>
            </select>

            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none"
            >
              <option value="all">All Programs</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* PIPELINE KANBAN VIEW */}
      {viewMode === 'pipeline' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3.5 overflow-x-auto pb-4">
          {pipelineStages.map((stage) => {
            const stageLeads = filteredEnquiries.filter((e) => e.status === stage.key);
            return (
              <div key={stage.key} className="bg-slate-100/60 rounded-xl p-3 flex flex-col min-w-[240px]">
                {/* Column Header */}
                <div className={`flex items-center justify-between pb-2 border-b-2 ${stage.color} mb-3`}>
                  <span className="text-xs font-bold text-text-primary">{stage.label}</span>
                  <span className="h-5 w-5 rounded-full bg-white border border-border text-[10px] font-bold flex items-center justify-center text-text-secondary">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Column Cards */}
                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[calc(100vh-22rem)]">
                  {stageLeads.map((lead) => {
                    const course = courses.find((c) => c.id === lead.courseId);
                    return (
                      <Card
                        key={lead.id}
                        className="p-3 hover:shadow-subtle hover:border-slate-300 transition-all cursor-pointer bg-white"
                      >
                        <div className="flex items-start justify-between">
                          <h4 className="text-xs font-bold text-text-primary">{lead.name}</h4>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEdit(lead);
                              }}
                              className="p-1 text-slate-400 hover:text-text-primary rounded"
                              title="Edit"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEnquiry(lead);
                                setDeleteModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-danger rounded"
                              title="Delete"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-2 space-y-1 text-[11px] text-text-secondary">
                          <div className="flex items-center space-x-1.5">
                            <Phone className="h-3 w-3 text-slate-400" />
                            <span>{lead.phone}</span>
                          </div>
                          {course && (
                            <div className="truncate text-primary font-medium">
                              {course.title}
                            </div>
                          )}
                          {lead.followUpDate && (
                            <div className="flex items-center space-x-1.5 text-amber-600 font-medium pt-1">
                              <Calendar className="h-3 w-3" />
                              <span>Follow up: {formatDate(lead.followUpDate)}</span>
                            </div>
                          )}
                        </div>

                        {lead.notes && (
                          <p className="mt-2 text-[10px] text-slate-500 bg-slate-50 p-1.5 rounded border border-border/70 line-clamp-2">
                            "{lead.notes}"
                          </p>
                        )}

                        {/* Convert to Admission Action Button */}
                        {lead.status !== 'converted' && (
                          <div className="mt-3 pt-2 border-t border-border flex justify-end">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenConvert(lead);
                              }}
                              className="h-7 text-[11px] px-2 text-primary border-primary/30 hover:bg-primary-subtle"
                            >
                              Convert to Student →
                            </Button>
                          </div>
                        )}
                        {lead.status === 'converted' && (
                          <div className="mt-2 text-[10px] text-emerald-600 font-semibold flex items-center">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Admitted to Academy
                          </div>
                        )}
                      </Card>
                    );
                  })}

                  {stageLeads.length === 0 && (
                    <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-border rounded-lg">
                      No leads
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Candidate Name</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">Interested Course</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Follow-up Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filteredEnquiries.map((enq) => {
                  const course = courses.find((c) => c.id === enq.courseId);
                  return (
                    <tr key={enq.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-semibold text-text-primary">{enq.name}</td>
                      <td className="py-3 px-4">
                        <p className="font-medium">{enq.phone}</p>
                        <p className="text-[10px] text-text-secondary">{enq.email || 'No email'}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-text-primary">{course?.title || 'General Enquiry'}</span>
                      </td>
                      <td className="py-3 px-4 text-text-secondary">{enq.source}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={enq.status} />
                      </td>
                      <td className="py-3 px-4 text-text-secondary">{formatDate(enq.followUpDate)}</td>
                      <td className="py-3 px-4 text-right space-x-1">
                        {enq.status !== 'converted' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenConvert(enq)}
                            className="h-7 text-xs text-primary border-primary/30"
                          >
                            Convert
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEdit(enq)}
                          className="h-7 w-7 p-0"
                        >
                          <Edit2 className="h-3.5 w-3.5 text-text-secondary" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setSelectedEnquiry(enq);
                            setDeleteModalOpen(true);
                          }}
                          className="h-7 w-7 p-0 text-danger hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ADD LEAD MODAL */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen} title="Record New Candidate Enquiry" maxWidth="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Rahul Sharma"
            />
            <Input
              label="Contact Phone"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 98230 00000"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="rahul@example.com"
            />
            <Select
              label="Interested Program"
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({formatCurrency(c.feeAmount)})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Lead Source"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
            >
              <option value="Website">Website</option>
              <option value="Instagram Ad">Instagram Ad</option>
              <option value="Google Search">Google Search</option>
              <option value="Campus Walk-in">Campus Walk-in</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Referral">Referral</option>
            </Select>

            <Select
              label="Lead Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="new">New Inbound</option>
              <option value="contacted">Contacted</option>
              <option value="interested">Interested</option>
              <option value="follow_up">Follow Up</option>
              <option value="converted">Converted</option>
              <option value="not_interested">Not Interested</option>
            </Select>

            <Input
              label="Follow-Up Date"
              type="date"
              value={formData.followUpDate}
              onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
            />
          </div>

          <Textarea
            label="Counsellor Discussion Notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Student background, goals, schedule preference, questions raised..."
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Enquiry</Button>
          </div>
        </form>
      </Dialog>

      {/* EDIT MODAL */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen} title="Edit Lead Details" maxWidth="lg">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Phone"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Select
              label="Program"
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="interested">Interested</option>
              <option value="follow_up">Follow Up</option>
              <option value="converted">Converted</option>
              <option value="not_interested">Not Interested</option>
            </Select>
            <Input
              label="Next Follow Up"
              type="date"
              value={formData.followUpDate}
              onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
            />
            <Select
              label="Source"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
            >
              <option value="Website">Website</option>
              <option value="Instagram Ad">Instagram Ad</option>
              <option value="Google Search">Google Search</option>
              <option value="Campus Walk-in">Campus Walk-in</option>
              <option value="LinkedIn">LinkedIn</option>
            </Select>
          </div>

          <Textarea
            label="Notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Update Lead</Button>
          </div>
        </form>
      </Dialog>

      {/* CONVERT ENQUIRY INTO ADMISSION MODAL (WORKFLOW 1) */}
      <Dialog
        open={convertModalOpen}
        onOpenChange={setConvertModalOpen}
        title={`Convert Lead to Student Admission: ${selectedEnquiry?.name}`}
        description="This will automatically enroll the candidate, assign a unique Student ID, allocate their batch, and generate their official tuition fee invoice."
        maxWidth="lg"
      >
        <form onSubmit={handleConvert} className="space-y-4">
          <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-200/60 text-xs text-blue-900 space-y-1">
            <p className="font-semibold">Candidate: {selectedEnquiry?.name} ({selectedEnquiry?.phone})</p>
            <p className="text-[11px] text-blue-800">
              Upon conversion, the student will be granted access to the Student Portal with their student ID.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Enrolled Program"
              value={convertData.courseId}
              onChange={(e) => {
                const cId = e.target.value;
                const crs = courses.find((c) => c.id === cId);
                const matchingBatches = batches.filter((b) => b.courseId === cId);
                setConvertData({
                  ...convertData,
                  courseId: cId,
                  batchId: matchingBatches[0]?.id || '',
                  admissionFee: crs ? Math.round(crs.feeAmount / 3) : 15000,
                });
              }}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} — {formatCurrency(c.feeAmount)}
                </option>
              ))}
            </Select>

            <Select
              label="Allocated Batch"
              value={convertData.batchId}
              onChange={(e) => setConvertData({ ...convertData, batchId: e.target.value })}
            >
              {batches
                .filter((b) => b.courseId === convertData.courseId)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.timetable})
                  </option>
                ))}
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Admission Token Fee (₹)"
              type="number"
              required
              value={convertData.admissionFee}
              onChange={(e) => setConvertData({ ...convertData, admissionFee: Number(e.target.value) })}
            />
            <Select
              label="Payment Method"
              value={convertData.paymentMethod}
              onChange={(e) => setConvertData({ ...convertData, paymentMethod: e.target.value as any })}
            >
              <option value="upi">UPI (GPay / PhonePe)</option>
              <option value="bank_transfer">Bank Transfer (NEFT/IMPS)</option>
              <option value="card">Debit / Credit Card</option>
              <option value="cash">Cash</option>
            </Select>
            <Input
              label="Transaction Ref / Receipt"
              value={convertData.transactionRef}
              onChange={(e) => setConvertData({ ...convertData, transactionRef: e.target.value })}
              placeholder="e.g. UPI/12345/OKHDFC"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setConvertModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="success">
              Complete Admission & Open 360° Profile
            </Button>
          </div>
        </form>
      </Dialog>

      {/* DELETE CONFIRM */}
      <ConfirmModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Archive / Delete Lead"
        message={`Are you sure you want to delete lead enquiry for ${selectedEnquiry?.name}? This action can be undone from system backup.`}
        confirmLabel="Delete Lead"
        onConfirm={handleDelete}
      />
    </div>
  );
};
