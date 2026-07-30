import React, { useState } from 'react';
import { Settings, Save, KeyRound, Loader2, ShieldCheck, ExternalLink, Bell, Sun } from 'lucide-react';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useNotification } from '../contexts/NotificationContext';
import { useTheme } from '../contexts/ThemeContext';
import { Link } from 'react-router-dom';

export const SettingsPage: React.FC = () => {
  const { addToast } = useNotification();
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    if (theme === 'DARK') {
      setTheme('LIGHT');
    } else {
      setTheme('DARK');
    }
  };

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Preference Toggles
  const [desktopNotify, setDesktopNotify] = useState(true);

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      addToast('ERROR', 'Mismatch Passwords', 'New passwords do not match. Please verify your entries.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast('SUCCESS', 'Password Changed', 'Your analyst passphrase has been updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-600" />
          Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Personal security preferences, password management, and notification toggles.
        </p>
      </div>

      {/* Administration Redirect Banner for API Keys */}
      <div className="p-4 rounded-xl bg-blue-50/80 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-md">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              API Key Management Relocated
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
              Threat Intelligence provider API keys are managed centrally in Administration → Integrations with AES-256 vault encryption.
            </p>
          </div>
        </div>
        <Link
          to="/admin"
          className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shrink-0 cursor-pointer transition-colors shadow-sm"
        >
          <span>Administration</span>
          <ExternalLink className="w-4 h-4 ml-1" />
        </Link>
      </div>

      {/* User Preferences & Theme */}
      <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 transition-all hover:shadow-md">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Bell className="w-5 h-5 text-blue-600" />
          Display & Notification Preferences
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
          <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Interface Cyber Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">Current: {theme}</p>
            </div>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Cycle Theme</span>
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Critical Incident Toast Alerts</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Real-time desktop notification toasts</p>
            </div>
            <input
              type="checkbox"
              checked={desktopNotify}
              onChange={(e) => setDesktopNotify(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 transition-all hover:shadow-md">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <KeyRound className="w-5 h-5 text-slate-500" />
          Change Password
        </h3>
        <form onSubmit={handleChangePassword} className="space-y-6 max-w-xl" aria-label="Change Password Form">
          <PasswordInput
            id="settings-current-password"
            label="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••••••"
            required
            disabled={loading}
            autoComplete="current-password"
          />
          <PasswordInput
            id="settings-new-password"
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••••••"
            required
            disabled={loading}
            autoComplete="new-password"
            showStrengthMeter={true}
          />
          <PasswordInput
            id="settings-confirm-password"
            label="Confirm New Password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            placeholder="••••••••••••"
            required
            disabled={loading}
            autoComplete="new-password"
            confirmTargetValue={newPassword}
          />
          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Update Password</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};


