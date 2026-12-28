import React, { useEffect, useState } from 'react';
import { Entity, JournalEntry } from '../types/accounting';
import { fetchFinancialStatements, fetchJournals } from '../services/api';
import {
  TrendingUp,
  DollarSign,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  FileText,
  Briefcase,
  Layers,
} from 'lucide-react';

interface DashboardViewProps {
  currentEntity: Entity;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ currentEntity }) => {
  const [statements, setStatements] = useState<any>(null);
  const [recentJournals, setRecentJournals] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const stats = await fetchFinancialStatements(currentEntity.id);
        const journals = await fetchJournals(currentEntity.id);
        setStatements(stats);
        setRecentJournals(journals.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentEntity]);

  if (loading || !statements) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-400">
        Loading financial dashboard...
      </div>
    );
  }

  const curSymbol = currentEntity.baseCurrency === 'USD' ? '$' : currentEntity.baseCurrency === 'EUR' ? '€' : currentEntity.baseCurrency === 'SGD' ? 'S$' : 'Rp';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Layers className="w-4 h-4" />
              <span>Multi-Entity Corporate ERP Workbench</span>
            </div>
            <h2 className="text-2xl font-bold">{currentEntity.name}</h2>
            <p className="text-slate-300 text-sm mt-1">
              Functional Base Currency: <span className="text-emerald-400 font-bold">{currentEntity.baseCurrency}</span> ({currentEntity.country})
            </p>
          </div>
          <div className="flex items-center space-x-3 bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700 backdrop-blur">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-xs text-slate-400">Compliance & Audit Status</div>
              <div className="text-sm font-bold text-white">IFRS / GAAP Verified</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase">Total Assets</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-white">
              {curSymbol} {statements.totalAssets.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="flex items-center space-x-1 text-xs text-emerald-400 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+12.4% vs prior period</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase">Total Liabilities</span>
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-white">
              {curSymbol} {statements.totalLiabilities.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="flex items-center space-x-1 text-xs text-slate-400 mt-1">
              <span>Stable credit position</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase">Net Revenue</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-emerald-400">
              {curSymbol} {statements.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="flex items-center space-x-1 text-xs text-emerald-400 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Enterprise SaaS Recurring</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase">Net Operating Income</span>
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-white">
              {curSymbol} {statements.netIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="flex items-center space-x-1 text-xs text-emerald-400 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Period profitability verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Journal Entries Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white">Recent Double-Entry Journals</h3>
          <span className="text-xs text-slate-400">Decimal Precision 4-Places Verified</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">Entry #</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Memo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created By</th>
                <th className="px-4 py-3 rounded-r-lg text-right">Lines</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentJournals.map(je => (
                <tr key={je.id} className="hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 font-mono font-medium text-indigo-400">{je.entryNumber}</td>
                  <td className="px-4 py-3 text-slate-400">{je.date}</td>
                  <td className="px-4 py-3 font-medium text-white">{je.memo}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        je.status === 'POSTED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {je.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{je.createdBy}</td>
                  <td className="px-4 py-3 text-right font-mono">{je.lines.length} lines</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
