import React, { useState, useEffect } from 'react';
import { Dialog } from '../ui/dialog';
import { Search, User, BookOpen, FileText, ArrowRight } from 'lucide-react';
import { getStudents, getCourses, getEnquiries } from '../../services/store';
import { useNavigate } from 'react-router-dom';

export interface QuickSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({ open, onOpenChange }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const students = getStudents();
  const courses = getCourses();
  const enquiries = getEnquiries();

  const q = query.toLowerCase().trim();

  const matchedStudents = q
    ? students.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.studentId.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q)
      ).slice(0, 5)
    : [];

  const matchedCourses = q
    ? courses.filter(
        (c) => c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
      ).slice(0, 3)
    : [];

  const matchedEnquiries = q
    ? enquiries.filter(
        (e) => e.name.toLowerCase().includes(q) || e.phone.includes(q)
      ).slice(0, 3)
    : [];

  const handleSelect = (url: string) => {
    navigate(url);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} maxWidth="md">
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search students, IDs, courses, leads... (e.g. 'Rohan' or 'STU')"
          autoFocus
          className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
        />
      </div>

      <div className="mt-4 max-h-72 overflow-y-auto space-y-4">
        {query && matchedStudents.length === 0 && matchedCourses.length === 0 && matchedEnquiries.length === 0 && (
          <p className="text-xs text-center text-text-secondary py-6">No matching records found for "{query}".</p>
        )}

        {!query && (
          <div className="text-xs text-text-secondary py-4 text-center">
            Type anything to search across students, courses, and admissions.
          </div>
        )}

        {matchedStudents.length > 0 && (
          <div>
            <h4 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">Students</h4>
            <div className="space-y-1">
              {matchedStudents.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleSelect(`/admin/students/${s.id}`)}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-slate-100 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="h-6 w-6 rounded-full bg-primary-subtle text-primary flex items-center justify-center font-bold text-[10px]">
                      {s.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">{s.fullName}</p>
                      <p className="text-[10px] text-text-secondary">{s.studentId} • {s.email}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          </div>
        )}

        {matchedCourses.length > 0 && (
          <div>
            <h4 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">Courses</h4>
            <div className="space-y-1">
              {matchedCourses.map((c) => (
                <div
                  key={c.id}
                  onClick={() => handleSelect('/admin/courses')}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-slate-100 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center space-x-2.5">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <div>
                      <p className="font-medium text-text-primary">{c.title}</p>
                      <p className="text-[10px] text-text-secondary">{c.code} • {c.category}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          </div>
        )}

        {matchedEnquiries.length > 0 && (
          <div>
            <h4 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">Leads & Enquiries</h4>
            <div className="space-y-1">
              {matchedEnquiries.map((e) => (
                <div
                  key={e.id}
                  onClick={() => handleSelect('/admin/enquiries')}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-slate-100 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center space-x-2.5">
                    <FileText className="h-4 w-4 text-amber-500" />
                    <div>
                      <p className="font-medium text-text-primary">{e.name}</p>
                      <p className="text-[10px] text-text-secondary">{e.phone} • Status: {e.status}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
