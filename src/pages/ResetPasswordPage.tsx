import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { PasswordInput } from '../components/ui/PasswordInput';
import { ArrowRight, Loader2 } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const { addToast } = useNotification();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      addToast('ERROR', 'Mismatch Passwords', 'Passwords do not match. Please verify your entries.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast('SUCCESS', 'Password Changed', 'Your SOC account password has been reset successfully.');
      navigate('/login');
    }, 600);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
      <div className="space-y-1 text-center">
        <h2 className="text-lg font-bold font-mono text-slate-900">Set New Password</h2>
        <p className="text-xs text-slate-600">Specify your new SOC access passphrase</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" aria-label="Reset Password Form">
        <PasswordInput
          id="reset-new-password"
          label="New Password"
          required
          disabled={loading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••••"
          autoComplete="new-password"
          showStrengthMeter={true}
        />

        <PasswordInput
          id="reset-confirm-password"
          label="Confirm New Password"
          required
          disabled={loading}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••••••"
          autoComplete="new-password"
          confirmTargetValue={password}
        />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-mono text-xs font-bold transition-all shadow-lg disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
              <span>Updating Passphrase...</span>
            </>
          ) : (
            <>
              <span>Update Password & Login</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

