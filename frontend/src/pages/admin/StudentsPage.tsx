import React, { useState, useEffect } from 'react';
import {
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  getCourses,
  getBatches,
  getInvoices,
  subscribeToStore,
} from '../../services/store';
import { Student, AdmissionStatus } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Textarea } from '../../components/ui/input';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { formatDate, formatCurrency, generateStudentId } from '../../lib/utils';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Search,
  Filter,
  Download,
  Upload,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  User,
} from 'lucide-react';

export const StudentsPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form tab in add modal
  const [formTab, setFormTab] = useState<'personal' | 'address' | 'academic' | 'guardian'>('personal');

  // Registration Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    dateOfBirth: '',
    gender: 'Male',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    address: '',
    area: '',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411005',
    country: 'India',
    highestEducation: 'B.E. Computer Science',
    college: 'Pune Institute of Computer Technology',
    qualification: 'Graduated 2024',
    enrolledCourseId: '',
    enrolledBatchId: '',
    admissionDate: new Date().toISOString().split('T')[0],
    admissionStatus: 'enrolled' as AdmissionStatus,
    parentName: '',
    parentPhone: '',
    emergencyContact: '',
    referredBy: '',
    purposeOfJoining: '',
    status: 'active' as Student['status'],
    notes: '',
  });

  // CSV Import state
  const [csvRaw, setCsvRaw] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const students = getStudents();
  const courses = getCourses();
  const batches = getBatches();
  const invoices = getInvoices();

  const handleOpenAdd = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      alternatePhone: '',
      dateOfBirth: '2002-01-01',
      gender: 'Male',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      address: '',
      area: '',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411005',
      country: 'India',
      highestEducation: 'B.E. Computer Science',
      college: 'PICT Pune',
      qualification: 'Graduated 2024',
      enrolledCourseId: courses[0]?.id || '',
      enrolledBatchId: batches[0]?.id || '',
      admissionDate: new Date().toISOString().split('T')[0],
      admissionStatus: 'enrolled',
      parentName: '',
      parentPhone: '',
      emergencyContact: '',
      referredBy: '',
      purposeOfJoining: 'Career upskilling and placement assistance.',
      status: 'active',
      notes: '',
    });
    setFormTab('personal');
    setAddModalOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.email) {
      toast.error('Please fill in candidate name, phone, and email');
      return;
    }

    const created = addStudent(formData);
    toast.success(`Student registered successfully: ${created.fullName} (${created.studentId})`);
    setAddModalOpen(false);
    navigate(`/admin/students/${created.id}`);
  };

  const handleOpenEdit = (student: Student) => {
    setSelectedStudent(student);
    setFormData({
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      alternatePhone: student.alternatePhone || '',
      dateOfBirth: student.dateOfBirth || '',
      gender: student.gender || 'Male',
      avatarUrl: student.avatarUrl || '',
      address: student.address || '',
      area: student.area || '',
      city: student.city || 'Pune',
      state: student.state || 'Maharashtra',
      pinCode: student.pinCode || '',
      country: student.country || 'India',
      highestEducation: student.highestEducation || '',
      college: student.college || '',
      qualification: student.qualification || '',
      enrolledCourseId: student.enrolledCourseId,
      enrolledBatchId: student.enrolledBatchId || '',
      admissionDate: student.admissionDate,
      admissionStatus: student.admissionStatus,
      parentName: student.parentName || '',
      parentPhone: student.parentPhone || '',
      emergencyContact: student.emergencyContact || '',
      referredBy: student.referredBy || '',
      purposeOfJoining: student.purposeOfJoining || '',
      status: student.status,
      notes: student.notes || '',
    });
    setEditModalOpen(true);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    updateStudent(selectedStudent.id, formData);
    toast.success('Student records updated');
    setEditModalOpen(false);
  };

  const handleDelete = () => {
    if (!selectedStudent) return;
    deleteStudent(selectedStudent.id);
    toast.success('Student record deleted');
    setDeleteModalOpen(false);
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      'Student ID',
      'Full Name',
      'Email',
      'Phone',
      'Course',
      'Batch',
      'Admission Date',
      'Status',
    ];
    const rows = students.map((s) => {
      const crs = courses.find((c) => c.id === s.enrolledCourseId);
      const bat = batches.find((b) => b.id === s.enrolledBatchId);
      return [
        s.studentId,
        `"${s.fullName}"`,
        s.email,
        s.phone,
        `"${crs?.title || ''}"`,
        `"${bat?.name || ''}"`,
        s.admissionDate,
        s.status,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `students_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Student database exported to CSV');
  };

  // CSV Bulk Import
  const handleImportCSV = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvRaw.trim()) {
      toast.error('Please paste CSV data');
      return;
    }

    try {
      const lines = csvRaw.trim().split('\n');
      let count = 0;
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
        if (parts.length >= 3 && parts[0]) {
          addStudent({
            fullName: parts[0],
            email: parts[1] || `${parts[0].toLowerCase().replace(/\s+/g, '.')}@student.infinitytechnohub.com`,
            phone: parts[2] || '+91 98000 00000',
            enrolledCourseId: courses[0]?.id || '',
            enrolledBatchId: batches[0]?.id || '',
            admissionDate: new Date().toISOString().split('T')[0],
            admissionStatus: 'enrolled',
            status: 'active',
          });
          count++;
        }
      }
      toast.success(`Successfully imported ${count} students`);
      setImportModalOpen(false);
      setCsvRaw('');
    } catch (err: any) {
      toast.error('CSV import format error: ' + err.message);
    }
  };

  // Filtering
  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      s.fullName.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.phone.includes(q);

    const matchesCourse = courseFilter === 'all' || s.enrolledCourseId === courseFilter;
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchesBatch = batchFilter === 'all' || s.enrolledBatchId === batchFilter;

    return matchesSearch && matchesCourse && matchesStatus && matchesBatch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Student Management Directory</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Central repository of enrolled candidates, academic lifecycle, fee balances, and 360° student records.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => setImportModalOpen(true)}>
            <Upload className="h-3.5 w-3.5 mr-1" />
            Import CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-3.5 w-3.5 mr-1" />
            Export CSV
          </Button>
          <Button size="sm" onClick={handleOpenAdd}>
            <UserPlus className="h-3.5 w-3.5 mr-1" />
            Register Student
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
              placeholder="Search by student name, ID, contact number or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
            />
          </div>

          <div className="flex items-center space-x-2">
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

            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none"
            >
              <option value="all">All Batches</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="suspended">Suspended</option>
              <option value="dropped">Dropped</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Main Student Directory Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Student Profile</th>
                <th className="py-3 px-4">Enrolled Program</th>
                <th className="py-3 px-4">Allocated Batch</th>
                <th className="py-3 px-4">Admission Date</th>
                <th className="py-3 px-4">Fee Balance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filteredStudents.map((student) => {
                const course = courses.find((c) => c.id === student.enrolledCourseId);
                const batch = batches.find((b) => b.id === student.enrolledBatchId);
                const invoice = invoices.find((i) => i.studentId === student.id);

                return (
                  <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Student ID */}
                    <td className="py-3 px-4 font-mono font-semibold text-primary">
                      <Link to={`/admin/students/${student.id}`} className="hover:underline">
                        {student.studentId}
                      </Link>
                    </td>

                    {/* Student Name & Photo */}
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2.5">
                        <div className="h-8 w-8 rounded-full bg-slate-100 overflow-hidden shrink-0 border border-border">
                          <img
                            src={student.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                            alt={student.fullName}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <Link
                            to={`/admin/students/${student.id}`}
                            className="font-bold text-text-primary hover:text-primary transition-colors block"
                          >
                            {student.fullName}
                          </Link>
                          <p className="text-[10px] text-text-secondary">{student.phone} • {student.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Program */}
                    <td className="py-3 px-4">
                      <span className="font-medium text-text-primary">{course?.title || '—'}</span>
                      <p className="text-[10px] text-text-secondary">{course?.code || ''}</p>
                    </td>

                    {/* Batch */}
                    <td className="py-3 px-4 text-text-secondary">
                      <span className="font-medium text-text-primary">{batch?.name || 'Unassigned'}</span>
                      <p className="text-[10px]">{batch?.timetable || ''}</p>
                    </td>

                    {/* Admission Date */}
                    <td className="py-3 px-4 text-text-secondary">{formatDate(student.admissionDate)}</td>

                    {/* Fee Status */}
                    <td className="py-3 px-4">
                      {invoice ? (
                        <div>
                          <p className={`font-semibold ${invoice.balanceAmount > 0 ? 'text-danger' : 'text-success'}`}>
                            {invoice.balanceAmount > 0 ? formatCurrency(invoice.balanceAmount) : 'Settled'}
                          </p>
                          <StatusBadge status={invoice.status} />
                        </div>
                      ) : (
                        <span className="text-slate-400">No invoice</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <StatusBadge status={student.status} />
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right space-x-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/admin/students/${student.id}`)}
                        className="h-7 text-xs text-primary border-primary/30 hover:bg-primary-subtle"
                        title="Open 360° Profile"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        360° Profile
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenEdit(student)}
                        className="h-7 w-7 p-0"
                        title="Edit Details"
                      >
                        <Edit2 className="h-3.5 w-3.5 text-text-secondary" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedStudent(student);
                          setDeleteModalOpen(true);
                        }}
                        className="h-7 w-7 p-0 text-danger hover:bg-rose-50"
                        title="Archive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                );
              })}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-text-secondary">
                    No students found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="flex items-center justify-between p-3 border-t border-border bg-slate-50 text-xs text-text-secondary">
          <span>Showing {filteredStudents.length} of {students.length} students</span>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" disabled className="h-7 text-xs">
              <ChevronLeft className="h-3 w-3 mr-1" />
              Previous
            </Button>
            <Button size="sm" variant="outline" disabled className="h-7 text-xs">
              Next
              <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        </div>
      </Card>

      {/* REGISTER STUDENT MULTI-SECTION MODAL */}
      <Dialog
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        title="Student Registration Form"
        description="Comprehensive admission onboarding. Automatically provisions a unique Student ID and course enrollment."
        maxWidth="2xl"
      >
        {/* Step Tabs */}
        <div className="flex items-center space-x-2 border-b border-border pb-3 mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFormTab('personal')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${formTab === 'personal' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          >
            1. Personal Info
          </button>
          <button
            type="button"
            onClick={() => setFormTab('address')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${formTab === 'address' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          >
            2. Address
          </button>
          <button
            type="button"
            onClick={() => setFormTab('academic')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${formTab === 'academic' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          >
            3. Academic & Course
          </button>
          <button
            type="button"
            onClick={() => setFormTab('guardian')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${formTab === 'guardian' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          >
            4. Guardian & Notes
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          {formTab === 'personal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Full Legal Name"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Rohan Sunil Mehta"
                />
                <Input
                  label="Contact Phone Number"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="rohan@example.com"
                />
                <Input
                  label="Alternate Phone"
                  value={formData.alternatePhone}
                  onChange={(e) => setFormData({ ...formData, alternatePhone: e.target.value })}
                  placeholder="e.g. +91 98765 00000"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Date of Birth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
                <Select
                  label="Gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
                <Input
                  label="Profile Photo URL"
                  value={formData.avatarUrl}
                  onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                />
              </div>
            </div>
          )}

          {formTab === 'address' && (
            <div className="space-y-4">
              <Input
                label="Street Address / Flat / Building"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Flat 304, Green Park Heights"
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Area / Locality"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  placeholder="Aundh"
                />
                <Input
                  label="City"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Pune"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="State"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                />
                <Input
                  label="PIN Code"
                  value={formData.pinCode}
                  onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                  placeholder="411007"
                />
                <Input
                  label="Country"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </div>
            </div>
          )}

          {formTab === 'academic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Highest Education"
                  value={formData.highestEducation}
                  onChange={(e) => setFormData({ ...formData, highestEducation: e.target.value })}
                  placeholder="B.E. Computer Science"
                />
                <Input
                  label="College / Institute Attended"
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  placeholder="Pune Institute of Computer Technology"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Enrolled Program"
                  required
                  value={formData.enrolledCourseId}
                  onChange={(e) => {
                    const cId = e.target.value;
                    const matching = batches.filter((b) => b.courseId === cId);
                    setFormData({
                      ...formData,
                      enrolledCourseId: cId,
                      enrolledBatchId: matching[0]?.id || '',
                    });
                  }}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({formatCurrency(c.feeAmount)})
                    </option>
                  ))}
                </Select>

                <Select
                  label="Allocated Batch"
                  value={formData.enrolledBatchId}
                  onChange={(e) => setFormData({ ...formData, enrolledBatchId: e.target.value })}
                >
                  {batches
                    .filter((b) => !formData.enrolledCourseId || b.courseId === formData.enrolledCourseId)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.timetable})
                      </option>
                    ))}
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Admission Date"
                  type="date"
                  value={formData.admissionDate}
                  onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                />
                <Select
                  label="Student Status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="suspended">Suspended</option>
                </Select>
              </div>
            </div>
          )}

          {formTab === 'guardian' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Parent / Guardian Name"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  placeholder="Sunil Mehta"
                />
                <Input
                  label="Parent Contact Number"
                  value={formData.parentPhone}
                  onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                  placeholder="+91 98765 11111"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Emergency Contact"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  placeholder="Emergency Phone & Relation"
                />
                <Input
                  label="Referred By"
                  value={formData.referredBy}
                  onChange={(e) => setFormData({ ...formData, referredBy: e.target.value })}
                  placeholder="Friend, Alumni, Website"
                />
              </div>

              <Textarea
                label="Purpose of Joining & Career Aspirations"
                value={formData.purposeOfJoining}
                onChange={(e) => setFormData({ ...formData, purposeOfJoining: e.target.value })}
                placeholder="Candidate expectations and placement aspirations..."
              />
            </div>
          )}

          {/* Modal Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>

            <div className="flex space-x-2">
              {formTab !== 'personal' && (
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    if (formTab === 'address') setFormTab('personal');
                    if (formTab === 'academic') setFormTab('address');
                    if (formTab === 'guardian') setFormTab('academic');
                  }}
                >
                  Back
                </Button>
              )}

              {formTab !== 'guardian' ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (formTab === 'personal') setFormTab('address');
                    else if (formTab === 'address') setFormTab('academic');
                    else if (formTab === 'academic') setFormTab('guardian');
                  }}
                >
                  Continue
                </Button>
              ) : (
                <Button type="submit" variant="primary">
                  Confirm Registration & Create Student
                </Button>
              )}
            </div>
          </div>
        </form>
      </Dialog>

      {/* EDIT STUDENT MODAL */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen} title="Edit Student Profile" maxWidth="lg">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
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
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Select
              label="Program"
              value={formData.enrolledCourseId}
              onChange={(e) => setFormData({ ...formData, enrolledCourseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Batch"
              value={formData.enrolledBatchId}
              onChange={(e) => setFormData({ ...formData, enrolledBatchId: e.target.value })}
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="suspended">Suspended</option>
              <option value="dropped">Dropped</option>
            </Select>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Dialog>

      {/* CSV IMPORT MODAL */}
      <Dialog
        open={importModalOpen}
        onOpenChange={setImportModalOpen}
        title="Bulk Import Students via CSV"
        description="Paste comma-separated student rows (Full Name, Email, Phone) to rapidly enroll a cohort."
        maxWidth="lg"
      >
        <form onSubmit={handleImportCSV} className="space-y-4">
          <Textarea
            label="CSV Data"
            rows={7}
            value={csvRaw}
            onChange={(e) => setCsvRaw(e.target.value)}
            placeholder="Full Name, Email, Phone&#10;Gaurav Sharma, gaurav@example.com, +91 98221 11223&#10;Pooja Deshpande, pooja@example.com, +91 98221 44556"
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Execute Import</Button>
          </div>
        </form>
      </Dialog>

      {/* DELETE CONFIRM */}
      <ConfirmModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete / Archive Student"
        message={`Are you sure you want to remove ${selectedStudent?.fullName} (${selectedStudent?.studentId}) from the student directory?`}
        confirmLabel="Confirm Archive"
        onConfirm={handleDelete}
      />
    </div>
  );
};
