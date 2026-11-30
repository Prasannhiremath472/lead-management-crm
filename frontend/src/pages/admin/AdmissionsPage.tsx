import React, { useState, useEffect } from 'react';
import {
  getStudents,
  getCourses,
  getBatches,
  updateStudent,
  addStudent,
  subscribeToStore,
} from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Plus,
} from 'lucide-react';

export const AdmissionsPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const students = getStudents();
  const courses = getCourses();
  const batches = getBatches();

  const handleUpdateStatus = (
    studentId: string,
    status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'enrolled'
  ) => {
    updateStudent(studentId, { admissionStatus: status });
    toast.success(`Admission status updated to ${status.replace('_', ' ').toUpperCase()}`);
  };

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchQ = s.fullName.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || s.admissionStatus === statusFilter;
    return matchQ && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Admission Management</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Review applicant qualifications, verify documents, assign student cohorts and grant enrolment status.
          </p>
        </div>

        <Link to="/admin/students">
          <Button size="sm">
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Admission Application
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search admissions by student name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none w-full sm:w-auto"
          >
            <option value="all">All Admission Statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="enrolled">Enrolled</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Selected Program</th>
                <th className="py-3 px-4">Assigned Cohort</th>
                <th className="py-3 px-4">Admission Date</th>
                <th className="py-3 px-4">Admission Status</th>
                <th className="py-3 px-4 text-right">Approval Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.map((s) => {
                const course = courses.find((c) => c.id === s.enrolledCourseId);
                const batch = batches.find((b) => b.id === s.enrolledBatchId);
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-primary">
                      <Link to={`/admin/students/${s.id}`} className="hover:underline">
                        {s.studentId}
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-text-primary">{s.fullName}</p>
                      <p className="text-[10px] text-text-secondary">{s.phone} • {s.highestEducation}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-text-primary">{course?.title || '—'}</td>
                    <td className="py-3 px-4 text-text-secondary">{batch?.name || 'Unassigned'}</td>
                    <td className="py-3 px-4 text-text-secondary">{formatDate(s.admissionDate)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={s.admissionStatus} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <Link to={`/admin/students/${s.id}`}>
                        <Button size="sm" variant="outline" className="h-7 text-xs">
                          <Eye className="h-3 w-3 mr-1" />
                          360° Profile
                        </Button>
                      </Link>

                      {s.admissionStatus !== 'enrolled' && (
                        <Button
                          size="sm"
                          variant="success"
                          className="h-7 text-xs"
                          onClick={() => handleUpdateStatus(s.id, 'enrolled')}
                        >
                          Enroll
                        </Button>
                      )}

                      {s.admissionStatus === 'pending' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-amber-600 border-amber-300"
                          onClick={() => handleUpdateStatus(s.id, 'under_review')}
                        >
                          Review
                        </Button>
                      )}

                      {s.admissionStatus !== 'rejected' && s.admissionStatus !== 'enrolled' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-danger hover:bg-rose-50"
                          onClick={() => handleUpdateStatus(s.id, 'rejected')}
                        >
                          Reject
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
    </div>
  );
};
