import React, { useState, useEffect } from 'react';
import {
  getNotifications,
  addNotification,
  getCourses,
  getBatches,
  subscribeToStore,
} from '../../services/store';
import { NotificationItem } from '../../types';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Dialog } from '../../components/ui/dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';
import { Megaphone, Plus, Bell, Radio, CheckCircle, Send } from 'lucide-react';

export const CommunicationsPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const notifications = getNotifications();
  const courses = getCourses();
  const batches = getBatches();

  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'announcement' as 'announcement' | 'course' | 'fee' | 'exam' | 'placement',
    targetAudience: 'all' as 'all' | 'batch' | 'course' | 'individual',
    targetId: '',
  });

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.message) {
      toast.error('Title and message are required');
      return;
    }

    addNotification(form);
    toast.success('Communication broadcast sent to target student channels!');
    setModalOpen(false);
    setForm({
      title: '',
      message: '',
      type: 'announcement',
      targetAudience: 'all',
      targetId: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">Communication & Announcement Center</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Broadcast institute-wide updates, batch notices, fee payment reminders and examination instructions.
          </p>
        </div>

        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-3.5 w-3.5 mr-1" />
          Broadcast Announcement
        </Button>
      </div>

      {/* Broadcast History Feed */}
      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
          Announcement & Broadcast Feed ({notifications.length})
        </h3>

        <div className="divide-y divide-border/60">
          {notifications.map((notif) => (
            <div key={notif.id} className="py-3 flex items-start justify-between gap-4 text-xs">
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-primary-subtle text-primary shrink-0 mt-0.5">
                  <Megaphone className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-text-primary text-sm">{notif.title}</h4>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {notif.type}
                    </span>
                    <span className="text-[10px] text-text-secondary">Audience: {notif.targetAudience}</span>
                  </div>
                  <p className="text-text-secondary leading-relaxed max-w-3xl">{notif.message}</p>
                  <p className="text-[10px] text-slate-400">
                    Dispatched on {formatDate(notif.createdAt, 'dd MMM yyyy, hh:mm a')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* BROADCAST MODAL */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen} title="Dispatch New Announcement" maxWidth="md">
        <form onSubmit={handleBroadcast} className="space-y-4">
          <Input
            label="Announcement Headline"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Campus Holiday or Guest Lecture Announcement"
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Communication Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as any })}
            >
              <option value="announcement">General Announcement</option>
              <option value="course">Course / Syllabus Update</option>
              <option value="fee">Fee Reminder</option>
              <option value="exam">Examination Alert</option>
              <option value="placement">Placement / Job Alert</option>
            </Select>

            <Select
              label="Target Audience"
              value={form.targetAudience}
              onChange={(e) => setForm({ ...form, targetAudience: e.target.value as any })}
            >
              <option value="all">Entire Institute (All Students)</option>
              <option value="batch">Specific Cohort Batch</option>
              <option value="course">Specific Course Enrollees</option>
            </Select>
          </div>

          {form.targetAudience === 'batch' && (
            <Select
              label="Select Batch"
              value={form.targetId}
              onChange={(e) => setForm({ ...form, targetId: e.target.value })}
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          )}

          {form.targetAudience === 'course' && (
            <Select
              label="Select Course"
              value={form.targetId}
              onChange={(e) => setForm({ ...form, targetId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          )}

          <Textarea
            label="Detailed Broadcast Message"
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Write clear, professional instructions for student dashboard notifications..."
          />

          <div className="flex justify-end space-x-2 pt-3 border-t border-border">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <Send className="h-3.5 w-3.5 mr-1" />
              Send Notification
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
