import React, { useEffect, useState } from 'react';
import { adminService, AdminUserItem } from '../../services/adminService';
import { useAdmin } from '../../contexts/AdminContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  UserX, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Loader2, 
  Clock, 
  Shield, 
  Lock, 
  AlertCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { UserRole } from '../../types/auth';

interface AdminUsersViewProps {
  isReadOnly?: boolean;
}

export const AdminUsersView: React.FC<AdminUsersViewProps> = ({ isReadOnly = false }) => {
  const { addToast } = useNotification();
  const { requireElevatedAdmin } = useAdmin();
  const { user: currentUser, updateUser } = useAuth();

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Invite Modal State
  const [isInviteModalOpen, setIsInviteModalOpen] = useState<boolean>(false);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<'ADMIN' | 'SOC_MANAGER' | 'TIER2_ANALYST' | 'SOC_ANALYST'>('TIER2_ANALYST');
  const [newUserDept, setNewUserDept] = useState<string>('SOC Incident Response');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Action loading states
  const [actionUserId, setActionUserId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (err: any) {
      addToast('ERROR', 'Fetch Failed', 'Unable to load user accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot create users.');
      return;
    }

    if (!newUserName.trim() || !newUserEmail.trim()) {
      addToast('ERROR', 'Validation Error', 'Name and Email are required.');
      return;
    }

    await requireElevatedAdmin('Create New User Account', async () => {
      try {
        setIsSubmitting(true);
        const created = await adminService.createUser({
          name: newUserName,
          email: newUserEmail,
          role: newUserRole,
          department: newUserDept
        });

        setUsers(prev => [created, ...prev]);
        setIsInviteModalOpen(false);
        setNewUserName('');
        setNewUserEmail('');
        addToast('SUCCESS', 'User Account Created', `Invited ${created.email} as ${created.role}.`);
      } catch (err: any) {
        addToast('ERROR', 'Creation Failed', err.message || 'Failed to create user account.');
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  const handleRoleChange = async (userId: string, newRole: 'ADMIN' | 'SOC_MANAGER' | 'TIER2_ANALYST' | 'SOC_ANALYST') => {
    if (isReadOnly) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot change user roles.');
      return;
    }

    await requireElevatedAdmin('Change User Role', async () => {
      try {
        setActionUserId(userId);
        const updated = await adminService.updateUserRole(userId, newRole);
        setUsers(prev => prev.map(u => u.id === userId ? updated : u));
        
        // If updating current logged in session user, update AuthContext
        if (currentUser && currentUser.id === userId) {
          updateUser({ ...currentUser, role: newRole as any });
        }

        addToast('SUCCESS', 'Role Updated', `Updated role for ${updated.email} to ${newRole}.`);
      } catch (err: any) {
        addToast('ERROR', 'Update Failed', err.message || 'Failed to update user role.');
      } finally {
        setActionUserId(null);
      }
    });
  };

  const handleStatusToggle = async (userItem: AdminUserItem) => {
    if (isReadOnly) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot modify user status.');
      return;
    }

    const nextStatus = userItem.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    await requireElevatedAdmin('Toggle User Status', async () => {
      try {
        setActionUserId(userItem.id);
        const updated = await adminService.updateUserStatus(userItem.id, nextStatus);
        setUsers(prev => prev.map(u => u.id === userItem.id ? updated : u));
        addToast('SUCCESS', 'Status Updated', `User ${updated.email} is now ${nextStatus}.`);
      } catch (err: any) {
        addToast('ERROR', 'Update Failed', err.message || 'Failed to update user status.');
      } finally {
        setActionUserId(null);
      }
    });
  };

  const handleDeleteUser = async (userItem: AdminUserItem) => {
    if (isReadOnly) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot delete users.');
      return;
    }

    if (!window.confirm(`Are you sure you want to permanently delete user ${userItem.email}?`)) {
      return;
    }

    await requireElevatedAdmin('Delete User Account', async () => {
      try {
        setActionUserId(userItem.id);
        await adminService.deleteUser(userItem.id);
        setUsers(prev => prev.filter(u => u.id !== userItem.id));
        addToast('SUCCESS', 'User Deleted', `User ${userItem.email} deleted successfully.`);
      } catch (err: any) {
        addToast('ERROR', 'Delete Failed', err.message || 'Failed to delete user.');
      } finally {
        setActionUserId(null);
      }
    });
  };

  // Quick Role Switcher for previewing RBAC in frontend session
  const handleSwitchMyRole = (targetRole: UserRole) => {
    if (currentUser) {
      updateUser({ ...currentUser, role: targetRole });
      addToast('INFO', 'Role Switched', `Active user session role switched to ${targetRole}.`);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            System Admin
          </span>
        );
      case 'SOC_MANAGER':
      case 'LEAD_ANALYST':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            SOC Manager
          </span>
        );
      case 'TIER2_ANALYST':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Tier 2 Analyst
          </span>
        );
      case 'SOC_ANALYST':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            SOC Analyst
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Role Switcher Tester for Preview */}
      <div className="p-4 rounded-lg bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-900/60 shadow-sm text-white space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
            <div>
              <span className="text-xs font-bold tracking-wide uppercase text-blue-300">
                Interactive RBAC Tester
              </span>
              <p className="text-xs text-slate-300 mt-0.5">
                Switch your active user role live to verify role-based administration visibility and privileges.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
            <span className="text-xs text-slate-400 mr-1">Active Role:</span>
            {[
              { role: 'ADMIN', label: 'System Admin' },
              { role: 'SOC_MANAGER', label: 'SOC Manager' },
              { role: 'TIER2_ANALYST', label: 'Tier 2 Analyst' },
              { role: 'SOC_ANALYST', label: 'SOC Analyst' },
            ].map(r => (
              <button
                key={r.role}
                onClick={() => handleSwitchMyRole(r.role as UserRole)}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                  currentUser?.role === r.role
                    ? 'bg-blue-600 text-white shadow ring-2 ring-blue-400'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Header & Invite Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Users & Role-Based Access Control (RBAC)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage operational security clearance tiers, departments, and active account authorizations.
          </p>
        </div>

        <button
          onClick={() => setIsInviteModalOpen(true)}
          disabled={isReadOnly}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-sm disabled:opacity-40 cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite New User</span>
        </button>
      </div>

      {/* User Accounts Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-sm font-medium">Loading user directory...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="p-3.5">User Name & Email</th>
                  <th className="p-3.5">Clearance Role</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Last Login</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                {users.map(u => {
                  const isCurrentAction = actionUserId === u.id;

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">{u.name}</p>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{u.email}</p>
                        </div>
                      </td>

                      <td className="p-3.5">
                        {isReadOnly ? (
                          getRoleBadge(u.role)
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as any)}
                            disabled={isCurrentAction}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                          >
                            <option value="ADMIN">System Admin</option>
                            <option value="SOC_MANAGER">SOC Manager</option>
                            <option value="TIER2_ANALYST">Tier 2 Analyst</option>
                            <option value="SOC_ANALYST">SOC Analyst</option>
                          </select>
                        )}
                      </td>

                      <td className="p-3.5 text-slate-600 dark:text-slate-300">
                        {u.department}
                      </td>

                      <td className="p-3.5">
                        <button
                          onClick={() => handleStatusToggle(u)}
                          disabled={isReadOnly || isCurrentAction}
                          title="Click to toggle status"
                          className="cursor-pointer disabled:opacity-50"
                        >
                          {u.status === 'ACTIVE' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              ACTIVE
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              INACTIVE
                            </span>
                          )}
                        </button>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-slate-400">
                        {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                      </td>

                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleDeleteUser(u)}
                          disabled={isReadOnly || isCurrentAction}
                          title="Delete User"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors cursor-pointer disabled:opacity-30"
                        >
                          {isCurrentAction ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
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

      {/* Invite Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-blue-600" />
                Invite New Analyst Account
              </h3>
              <button onClick={() => setIsInviteModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  required
                  className="w-full h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="a.mercer@sentinelsoc.internal"
                  required
                  className="w-full h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Clearance Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as any)}
                  className="w-full h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="ADMIN">System Admin</option>
                  <option value="SOC_MANAGER">SOC Manager</option>
                  <option value="TIER2_ANALYST">Tier 2 Analyst</option>
                  <option value="SOC_ANALYST">SOC Analyst</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Department</label>
                <input
                  type="text"
                  value={newUserDept}
                  onChange={(e) => setNewUserDept(e.target.value)}
                  placeholder="e.g. Cyber Threat Intelligence"
                  className="w-full h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                  <span>Create Account</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
