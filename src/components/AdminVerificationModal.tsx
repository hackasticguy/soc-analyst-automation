import React, { useState } from 'react';
import { useAdmin } from '../contexts/AdminContext';
import { PasswordInput } from './ui/PasswordInput';
import { ShieldCheck, ShieldAlert, Lock, Loader2, X, AlertCircle } from 'lucide-react';

export const AdminVerificationModal: React.FC = () => {
  const { isModalOpen, closeVerificationModal, verifyPassword, isVerifying } = useAdmin();
  const [password, setPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setErrorMsg('Current password is required.');
      return;
    }

    setErrorMsg(null);
    const success = await verifyPassword(password);
    if (success) {
      setPassword('');
    } else {
      setErrorMsg('Invalid administrator password. Please try again.');
    }
  };

  const handleClose = () => {
    setPassword('');
    setErrorMsg(null);
    closeVerificationModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between bg-slate-50/50 dark:bg-slate-950/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Administrator Verification Required
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Elevated Security Governance Gateway
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/80 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
            For security reasons, please verify your password before accessing Administration.
          </p>

          {errorMsg && (
            <div className="p-3 rounded-md bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center space-x-2 text-xs text-rose-700 dark:text-rose-400">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Current Password <span className="text-rose-500">*</span>
            </label>
            <PasswordInput
              id="admin-verify-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password to elevate session..."
              required
              autoFocus
            />
          </div>

          <div className="p-3 rounded-md bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 text-[11px] text-blue-800 dark:text-blue-300 flex items-center space-x-2">
            <Lock className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
            <span>Successful verification grants a 15-minute elevated administrative session.</span>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleClose}
              disabled={isVerifying}
              className="px-4 py-2 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isVerifying || !password.trim()}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verify</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
