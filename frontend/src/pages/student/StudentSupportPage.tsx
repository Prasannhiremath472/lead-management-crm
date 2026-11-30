import React, { useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input, Textarea } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { toast } from 'sonner';
import { HelpCircle, Send, MessageSquare, Phone, Mail, Clock } from 'lucide-react';

export const StudentSupportPage: React.FC = () => {
  const [category, setCategory] = useState('Academic');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) {
      toast.error('Subject and message are required');
      return;
    }
    setSubmitted(true);
    toast.success('Your support ticket #TKT-' + Math.floor(1000 + Math.random() * 9000) + ' has been routed to the counsellor.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">Student Academic Helpdesk</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Reach out to your assigned academic counsellor, request batch reschedule, or inquire about fee installments.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Support Form */}
        <Card className="md:col-span-2 p-6">
          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <Send className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-base text-text-primary">Support Ticket Dispatched</h3>
              <p className="text-xs text-text-secondary max-w-sm mx-auto">
                Your ticket has been assigned to Senior Counsellor Priya Sharma. Expect a response within 4 working hours.
              </p>
              <Button size="sm" variant="outline" onClick={() => setSubmitted(false)}>
                Submit Another Request
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-sm font-bold text-text-primary border-b border-border pb-2">
                Open Support Request
              </h3>

              <Select
                label="Inquiry Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Academic">Academics & Lecture Backup</option>
                <option value="Batch Transfer">Batch Timing / Cohort Transfer</option>
                <option value="Fee / Accounts">Fee Installments / Invoice Query</option>
                <option value="Placements">Corporate Placements & Resume Assistance</option>
                <option value="Technical">LMS & Video Access Support</option>
              </Select>

              <Input
                label="Ticket Subject"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Request for recorded backup session of Module 2"
              />

              <Textarea
                label="Detailed Description"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Explain your request in detail..."
              />

              <Button type="submit">Submit Helpdesk Ticket</Button>
            </form>
          )}
        </Card>

        {/* Contact info card */}
        <Card className="p-6 space-y-4 text-xs h-fit">
          <h3 className="font-bold text-sm text-text-primary">Direct Assistance</h3>
          <div className="space-y-3 text-text-secondary">
            <div>
              <p className="font-semibold text-text-primary">Academic Counsellor</p>
              <p className="text-[11px] mt-0.5">Er. Sachin Patil</p>
              <p className="text-[11px] text-primary">support@infinitytechnohub.com</p>
            </div>

            <div>
              <p className="font-semibold text-text-primary">Student Helpline</p>
              <p className="text-[11px] mt-0.5">+91 75177 32945 / +91 73784 62945</p>
              <p className="text-[10px] text-slate-400">Mon - Sat: 9:30 AM - 6:30 PM</p>
            </div>

            <div>
              <p className="font-semibold text-text-primary">Campus Reception</p>
              <p className="text-[11px] mt-0.5">2nd Floor, Silver Arch Building, Rajarampuri, Kolhapur</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
