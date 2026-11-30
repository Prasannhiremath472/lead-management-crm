import React from 'react';
import { getAttendance, getStudents, getBatches } from '../../services/store';
import { Card } from '../../components/ui/card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { CalendarCheck2, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';

export const StudentAttendancePage: React.FC = () => {
  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];
  const batches = getBatches();
  const batch = batches.find((b) => b.id === currentStudent?.enrolledBatchId);

  const attendance = getAttendance().filter((a) => a.studentId === currentStudent?.id);

  const totalSessions = attendance.length || 1;
  const presentCount = attendance.filter((a) => a.status === 'present').length;
  const lateCount = attendance.filter((a) => a.status === 'late').length;
  const absentCount = attendance.filter((a) => a.status === 'absent').length;
  const leaveCount = attendance.filter((a) => a.status === 'leave').length;

  const attendancePct = Math.round(((presentCount + lateCount) / totalSessions) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">Attendance History & Compliance</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Track session attendance compliance. Minimum 75% required for placement drive eligibility.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-blue-50/50 border-blue-200/60">
          <span className="text-xs font-semibold text-primary uppercase">Overall Attendance</span>
          <p className="text-2xl font-bold text-primary mt-1">{attendancePct}%</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Eligible (Above 75% Threshold)</span>
        </Card>

        <Card className="p-4 bg-emerald-50/50 border-emerald-200/60">
          <span className="text-xs font-semibold text-emerald-800 uppercase">Present Sessions</span>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{presentCount}</p>
          <span className="text-[11px] text-text-secondary">On-time attendances</span>
        </Card>

        <Card className="p-4 bg-amber-50/50 border-amber-200/60">
          <span className="text-xs font-semibold text-amber-800 uppercase">Late Marks</span>
          <p className="text-2xl font-bold text-amber-700 mt-1">{lateCount}</p>
          <span className="text-[11px] text-text-secondary">Grace logins</span>
        </Card>

        <Card className="p-4 bg-rose-50/50 border-rose-200/60">
          <span className="text-xs font-semibold text-rose-800 uppercase">Absent Days</span>
          <p className="text-2xl font-bold text-rose-700 mt-1">{absentCount}</p>
          <span className="text-[11px] text-text-secondary">{leaveCount} approved leaves</span>
        </Card>
      </div>

      {/* Session Logs */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
            Daily Session Attendance Records — {batch?.name}
          </h3>
          <span className="text-xs text-text-secondary">Schedule: {batch?.timetable}</span>
        </div>

        <div className="divide-y divide-border/60">
          {attendance.map((att) => (
            <div key={att.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-text-primary">{formatDate(att.date, 'EEEE, dd MMMM yyyy')}</p>
                {att.remarks ? (
                  <p className="text-[11px] text-text-secondary mt-0.5">Remarks: "{att.remarks}"</p>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-0.5">Regular class session attended</p>
                )}
              </div>

              <StatusBadge status={att.status} />
            </div>
          ))}

          {attendance.length === 0 && (
            <p className="text-xs text-text-secondary py-8 text-center">No attendance records logged yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
};
