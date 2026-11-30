import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Layers,
  Save,
  Download,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Select } from '@/console/components/ui/Select';
import { Input } from '@/console/components/ui/Input';
import { Badge } from '@/console/components/ui/Badge';
import { useDataStore } from '@/console/hooks/useDataStore';
import { AttendanceStatus } from '@/console/types';
import { formatDate } from '@/console/utils/formatters';

export function AttendancePage() {
  const { batches, students, logActivity } = useDataStore();

  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Student Attendance State dictionary { studentId: status }
  const batchStudents = students.filter(s => s.enrolled_batch_id === selectedBatchId);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});

  const getStatus = (studentId: string): AttendanceStatus => {
    return attendanceMap[studentId] || 'present';
  };

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap(prev => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    const updated: Record<string, AttendanceStatus> = {};
    batchStudents.forEach(s => {
      updated[s.id] = status;
    });
    setAttendanceMap(updated);
  };

  const handleSaveAttendance = () => {
    const batch = batches.find(b => b.id === selectedBatchId);
    logActivity(`Recorded Attendance for ${batch?.name}`, 'Attendance', selectedBatchId, {
      date: selectedDate,
      totalStudents: batchStudents.length,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  // Stats
  const presentCount = batchStudents.filter(s => getStatus(s.id) === 'present').length;
  const absentCount = batchStudents.filter(s => getStatus(s.id) === 'absent').length;
  const lateCount = batchStudents.filter(s => getStatus(s.id) === 'late').length;
  const leaveCount = batchStudents.filter(s => getStatus(s.id) === 'leave').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Daily Attendance Registry</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Record batch check-ins, mark biometric exceptions, and generate monthly attendance logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={handleSaveAttendance}>
            <Save className="w-3.5 h-3.5 mr-1" /> Save Attendance Log
          </Button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Attendance record for {formatDate(selectedDate)} successfully committed to database.</span>
        </div>
      )}

      {/* Selector Toolbar & Stats */}
      <Card className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <Select
            label="Select Cohort Batch"
            options={batches.map(b => ({ label: `${b.name} (${b.code})`, value: b.id }))}
            value={selectedBatchId}
            onChange={e => setSelectedBatchId(e.target.value)}
          />
          <Input
            label="Session Date"
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
          />
          <div className="sm:col-span-2 flex items-center justify-end gap-2">
            <span className="text-xs font-semibold text-text-secondary mr-2">Quick Mark:</span>
            <Button variant="secondary" size="sm" onClick={() => handleMarkAll('present')}>
              All Present
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleMarkAll('absent')}>
              All Absent
            </Button>
          </div>
        </div>

        {/* Counter Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-border text-xs">
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
            <span className="text-emerald-700 font-medium">Present:</span>
            <p className="text-xl font-bold text-emerald-800 mt-0.5">{presentCount}</p>
          </div>
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-center">
            <span className="text-danger font-medium">Absent:</span>
            <p className="text-xl font-bold text-rose-800 mt-0.5">{absentCount}</p>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-center">
            <span className="text-amber-700 font-medium">Late:</span>
            <p className="text-xl font-bold text-amber-800 mt-0.5">{lateCount}</p>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-center">
            <span className="text-primary font-medium">Approved Leave:</span>
            <p className="text-xl font-bold text-primary mt-0.5">{leaveCount}</p>
          </div>
        </div>
      </Card>

      {/* Student Roster Check-in Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 px-4 text-center">Mark Status</th>
                <th className="py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {batchStudents.length > 0 ? (
                batchStudents.map(st => {
                  const currentStatus = getStatus(st.id);
                  return (
                    <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 flex items-center gap-2.5">
                        <img
                          src={st.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                          alt=""
                          className="w-7 h-7 rounded-full object-cover border border-border"
                        />
                        <span className="font-bold text-text-primary">{st.full_name}</span>
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-primary">{st.student_id}</td>
                      <td className="py-3 px-4">
                        <Badge status={currentStatus} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          {(['present', 'absent', 'late', 'leave'] as AttendanceStatus[]).map(s => (
                            <button
                              key={s}
                              onClick={() => setStatus(st.id, s)}
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                                currentStatus === s
                                  ? s === 'present'
                                    ? 'bg-emerald-600 text-white'
                                    : s === 'absent'
                                    ? 'bg-danger text-white'
                                    : s === 'late'
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-primary text-white'
                                  : 'bg-background hover:bg-slate-100 text-text-secondary border border-border'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          placeholder="Optional remarks..."
                          className="w-full px-2 py-1 bg-background border border-border rounded text-xs focus:outline-none focus:border-primary"
                        />
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-text-secondary">
                    No students currently allocated to this batch.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
