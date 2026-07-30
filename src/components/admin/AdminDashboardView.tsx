import React from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import { 
  ShieldCheck, 
  Key, 
  Users, 
  Activity, 
  FileText, 
  Lock, 
  Database, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Zap,
  RotateCcw
} from 'lucide-react';

interface AdminDashboardViewProps {
  onNavigateTab: (tab: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onNavigateTab }) => {
  const { adminVerified, remainingSeconds, revokeElevatedSession, openVerificationModal } = useAdmin();

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  const modules = [
    {
      id: 'integrations',
      title: 'Integrations & API Vault',
      description: 'Manage threat intel providers, AI engines, and webhook orchestrators.',
      icon: Key,
      stats: '9 Active Connectors',
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800'
    },
    {
      id: 'users',
      title: 'Users & Roles (RBAC)',
      description: 'Assign analyst clearance tiers, departments, and active account statuses.',
      icon: Users,
      stats: '4 System Accounts',
      color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800'
    },
    {
      id: 'health',
      title: 'System Health & Telemetry',
      description: 'Monitor server memory, uptime, API latency distributions, and background queues.',
      icon: Activity,
      stats: '99.8% System Health',
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800'
    },
    {
      id: 'audit-logs',
      title: 'Security Audit Logs',
      description: 'Review immutable governance audit trails, IP origins, and admin actions.',
      icon: FileText,
      stats: 'Immutable Audit Trail',
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800'
    },
    {
      id: 'policies',
      title: 'Security Governance Policies',
      description: 'Enforce password complexity, session timeouts, and IP whitelist rules.',
      icon: Lock,
      stats: '15m Admin Session Timeout',
      color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800'
    },
    {
      id: 'backup',
      title: 'Backup & Restore Engine',
      description: 'Generate point-in-time state snapshots or execute system recovery.',
      icon: Database,
      stats: '2 Snapshots Stored',
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Elevated Admin Session Status Banner */}
      <div className={`p-5 rounded-lg border transition-all ${
        adminVerified
          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
          : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              adminVerified
                ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300'
            }`}>
              {adminVerified ? <ShieldCheck className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {adminVerified ? 'Elevated Administrator Session Active' : 'Elevated Administrator Session Inactive'}
                </h3>
                {adminVerified && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatTimer(remainingSeconds)} REMAINING
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {adminVerified
                  ? 'Password verification confirmed. Full administrative governance access granted. Automatically expires in 15 minutes.'
                  : 'You are currently viewing with normal privileges. Sensitive administrative modifications require password verification.'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {adminVerified ? (
              <button
                onClick={revokeElevatedSession}
                className="px-3 py-1.5 rounded-md bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs font-medium transition-colors cursor-pointer"
              >
                Revoke Admin Privilege
              </button>
            ) : (
              <button
                onClick={() => openVerificationModal()}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verify Password</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Module Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <div
            key={mod.id}
            onClick={() => onNavigateTab(mod.id)}
            className="p-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-600 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className={`p-2.5 rounded-lg border ${mod.color}`}>
                  <mod.icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono font-medium text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-100 dark:border-slate-800">
                  {mod.stats}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {mod.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {mod.description}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
              <span>Access Module</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
