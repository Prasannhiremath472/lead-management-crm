import React, { useState, useEffect } from 'react';
import {
  getBatches,
  getCourses,
  getStudents,
  getAttendance,
  markAttendance,
  subscribeToStore,
} from '../../services/store';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Select } from '../../components/ui/select';
import { Input } from '../../components/ui/input';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import {
  CheckSquare,
  Calendar,
  Save,
  Download,
  Users,
  Check,
  X,
  Clock,
  Coffee,
} from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const [, setTick] = useState(0);

  const batches = getBatches();
  const courses = getCourses();
  const students = getStudents();
  const allAttendance = getAttendance();

  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id || '');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);

  // Local daily marker state for all students in the batch
  const batchStudents = students.filter((s) => s.enrolledBatchId === selectedBatchId);

  const [studentStatuses, setStudentStatuses] = useState<
    Record<string, { status: 'present' | 'absent' | 'late' | 'leave'; remarks: string }>
  >({});

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  // Sync initial status for this batch & date from existing records
  useEffect(() => {
    const initialMap: Record<string, { status: 'present' | 'absent' | 'late' | 'leave'; remarks: string }> = {};
    batchStudents.forEach((s) => {
      const existing = allAttendance.find(
        (a) => a.batchId === selectedBatchId && a.studentId === s.id && a.date === sessionDate
      );
      if (existing) {
        initialMap[s.id] = { status: existing.status, remarks: existing.remarks || '' };
      } else {
        initialMap[s.id] = { status: 'present', remarks: '' };
      }
    });
    setStudentStatuses(initialMap);
  }, [selectedBatchId, sessionDate, students]);

  const handleStatusChange = (studentId: string, status: 'present' | 'absent' | 'late' | 'leave') => {
    setStudentStatuses((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
  };

  const handleRemarkChange = (studentId: string, remarks: string) => {
    setStudentStatuses((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks },
    }));
  };

  const handleMarkAll = (status: 'present' | 'absent') => {
    const updated = { ...studentStatuses };
    batchStudents.forEach((s) => {
      updated[s.id] = { ...updated[s.id], status };
    });
    setStudentStatuses(updated);
    toast.info(`Marked all students as ${status.toUpperCase()}`);
  };

  const handleSaveAttendance = () => {
    if (batchStudents.length === 0) {
      toast.error('No students in this batch to mark attendance');
      return;
    }

    const records = batchStudents.map((s) => ({
      studentId: s.id,
      status: studentStatuses[s.id]?.status || 'present',
      remarks: studentStatuses[s.id]?.remarks || '',
    }));

    markAttendance(selectedBatchId, sessionDate, records);
    toast.success(`Attendance successfully recorded for ${records.length} students`);
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Batch', 'Student ID', 'Student Name', 'Status', 'Remarks'];
    const currentBatch = batches.find((b) => b.id === selectedBatchId);
    const relevantAttendance = allAttendance.filter((a) => a.batchId === selectedBatchId);

    const rows = relevantAttendance.map((a) => {
      const s = students.find((st) => st.id === a.studentId);
      return [
        a.date,
        `"${currentBatch?.name || ''}"`,
        s?.studentId || '',
        `"${s?.fullName || ''}"`,
        a.status,
        `"${a.remarks || ''}"`,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_report_${currentBatch?.code || 'batch'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Attendance report exported');
  };

  const currentBatch = batches.find((b) => b.id === selectedBatchId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Attendance Management</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Record daily cohort attendance, prevent duplicate records, track leave requests and export compliance reports.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-3.5 w-3.5 mr-1" />
            Export Monthly Report
          </Button>
          <Button size="sm" onClick={handleSaveAttendance} variant="primary">
            <Save className="h-3.5 w-3.5 mr-1" />
            Save Daily Attendance
          </Button>
        </div>
      </div>

      {/* Control Strip */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-64">
              <label className="text-[10px] font-semibold text-text-secondary uppercase block mb-1">
                Select Cohort Batch
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-semibold text-text-secondary uppercase block mb-1">
                Session Date
              </label>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-white text-text-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={() => handleMarkAll('present')} className="text-xs text-emerald-700">
              <Check className="h-3 w-3 mr-1" />
              Mark All Present
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleMarkAll('absent')} className="text-xs text-rose-700">
              <X className="h-3 w-3 mr-1" />
              Mark All Absent
            </Button>
          </div>
        </div>
      </Card>

      {/* Student Attendance Marking Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-border bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-xs text-text-primary">{currentBatch?.name}</span>
            <span className="text-[11px] text-text-secondary">• Schedule: {currentBatch?.timetable}</span>
          </div>
          <span className="text-xs font-semibold text-text-secondary">{batchStudents.length} Students in Batch</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Attendance Status</th>
                <th className="py-3 px-4">Remarks / Excuse</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {batchStudents.map((s) => {
                const current = studentStatuses[s.id] || { status: 'present', remarks: '' };
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-primary">{s.studentId}</td>
                    <td className="py-3 px-4 font-bold text-text-primary">{s.fullName}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(s.id, 'present')}
                          className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${current.status === 'present' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(s.id, 'absent')}
                          className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${current.status === 'absent' ? 'bg-danger text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                        >
                          Absent
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(s.id, 'late')}
                          className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${current.status === 'late' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                        >
                          Late
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(s.id, 'leave')}
                          className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${current.status === 'leave' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                        >
                          Leave
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        placeholder="Optional remarks (e.g. sick leave, late 10m)..."
                        value={current.remarks}
                        onChange={(e) => handleRemarkChange(s.id, e.target.value)}
                        className="w-full text-xs bg-slate-50 border border-border rounded px-2.5 py-1 focus:outline-none focus:bg-white"
                      />
                    </td>
                  </tr>
                );
              })}

              {batchStudents.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs text-text-secondary">
                    No students currently assigned to this batch. You can enroll students from the Student Directory.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
