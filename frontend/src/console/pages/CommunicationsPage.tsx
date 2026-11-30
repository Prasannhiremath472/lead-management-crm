import React, { useState } from 'react';
import {
  Bell,
  Plus,
  Send,
  MessageSquare,
  Mail,
  Smartphone,
  CheckCircle2,
  Clock,
  Layers,
  Users,
} from 'lucide-react';
import { Button } from '@/console/components/ui/Button';
import { Card } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Input } from '@/console/components/ui/Input';
import { Select } from '@/console/components/ui/Select';
import { Modal } from '@/console/components/ui/Modal';
import { useDataStore } from '@/console/hooks/useDataStore';
import { AppNotification } from '@/console/types';
import { formatDateTime } from '@/console/utils/formatters';

export function CommunicationsPage() {
  const { notifications, sendNotification, courses, batches, students } = useDataStore();

  const [activeTab, setActiveTab] = useState<'notifications' | 'channels'>('notifications');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [form, setForm] = useState<Partial<AppNotification>>({
    title: '',
    message: '',
    type: 'announcement',
    target_audience: 'all',
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.message) return;
    sendNotification(form);
    setIsCreateModalOpen(false);
    setForm({
      title: '',
      message: '',
      type: 'announcement',
      target_audience: 'all',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Communication & Broadcast Center</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Broadcast institute notices, batch-targeted announcements, and configure WhatsApp/Email gateway templates.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> New Broadcast Announcement
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-2 text-xs">
        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'notifications' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Broadcast Announcements ({notifications.length})
        </button>
        <button
          onClick={() => setActiveTab('channels')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            activeTab === 'channels' ? 'bg-primary text-white shadow-xs' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Delivery Gateways (WhatsApp & Email API)
        </button>
      </div>

      {/* Tab 1: Broadcast History */}
      {activeTab === 'notifications' && (
        <div className="space-y-3">
          {notifications.map(n => (
            <Card key={n.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/40 transition-colors">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-primary-50 text-primary shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-sm text-text-primary">{n.title}</h3>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Audience: {n.target_audience}
                    </span>
                    <Badge status={n.type} />
                  </div>
                  <p className="text-xs text-text-secondary mt-1">{n.message}</p>
                  <p className="text-[11px] text-text-secondary/70 mt-1 font-mono">
                    Published by {n.created_by} • {formatDateTime(n.created_at)}
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Dispatched
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Tab 2: Delivery Gateways Setup */}
      {activeTab === 'channels' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* WhatsApp API Configuration */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Smartphone className="w-5 h-5 text-emerald-600" />
              <span>WhatsApp Business Cloud API Architecture</span>
            </div>
            <p className="text-xs text-text-secondary">
              Direct automated reminders for fee due dates, interview schedules and course announcements via official Meta WhatsApp Business API.
            </p>
            <div className="space-y-3 text-xs pt-2">
              <Input label="Meta Phone Number ID" placeholder="109823908129302" defaultValue="109823908129302" />
              <Input label="WhatsApp Business Account (WABA) ID" placeholder="2938102938120" defaultValue="2938102938120" />
              <Input label="Permanent System User Token" type="password" defaultValue="EAAGm0PX4ZC...meta_token" />
              <div className="flex items-center justify-between pt-2">
                <span className="text-emerald-700 font-medium">Gateway Status: Ready for Production</span>
                <Button variant="secondary" size="sm">
                  Test Ping
                </Button>
              </div>
            </div>
          </Card>

          {/* Email Gateway (SMTP / Resend / SendGrid) */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <Mail className="w-5 h-5" />
              <span>Transactional Email Gateway (SMTP / Resend)</span>
            </div>
            <p className="text-xs text-text-secondary">
              Dispatches PDF invoices, payment receipts and admission confirmation letters with verified DKIM and SPF records.
            </p>
            <div className="space-y-3 text-xs pt-2">
              <Input label="SMTP Host / Service" defaultValue="smtp.resend.com" />
              <Input label="Sender Email Address" defaultValue="admissions@piidm.edu" />
              <Input label="Sender Name" defaultValue="PIIDM Admissions & Academic Desk" />
              <div className="flex items-center justify-between pt-2">
                <span className="text-emerald-700 font-medium">Gateway Status: Configured (TLS 587)</span>
                <Button variant="secondary" size="sm">
                  Send Test Mail
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Modal: New Broadcast Announcement */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Broadcast Announcement"
        description="Deliver real-time notifications to students, batches or entire institution."
      >
        <form onSubmit={handleSend} className="space-y-4">
          <Input
            label="Notification Title"
            required
            placeholder="e.g. Schedule Revision for Mid-Term Exams"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Target Audience"
              options={[
                { label: 'All Students & Staff', value: 'all' },
                { label: 'Specific Course', value: 'course' },
                { label: 'Specific Batch', value: 'batch' },
                { label: 'Individual Student', value: 'individual' },
              ]}
              value={form.target_audience}
              onChange={e => setForm({ ...form, target_audience: e.target.value as any })}
            />
            <Select
              label="Category / Tag"
              options={[
                { label: 'General Announcement', value: 'announcement' },
                { label: 'Academic & Curriculum', value: 'course' },
                { label: 'Fee Reminder', value: 'fee' },
                { label: 'Examination Schedule', value: 'exam' },
                { label: 'Placement Alert', value: 'placement' },
              ]}
              value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value as any })}
            />
          </div>
          <Input
            label="Message Body"
            required
            placeholder="Enter full notice content..."
            value={form.message}
            onChange={e => setForm({ ...form, message: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <Send className="w-3.5 h-3.5 mr-1" /> Dispatch Notification
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
