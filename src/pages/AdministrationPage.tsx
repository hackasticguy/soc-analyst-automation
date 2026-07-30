import React, { useState, useEffect } from 'react';
import { useAdmin } from '../contexts/AdminContext';
import { useAuth } from '../contexts/AuthContext';
import { ApiKeyManager } from '../components/ApiKeyManager';
import { AdminDashboardView } from '../components/admin/AdminDashboardView';
import { AdminUsersView } from '../components/admin/AdminUsersView';
import { AdminHealthView } from '../components/admin/AdminHealthView';
import { AdminAuditLogsView } from '../components/admin/AdminAuditLogsView';
import { AdminPoliciesView } from '../components/admin/AdminPoliciesView';
import { AdminBackupView } from '../components/admin/AdminBackupView';
import { 
  ShieldCheck, 
  Key, 
  Users, 
  Activity, 
  FileText, 
  Lock, 
  Database, 
  LayoutDashboard,
  ShieldAlert,
  Clock,
  Sparkles
} from 'lucide-react';

export const AdministrationPage: React.FC = () => {
  const { adminVerified, remainingSeconds, revokeElevatedSession, openVerificationModal } = useAdmin();
  const { user, hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const isAdminRole = hasRole(['ADMIN']);

  // Prompt for password verification upon entering if not yet elevated
  useEffect(() => {
    if (isAdminRole && !adminVerified) {
      openVerificationModal();
    }
  }, [isAdminRole, adminVerified, openVerificationModal]);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'integrations', label: 'Integrations', icon: Key },
    { id: 'users', label: 'Users & Roles', icon: Users },
    { id: 'health', label: 'System Health', icon: Activity },
    { id: 'audit-logs', label: 'Audit Logs', icon: FileText },
    { id: 'policies', label: 'Security Policies', icon: Lock },
    { id: 'backup', label: 'Backup & Restore', icon: Database },
  ];

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
        <div className="flex items-start space-x-3.5">
          <div className="w-11 h-11 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                System Administration & Governance
              </h1>
              {isAdminRole ? (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  SYSTEM ADMIN
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  READ-ONLY VIEW ({user?.role})
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Secure administration panel for threat integrations, role-based clearance, system telemetry, and audit compliance.
            </p>
          </div>
        </div>

        {/* Elevated Session Timer Bar */}
        <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shrink-0">
          {adminVerified ? (
            <div className="flex items-center space-x-3 text-xs">
              <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Elevated Session Active</span>
              </div>
              <span className="font-mono bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded font-bold border border-emerald-200 dark:border-emerald-800">
                {formatTimer(remainingSeconds)}
              </span>
              <button
                onClick={revokeElevatedSession}
                className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
              >
                Lock
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-amber-600 dark:text-amber-400 font-medium">Standard Session</span>
              <button
                onClick={() => openVerificationModal()}
                className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer transition-colors shadow-xs"
              >
                Verify Password
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-1 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all cursor-pointer whitespace-nowrap border-b-2 ${
                isActive
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 border-t border-x border-slate-200 dark:border-slate-800 -mb-[1px]'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Module Content Switcher */}
      <div className="min-h-[500px]">
        {activeTab === 'dashboard' && (
          <AdminDashboardView onNavigateTab={(tab) => setActiveTab(tab)} />
        )}

        {activeTab === 'integrations' && (
          <ApiKeyManager isReadOnly={!isAdminRole} />
        )}

        {activeTab === 'users' && (
          <AdminUsersView isReadOnly={!isAdminRole} />
        )}

        {activeTab === 'health' && (
          <AdminHealthView />
        )}

        {activeTab === 'audit-logs' && (
          <AdminAuditLogsView />
        )}

        {activeTab === 'policies' && (
          <AdminPoliciesView isReadOnly={!isAdminRole} />
        )}

        {activeTab === 'backup' && (
          <AdminBackupView isReadOnly={!isAdminRole} />
        )}
      </div>
    </div>
  );
};
