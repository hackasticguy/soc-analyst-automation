import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { Clock, RefreshCw, LogOut, ShieldAlert } from 'lucide-react';

const SESSION_DURATION_SECONDS = 15 * 60; // 15 minutes
const WARNING_THRESHOLD_SECONDS = 2 * 60; // 2 minutes

export const SessionTimeoutModal: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const { addToast } = useNotification();
  const [timeLeft, setTimeLeft] = useState<number>(SESSION_DURATION_SECONDS);
  const [showWarning, setShowWarning] = useState<boolean>(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setTimeLeft(SESSION_DURATION_SECONDS);
      setShowWarning(false);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          addToast('ERROR', 'Expired Session', 'Your security session has expired. Please log in again.');
          logout();
          return 0;
        }

        const next = prev - 1;
        if (next <= WARNING_THRESHOLD_SECONDS && !showWarning) {
          setShowWarning(true);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAuthenticated, showWarning]);

  const handleExtendSession = () => {
    setTimeLeft(SESSION_DURATION_SECONDS);
    setShowWarning(false);
    addToast('SUCCESS', 'Session Refreshed', 'JWT authentication token extended for another 15 minutes.');
  };

  const handleLogoutNow = () => {
    setShowWarning(false);
    addToast('SUCCESS', 'Logout Successful', 'You have securely logged out of SentinelSOC.');
    logout();
  };

  if (!isAuthenticated || !showWarning) {
    return null;
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
    >
      <div className="max-w-md w-full bg-slate-900 border border-amber-800/80 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center space-x-3 text-amber-400">
          <div className="p-2.5 bg-amber-950/80 border border-amber-800 rounded-2xl">
            <ShieldAlert className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h3 id="session-modal-title" className="text-base font-bold font-mono text-slate-100">
              Security Session Expiring
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              Due to SOC security policy, inactive sessions expire automatically.
            </p>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center space-y-1">
          <span className="text-[10px] font-mono uppercase text-slate-500">Session Expiry Countdown</span>
          <div className="text-3xl font-bold font-mono text-amber-400 flex items-center justify-center space-x-2">
            <Clock className="w-6 h-6 text-amber-400 animate-pulse" />
            <span>{formattedTime}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={handleExtendSession}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition-all shadow-lg shadow-cyan-950/50"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh JWT Session</span>
          </button>
          <button
            onClick={handleLogoutNow}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs transition-colors border border-slate-700"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Log Out Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
