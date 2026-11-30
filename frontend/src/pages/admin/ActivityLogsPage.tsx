import React, { useState, useEffect } from 'react';
import { getActivityLogs, subscribeToStore } from '../../services/store';
import { Card } from '../../components/ui/card';
import { formatDate } from '../../lib/utils';
import { History, Shield, Search } from 'lucide-react';

export const ActivityLogsPage: React.FC = () => {
  const [, setTick] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const logs = getActivityLogs();

  const filtered = logs.filter((l) => {
    const q = search.toLowerCase();
    return (
      l.action.toLowerCase().includes(q) ||
      l.userName.toLowerCase().includes(q) ||
      l.entityType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">System Audit Trail & Activity Logs</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Immutable event log tracking staff mutations, fee receipts, student enrolments, and document verifications.
        </p>
      </div>

      <Card className="p-3">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit trail by user, action or entity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-text-secondary uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Operator User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action Recorded</th>
                <th className="py-3 px-4">Entity Type</th>
                <th className="py-3 px-4">Details / Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-[11px] text-text-secondary whitespace-nowrap">
                    {formatDate(log.createdAt, 'dd MMM yyyy, hh:mm:ss a')}
                  </td>
                  <td className="py-3 px-4 font-bold text-text-primary">{log.userName}</td>
                  <td className="py-3 px-4">
                    <span className="capitalize px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {log.userRole?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-primary">{log.action}</td>
                  <td className="py-3 px-4 font-mono text-text-secondary text-[11px] uppercase">
                    {log.entityType}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-600 font-mono">
                    {log.details ? JSON.stringify(log.details) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
