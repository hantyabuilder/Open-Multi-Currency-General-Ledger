import React, { useEffect, useState } from 'react';
import { Entity, FiscalPeriod, AuditLog, UserRole } from '../types/accounting';
import { fetchPeriods, fetchAuditLogs } from '../services/api';
import { ShieldAlert, Lock, Unlock, ShieldCheck, History } from 'lucide-react';

interface AuditComplianceViewProps {
  currentEntity: Entity;
  currentUser: { email: string; role: UserRole };
}

export const AuditComplianceView: React.FC<AuditComplianceViewProps> = ({ currentEntity, currentUser }) => {
  const [periods, setPeriods] = useState<FiscalPeriod[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const per = await fetchPeriods(currentEntity.id);
        const aud = await fetchAuditLogs();
        setPeriods(per);
        setAuditLogs(aud);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [currentEntity]);

  if (loading) {
    return <div className="text-slate-400 p-8 text-center">Loading Audit & Period Controls...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <ShieldAlert className="w-5 h-5 text-indigo-400" />
          <span>Period Closing Controls & Immutable Audit Trail (RBAC)</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Manage fiscal month-end statuses (OPEN, SOFT_CLOSED, LOCKED) and monitor immutable user actions.
        </p>
      </div>

      {/* Fiscal Periods Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-white mb-4">Fiscal Year 2026 Period Closing Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {periods.map(per => (
            <div key={per.id} className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 text-center">
              <div className="text-xs font-bold text-indigo-400">Period {per.month} / {per.year}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{per.startDate.substring(5)} to {per.endDate.substring(5)}</div>
              <div className="mt-2">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  per.status === 'LOCKED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                  per.status === 'SOFT_CLOSED' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {per.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Immutable Audit Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-sm">
            <History className="w-4 h-4 text-indigo-400" />
            <span>Immutable Audit Trail & Security Log</span>
          </div>
          <span className="text-xs text-slate-400">Cryptographically Recorded</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {auditLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 text-slate-400 text-xs font-mono">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-3 font-medium text-white">{log.user}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {log.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-emerald-400 text-xs">{log.action}</td>
                  <td className="px-4 py-3 text-slate-300 text-xs">{log.details}</td>
                  <td className="px-4 py-3 text-right font-mono text-slate-400 text-xs">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
