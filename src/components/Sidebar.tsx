import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  FileSpreadsheet,
  Receipt,
  Coins,
  BarChart3,
  ShieldAlert,
  SearchCheck,
  Terminal,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'gl', label: 'General Ledger & COA', icon: BookOpen },
    { id: 'journals', label: 'Journal Engine', icon: FileSpreadsheet },
    { id: 'ar_ap', label: 'AR, AP & Bank Rec', icon: Receipt },
    { id: 'fx', label: 'Multi-Currency & FX', icon: Coins },
    { id: 'reports', label: 'Financial Statements', icon: BarChart3 },
    { id: 'audit', label: 'Period Close & RBAC', icon: ShieldAlert },
    { id: 'verify', label: 'Report Verification', icon: SearchCheck },
    { id: 'devops', label: 'Docker & GitHub', icon: Terminal },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
      <div className="p-4 space-y-1">
        <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold px-3 mb-2">
          Enterprise ERP Modules
        </div>
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50">
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>IFRS & GAAP Compliant</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Double-entry decimal precision verification active. Immutable audit trails.
          </p>
        </div>
      </div>
    </aside>
  );
};
