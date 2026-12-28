import React, { useEffect, useState } from 'react';
import { Entity, UserRole, Account } from './types/accounting';
import { fetchEntities, fetchAccounts, triggerSeed } from './services/api';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { GeneralLedgerView } from './components/GeneralLedgerView';
import { ArApView } from './components/ArApView';
import { FxRevalView } from './components/FxRevalView';
import { ReportsView } from './components/ReportsView';
import { AuditComplianceView } from './components/AuditComplianceView';
import { ReportVerifyView } from './components/ReportVerifyView';
import { DevOpsView } from './components/DevOpsView';
import { JournalEntryModal } from './components/JournalEntryModal';
import { Plus } from 'lucide-react';

export default function App() {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [selectedEntityId, setSelectedEntityId] = useState<string>('');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<{ email: string; role: UserRole }>({
    email: 'admin@example.com',
    role: 'ADMIN',
  });
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadInitialData = async () => {
    try {
      const ents = await fetchEntities();
      setEntities(ents);
      if (ents.length > 0 && !selectedEntityId) {
        setSelectedEntityId(ents[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedEntityId) {
      fetchAccounts(selectedEntityId).then(accs => setAccounts(accs));
    }
  }, [selectedEntityId]);

  const handleRefreshSeed = async () => {
    await triggerSeed();
    await loadInitialData();
    if (selectedEntityId) {
      const accs = await fetchAccounts(selectedEntityId);
      setAccounts(accs);
    }
    alert('Database re-seeded successfully!');
  };

  const currentEntity = entities.find(e => e.id === selectedEntityId) || entities[0];

  if (loading || !currentEntity) {
    return (
      <div className="bg-slate-950 min-h-screen text-white flex items-center justify-center font-sans">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <div className="text-sm font-medium text-slate-400">Loading Open Multi-Currency General Ledger...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <Header
        entities={entities}
        selectedEntityId={selectedEntityId}
        onSelectEntity={setSelectedEntityId}
        currentUser={currentUser}
        onSelectRole={role => setCurrentUser({ ...currentUser, role })}
        onRefreshSeed={handleRefreshSeed}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-slate-950 relative">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Quick Journal Entry CTA Button */}
            {activeTab !== 'verify' && activeTab !== 'devops' && (
              <div className="flex justify-end">
                <button
                  onClick={() => setIsJournalModalOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shadow-lg shadow-indigo-600/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Double-Entry Journal</span>
                </button>
              </div>
            )}

            {activeTab === 'dashboard' && <DashboardView currentEntity={currentEntity} />}
            {activeTab === 'gl' && <GeneralLedgerView currentEntity={currentEntity} />}
            {activeTab === 'journals' && <GeneralLedgerView currentEntity={currentEntity} />}
            {activeTab === 'ar_ap' && <ArApView currentEntity={currentEntity} />}
            {activeTab === 'fx' && <FxRevalView currentEntity={currentEntity} currentUser={currentUser} />}
            {activeTab === 'reports' && <ReportsView currentEntity={currentEntity} />}
            {activeTab === 'audit' && <AuditComplianceView currentEntity={currentEntity} currentUser={currentUser} />}
            {activeTab === 'verify' && <ReportVerifyView />}
            {activeTab === 'devops' && <DevOpsView />}
          </div>
        </main>
      </div>

      {/* Journal Entry Modal */}
      <JournalEntryModal
        currentEntity={currentEntity}
        accounts={accounts}
        currentUser={currentUser}
        isOpen={isJournalModalOpen}
        onClose={() => setIsJournalModalOpen(false)}
        onSuccess={() => {
          // Refresh data if needed
        }}
      />
    </div>
  );
}
