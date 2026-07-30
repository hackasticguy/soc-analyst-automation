import React from 'react';
import { useNotification, ToastType } from '../contexts/NotificationContext';
import { AlertTriangle, CheckCircle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useNotification();

  if (toasts.length === 0) return null;

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'SUCCESS':
        return <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />;
      case 'ERROR':
        return <XCircle className="w-5 h-5 text-rose-600 shrink-0" />;
      case 'WARNING':
        return <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-blue-600 shrink-0" />;
    }
  };

  const getBg = (type: ToastType) => {
    switch (type) {
      case 'SUCCESS':
        return 'bg-white border-emerald-200 text-emerald-200';
      case 'ERROR':
        return 'bg-white border-rose-500/40 text-rose-200';
      case 'WARNING':
        return 'bg-white border-amber-500/40 text-amber-200';
      default:
        return 'bg-white border-blue-200 text-cyan-200';
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-3 max-w-md w-full px-4 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 ${getBg(
            toast.type
          )}`}
        >
          {getIcon(toast.type)}
          <div className="ml-3 flex-1">
            <h4 className="text-xs font-bold font-mono uppercase tracking-wide">
              {toast.title}
            </h4>
            {toast.message && (
              <p className="text-xs mt-1 text-slate-700 leading-relaxed font-sans">
                {toast.message}
              </p>
            )}
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="ml-2 text-slate-600 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
