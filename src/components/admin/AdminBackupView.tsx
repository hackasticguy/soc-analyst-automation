import React, { useEffect, useState } from 'react';
import { adminService, BackupSnapshotItem } from '../../services/adminService';
import { useAdmin } from '../../contexts/AdminContext';
import { useNotification } from '../../contexts/NotificationContext';
import { 
  Database, 
  Plus, 
  RotateCcw, 
  Trash2, 
  Loader2, 
  HardDrive, 
  CheckCircle2, 
  AlertOctagon, 
  Clock, 
  ShieldAlert,
  FileCheck
} from 'lucide-react';

interface AdminBackupViewProps {
  isReadOnly?: boolean;
}

export const AdminBackupView: React.FC<AdminBackupViewProps> = ({ isReadOnly = false }) => {
  const { addToast } = useNotification();
  const { requireElevatedAdmin } = useAdmin();

  const [backups, setBackups] = useState<BackupSnapshotItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [creating, setCreating] = useState<boolean>(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [description, setDescription] = useState<string>('');

  const fetchBackups = async () => {
    try {
      setLoading(true);
      const data = await adminService.getBackups();
      setBackups(data);
    } catch (err: any) {
      addToast('ERROR', 'Backup Error', 'Failed to fetch stored backup snapshots.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreateBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot create backup snapshots.');
      return;
    }

    await requireElevatedAdmin('Create Backup Snapshot', async () => {
      try {
        setCreating(true);
        const created = await adminService.createBackup(description);
        setBackups(prev => [created, ...prev]);
        setDescription('');
        addToast('SUCCESS', 'Snapshot Created', `Backup snapshot ${created.id} stored successfully (${created.sizeFormatted}).`);
      } catch (err: any) {
        addToast('ERROR', 'Backup Failed', err.message || 'Failed to create backup snapshot.');
      } finally {
        setCreating(false);
      }
    });
  };

  const handleRestoreBackup = async (snapshot: BackupSnapshotItem) => {
    if (isReadOnly) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot restore system backups.');
      return;
    }

    if (!window.confirm(`Are you sure you want to restore system state from snapshot ${snapshot.id}? This will overwrite existing incident metadata.`)) {
      return;
    }

    await requireElevatedAdmin('Restore System State from Backup', async () => {
      try {
        setRestoringId(snapshot.id);
        const restored = await adminService.restoreBackup(snapshot.id);
        setBackups(prev => prev.map(b => b.id === snapshot.id ? restored : b));
        addToast('SUCCESS', 'System State Restored', `Successfully restored configuration and incident history from ${snapshot.id}.`);
      } catch (err: any) {
        addToast('ERROR', 'Restore Failed', err.message || 'Failed to restore snapshot.');
      } finally {
        setRestoringId(null);
      }
    });
  };

  const handleResetSystem = async () => {
    if (isReadOnly) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot execute system reset.');
      return;
    }

    if (!window.confirm('CRITICAL WARNING: Are you sure you want to execute a system reset? This action is audited and cannot be undone.')) {
      return;
    }

    await requireElevatedAdmin('Execute System Reset', async () => {
      try {
        await adminService.resetSystem();
        addToast('WARNING', 'System Reset Executed', 'System reset executed successfully.');
      } catch (err: any) {
        addToast('ERROR', 'Reset Failed', err.message || 'Failed to execute reset.');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Backup & System Recovery Engine
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create point-in-time state backups of encrypted API key vaults, incident databases, and audit logs.
          </p>
        </div>
      </div>

      {/* Create Backup Box */}
      <form onSubmit={handleCreateBackup} className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm space-y-4">
        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" />
          Create New Point-In-Time Backup Snapshot
        </h4>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Snapshot description (e.g. Pre-maintenance state snapshot)..."
            className="flex-1 h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs text-slate-900 dark:text-slate-100 w-full"
          />
          <button
            type="submit"
            disabled={isReadOnly || creating}
            className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0"
          >
            {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <HardDrive className="w-3.5 h-3.5" />}
            <span>Generate Snapshot</span>
          </button>
        </div>
      </form>

      {/* Snapshots Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Loading stored snapshots...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="p-3.5">Snapshot ID & Date</th>
                  <th className="p-3.5">Created By</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5">Size</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                {backups.map(snap => {
                  const isRestoring = restoringId === snap.id;

                  return (
                    <tr key={snap.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5">
                        <div className="space-y-0.5">
                          <p className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">{snap.id}</p>
                          <p className="text-[10px] text-slate-400">{new Date(snap.createdAt).toLocaleString()}</p>
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-700 dark:text-slate-300 font-medium">
                        {snap.createdBy}
                      </td>

                      <td className="p-3.5 text-slate-600 dark:text-slate-400">
                        {snap.description}
                      </td>

                      <td className="p-3.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {snap.sizeFormatted}
                      </td>

                      <td className="p-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          snap.status === 'RESTORED'
                            ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200'
                            : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200'
                        }`}>
                          {snap.status}
                        </span>
                      </td>

                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleRestoreBackup(snap)}
                          disabled={isReadOnly || isRestoring}
                          className="px-3 py-1.5 rounded bg-indigo-50 dark:bg-indigo-950 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold transition-colors flex items-center space-x-1 ml-auto cursor-pointer disabled:opacity-40"
                        >
                          {isRestoring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                          <span>Restore</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Danger Zone */}
      <div className="p-5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 space-y-3">
        <div className="flex items-center space-x-2 text-rose-700 dark:text-rose-400">
          <AlertOctagon className="w-4 h-4" />
          <h4 className="text-xs font-bold uppercase tracking-wider">Administrative Danger Zone</h4>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Executing a system state purge will reset temporary caches and state counters while logging an audited administrative action.
        </p>
        <button
          onClick={handleResetSystem}
          disabled={isReadOnly}
          className="px-3.5 py-2 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-40"
        >
          Execute System Reset
        </button>
      </div>
    </div>
  );
};
