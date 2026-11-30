import React, { useState, useEffect } from 'react';
import { getNotifications, markNotificationAsRead, subscribeToStore, getStudents } from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { formatDate } from '../../lib/utils';
import { Bell, CheckCheck, Megaphone, CreditCard, Award, FileCode } from 'lucide-react';
import { toast } from 'sonner';

export const StudentNotificationsPage: React.FC = () => {
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];

  const notifications = getNotifications().filter(
    (n) => n.targetAudience === 'all' || (n.targetAudience === 'individual' && n.targetId === currentStudent?.id)
  );

  const handleMarkAllRead = () => {
    notifications.forEach((n) => markNotificationAsRead(n.id));
    toast.success('All notifications marked as read');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Notifications & Notices</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Realtime updates on lecture schedules, assignment submissions, fee installment dates, and interview calls.
          </p>
        </div>

        <Button size="sm" variant="outline" onClick={handleMarkAllRead}>
          <CheckCheck className="h-3.5 w-3.5 mr-1" />
          Mark All as Read
        </Button>
      </div>

      <Card className="divide-y divide-border/70 overflow-hidden">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            onClick={() => markNotificationAsRead(notif.id)}
            className={`p-4 transition-colors flex items-start justify-between gap-3 text-xs cursor-pointer ${notif.isRead ? 'bg-white hover:bg-slate-50' : 'bg-blue-50/30 hover:bg-blue-50/50'}`}
          >
            <div className="flex items-start space-x-3">
              <div className={`p-2 rounded-lg mt-0.5 shrink-0 ${notif.isRead ? 'bg-slate-100 text-slate-500' : 'bg-primary-subtle text-primary'}`}>
                {notif.type === 'fee' && <CreditCard className="h-4 w-4" />}
                {notif.type === 'placement' && <Award className="h-4 w-4" />}
                {notif.type === 'course' && <FileCode className="h-4 w-4" />}
                {notif.type !== 'fee' && notif.type !== 'placement' && notif.type !== 'course' && (
                  <Megaphone className="h-4 w-4" />
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h4 className={`font-bold text-text-primary ${!notif.isRead ? 'text-primary' : ''}`}>
                    {notif.title}
                  </h4>
                  {!notif.isRead && (
                    <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                  )}
                </div>
                <p className="text-text-secondary leading-relaxed">{notif.message}</p>
                <span className="text-[10px] text-slate-400 block pt-0.5">
                  {formatDate(notif.createdAt, 'dd MMM yyyy, hh:mm a')}
                </span>
              </div>
            </div>
          </div>
        ))}

        {notifications.length === 0 && (
          <p className="text-xs text-text-secondary py-12 text-center">No notifications at this time.</p>
        )}
      </Card>
    </div>
  );
};
