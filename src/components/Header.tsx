import React from 'react';
import { Entity, UserRole } from '../types/accounting';
import { Building2, ShieldCheck, Globe, RefreshCw, UserCheck } from 'lucide-react';

interface HeaderProps {
  entities: Entity[];
  selectedEntityId: string;
  onSelectEntity: (id: string) => void;
  currentUser: { email: string; role: UserRole };
  onSelectRole: (role: UserRole) => void;
  onRefreshSeed: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  entities,
  selectedEntityId,
  onSelectEntity,
  currentUser,
  onSelectRole,
  onRefreshSeed,
}) => {
  const currentEntity = entities.find(e => e.id === selectedEntityId) || entities[0];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white px-6 py-3 flex items-center justify-between shadow-md">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white font-bold flex items-center justify-center shadow-inner">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-wide">OpenMultiCurrency GL</h1>
            <p className="text-xs text-slate-400">Enterprise Accounting & IFRS / GAAP ERP v1.0</p>
          </div>
        </div>

        {/* Entity Switcher */}
        <div className="flex items-center bg-slate-800 rounded-lg px-3 py-1.5 border border-slate-700">
          <Globe className="w-4 h-4 text-indigo-400 mr-2" />
          <span className="text-xs text-slate-400 mr-2">Entity:</span>
          <select
            value={selectedEntityId}
            onChange={(e) => onSelectEntity(e.target.value)}
            className="bg-transparent text-sm text-white font-medium focus:outline-none cursor-pointer"
          >
            {entities.map(ent => (
              <option key={ent.id} value={ent.id} className="bg-slate-800 text-white">
                {ent.name} ({ent.code} - {ent.baseCurrency})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Base Currency Badge */}
        {currentEntity && (
          <div className="hidden md:flex items-center space-x-1.5 bg-slate-800/80 px-3 py-1 rounded-full text-xs border border-slate-700">
            <span className="text-slate-400">Base Currency:</span>
            <span className="font-bold text-emerald-400">{currentEntity.baseCurrency}</span>
          </div>
        )}

        {/* Role Switcher */}
        <div className="flex items-center bg-slate-800 rounded-lg px-3 py-1.5 border border-slate-700">
          <UserCheck className="w-4 h-4 text-indigo-400 mr-2" />
          <span className="text-xs text-slate-400 mr-2">Role:</span>
          <select
            value={currentUser.role}
            onChange={(e) => onSelectRole(e.target.value as UserRole)}
            className="bg-transparent text-sm font-semibold text-emerald-400 focus:outline-none cursor-pointer"
          >
            <option value="ADMIN" className="bg-slate-800 text-white">ADMIN (Full Access)</option>
            <option value="CONTROLLER" className="bg-slate-800 text-white">CONTROLLER (Post & Revalue)</option>
            <option value="JUNIOR_ACCOUNTANT" className="bg-slate-800 text-white">JUNIOR_ACCOUNTANT (Draft Only)</option>
            <option value="EXTERNAL_AUDITOR" className="bg-slate-800 text-white">EXTERNAL_AUDITOR (Read-Only)</option>
          </select>
        </div>

        {/* Re-Seed DB */}
        <button
          onClick={onRefreshSeed}
          title="Reset & Seeding Demo Data"
          className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-slate-300 hover:text-white transition flex items-center space-x-1 text-xs border border-slate-700"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden lg:inline">Reset Seeder</span>
        </button>

        <div className="flex items-center space-x-2 border-l border-slate-700 pl-4">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/30">
            {currentUser.email.substring(0, 2).toUpperCase()}
          </div>
          <div className="hidden xl:block text-left text-xs">
            <div className="font-medium text-slate-200">{currentUser.email}</div>
            <div className="text-slate-400 text-[10px]">Secure Enterprise Session</div>
          </div>
        </div>
      </div>
    </header>
  );
};
