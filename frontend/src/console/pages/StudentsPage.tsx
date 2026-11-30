import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Download,
  Upload,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  FileSpreadsheet,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { Student } from '@/console/types';
import { formatDate, formatCurrency } from '@/console/utils/formatters';

export function StudentsPage() {
  const navigate = useNavigate();
  const { students, courses, batches, addStudent, updateStudent, deleteStudent } = useDataStore();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Student>>({
    full_name: '',
    email: '',
    phone: '',
    gender: 'Male',
    date_of_birth: '2002-01-01',
    address: '',
    city: 'Pune',
    state: 'Maharashtra',
    pin_code: '411001',
    highest_education: 'B.E. / B.Tech',
    college: '',
    enrolled_course_id: courses[0]?.id || '',
    enrolled_batch_id: batches[0]?.id || '',
    parent_name: '',
    parent_phone: '',
    emergency_contact: '',
    status: 'active',
    notes: '',
  });

  // Filtered and Sorted Students
  const filteredStudents = useMemo(() => {
    return students.filter(st => {
      const matchSearch =
        st.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        st.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        st.phone.includes(searchTerm) ||
        st.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchCourse = selectedCourse === 'all' || st.enrolled_course_id === selectedCourse;
      const matchStatus = selectedStatus === 'all' || st.status === selectedStatus;
      const matchBatch = selectedBatch === 'all' || st.enrolled_batch_id === selectedBatch;

      return matchSearch && matchCourse && matchStatus && matchBatch;
    });
  }, [students, searchTerm, selectedCourse, selectedStatus, selectedBatch]);

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / pageSize) || 1;
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // CSV Export
  const exportToCSV = () => {
    const headers = ['Student ID', 'Full Name', 'Email', 'Phone', 'Course', 'Batch', 'Admission Date', 'Status', 'Total Paid', 'Total Due'];
    const rows = filteredStudents.map(s => [
      s.student_id,
      `"${s.full_name}"`,
      s.email,
      s.phone,
      `"${s.course_title || ''}"`,
      `"${s.batch_name || ''}"`,
      s.admission_date,
      s.status,
      s.total_paid || 0,
      s.total_due || 0,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Students_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name || !formData.phone) return;
    addStudent(formData);
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !formData.full_name) return;
    updateStudent(selectedStudent.id, formData);
    setIsEditModalOpen(false);
    setSelectedStudent(null);
  };

  const handleDeleteConfirm = () => {
    if (selectedStudent) {
      deleteStudent(selectedStudent.id);
      setIsDeleteModalOpen(false);
      setSelectedStudent(null);
    }
  };

  const openEditModal = (st: Student) => {
    setSelectedStudent(st);
    setFormData({
      full_name: st.full_name,
      email: st.email,
      phone: st.phone,
      gender: st.gender,
      date_of_birth: st.date_of_birth,
      address: st.address,
      city: st.city,
      state: st.state,
      pin_code: st.pin_code,
      highest_education: st.highest_education,
      college: st.college,
      enrolled_course_id: st.enrolled_course_id,
      enrolled_batch_id: st.enrolled_batch_id,
      parent_name: st.parent_name,
      parent_phone: st.parent_phone,
      emergency_contact: st.emergency_contact,
      status: st.status,
      notes: st.notes,
    });
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Student Management Directory</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Complete database of enrolled learners, academic history, payments, and Student 360° profiles.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" size="sm" onClick={() => setIsImportModalOpen(true)}>
            <Upload className="w-3.5 h-3.5 mr-1" /> Bulk Import
          </Button>
          <Button variant="secondary" size="sm" onClick={exportToCSV}>
            <Download className="w-3.5 h-3.5 mr-1" /> Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setFormData({
                full_name: '',
                email: '',
                phone: '',
                gender: 'Male',
                date_of_birth: '2002-01-01',
                address: '',
                city: 'Pune',
                state: 'Maharashtra',
                pin_code: '411001',
                highest_education: 'B.E. / B.Tech',
                college: '',
                enrolled_course_id: courses[0]?.id || '',
                enrolled_batch_id: batches[0]?.id || '',
                parent_name: '',
                parent_phone: '',
                emergency_contact: '',
                status: 'active',
                notes: '',
              });
              setIsAddModalOpen(true);
            }}
          >
            <UserPlus className="w-3.5 h-3.5 mr-1" /> Add New Student
          </Button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="lg:col-span-2">
            <Input
              placeholder="Search by name, Student ID, email or phone..."
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          {/* Course Filter */}
          <Select
            options={[
              { label: 'All Courses', value: 'all' },
              ...courses.map(c => ({ label: c.title, value: c.id })),
            ]}
            value={selectedCourse}
            onChange={e => {
              setSelectedCourse(e.target.value);
              setCurrentPage(1);
            }}
          />

          {/* Batch Filter */}
          <Select
            options={[
              { label: 'All Batches', value: 'all' },
              ...batches.map(b => ({ label: b.name, value: b.id })),
            ]}
            value={selectedBatch}
            onChange={e => {
              setSelectedBatch(e.target.value);
              setCurrentPage(1);
            }}
          />

          {/* Status Filter */}
          <Select
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Completed', value: 'completed' },
              { label: 'Dropped', value: 'dropped' },
              { label: 'Suspended', value: 'suspended' },
            ]}
            value={selectedStatus}
            onChange={e => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </Card>

      {/* Students Data Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Course & Batch</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">Admission Date</th>
                <th className="py-3 px-4">Fees Status</th>
                <th className="py-3 px-4">Academic Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map(st => (
                  <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Student Avatar & Name */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={st.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                          alt={st.full_name}
                          className="w-9 h-9 rounded-full object-cover border border-border"
                        />
                        <div>
                          <button
                            onClick={() => navigate(`/console/students/${st.id}`)}
                            className="font-bold text-text-primary hover:text-primary transition-colors text-left"
                          >
                            {st.full_name}
                          </button>
                          <p className="text-[10px] text-text-secondary">{st.highest_education || 'Student'}</p>
                        </div>
                      </div>
                    </td>

                    {/* Student ID */}
                    <td className="py-3 px-4 font-mono font-semibold text-primary">{st.student_id}</td>

                    {/* Course & Batch */}
                    <td className="py-3 px-4">
                      <p className="font-medium text-text-primary line-clamp-1">{st.course_title}</p>
                      <p className="text-[10px] text-text-secondary font-mono">{st.batch_name || 'Unassigned'}</p>
                    </td>

                    {/* Contact Info */}
                    <td className="py-3 px-4 text-text-secondary">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-text-secondary/70" />
                        <span>{st.phone}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px]">
                        <Mail className="w-3 h-3 text-text-secondary/70" />
                        <span className="truncate max-w-[140px]">{st.email}</span>
                      </div>
                    </td>

                    {/* Admission Date */}
                    <td className="py-3 px-4">{formatDate(st.admission_date)}</td>

                    {/* Fees Status */}
                    <td className="py-3 px-4">
                      <Badge status={st.fees_status || 'pending'} />
                      <div className="text-[10px] text-text-secondary mt-0.5">
                        Paid: {formatCurrency(st.total_paid || 0)}
                      </div>
                    </td>

                    {/* Academic Status */}
                    <td className="py-3 px-4">
                      <Badge status={st.status} />
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/console/students/${st.id}`)}
                          title="View 360° Profile"
                        >
                          <Eye className="w-3.5 h-3.5 text-text-secondary" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(st)}
                          title="Edit Details"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-primary" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedStudent(st);
                            setIsDeleteModalOpen(true);
                          }}
                          title="Archive / Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-danger" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-text-secondary">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40 text-text-secondary" />
                    <p className="font-semibold">No students found matching your filters</p>
                    <p className="text-xs mt-0.5">Try clearing your search query or changing the filter selections.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-border flex items-center justify-between text-xs text-text-secondary">
          <span>
            Showing <strong>{filteredStudents.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</strong> to{' '}
            <strong>{Math.min(currentPage * pageSize, filteredStudents.length)}</strong> of{' '}
            <strong>{filteredStudents.length}</strong> students
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </Button>
            <span className="px-2 font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Modal 1: Add Student */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Student"
        description="Enter comprehensive biographical, educational and contact information."
        size="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Aditi Deshmukh"
              value={formData.full_name}
              onChange={e => setFormData({ ...formData, full_name: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="aditi.deshmukh@gmail.com"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Phone Number"
              required
              placeholder="+91 98230 11223"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Date of Birth"
              type="date"
              value={formData.date_of_birth}
              onChange={e => setFormData({ ...formData, date_of_birth: e.target.value })}
            />
            <Select
              label="Gender"
              options={[
                { label: 'Male', value: 'Male' },
                { label: 'Female', value: 'Female' },
                { label: 'Other', value: 'Other' },
              ]}
              value={formData.gender}
              onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Enrolled Course"
              options={courses.map(c => ({ label: `${c.title} (₹${c.fee_amount})`, value: c.id }))}
              value={formData.enrolled_course_id}
              onChange={e => setFormData({ ...formData, enrolled_course_id: e.target.value })}
            />
            <Select
              label="Enrolled Batch"
              options={batches.map(b => ({ label: `${b.name} (${b.timetable || ''})`, value: b.id }))}
              value={formData.enrolled_batch_id}
              onChange={e => setFormData({ ...formData, enrolled_batch_id: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Highest Education"
              placeholder="e.g. B.E. Computer Science"
              value={formData.highest_education}
              onChange={e => setFormData({ ...formData, highest_education: e.target.value })}
            />
            <Input
              label="College / Institute"
              placeholder="e.g. Pune University"
              value={formData.college}
              onChange={e => setFormData({ ...formData, college: e.target.value })}
            />
            <Input
              label="City"
              value={formData.city}
              onChange={e => setFormData({ ...formData, city: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Parent / Guardian Name"
              placeholder="e.g. Ramesh Deshmukh"
              value={formData.parent_name}
              onChange={e => setFormData({ ...formData, parent_name: e.target.value })}
            />
            <Input
              label="Parent Phone"
              placeholder="+91 98221 00000"
              value={formData.parent_phone}
              onChange={e => setFormData({ ...formData, parent_phone: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Enroll Student
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Edit Student */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Student Profile"
        description={`Update records for ${selectedStudent?.full_name} (${selectedStudent?.student_id})`}
        size="lg"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={formData.full_name}
              onChange={e => setFormData({ ...formData, full_name: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Phone Number"
              required
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
            />
            <Select
              label="Academic Status"
              options={[
                { label: 'Active', value: 'active' },
                { label: 'Completed', value: 'completed' },
                { label: 'Dropped', value: 'dropped' },
                { label: 'Suspended', value: 'suspended' },
              ]}
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value as any })}
            />
            <Select
              label="Batch Allocation"
              options={batches.map(b => ({ label: b.name, value: b.id }))}
              value={formData.enrolled_batch_id}
              onChange={e => setFormData({ ...formData, enrolled_batch_id: e.target.value })}
            />
          </div>

          <Input
            label="Internal Notes"
            value={formData.notes}
            onChange={e => setFormData({ ...formData, notes: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 3: Bulk Import */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Bulk Student Import (CSV / Excel)"
        description="Upload a CSV file containing student records to batch enroll learners."
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-background/50 hover:bg-slate-50 transition-colors cursor-pointer">
            <FileSpreadsheet className="w-10 h-10 text-primary mx-auto mb-2" />
            <p className="text-xs font-semibold text-text-primary">Click to select CSV file or drag and drop</p>
            <p className="text-[10px] text-text-secondary mt-1">Accepts UTF-8 .csv or .xlsx up to 10MB</p>
          </div>
          <div className="p-3 bg-primary-50 rounded-lg text-xs text-primary flex items-start gap-2">
            <span>ℹ</span>
            <span>
              Expected columns: Full Name, Email, Phone, Gender, Highest Education, Course Code, Batch Code.
            </span>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsImportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                alert('Sample batch simulated: 5 records successfully validated.');
                setIsImportModalOpen(false);
              }}
            >
              Process Import
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal 4: Delete / Archive Confirmation */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Archive Student Record"
        description="Are you sure you want to archive this student?"
      >
        <div className="space-y-4 text-xs">
          <p className="text-text-primary">
            Student: <strong>{selectedStudent?.full_name}</strong> ({selectedStudent?.student_id})
          </p>
          <p className="text-text-secondary">
            This will archive the student record and remove them from active batch rosters, while preserving past fee invoices and receipts for compliance.
          </p>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>
              Archive Record
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
