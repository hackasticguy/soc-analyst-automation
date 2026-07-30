import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { Mail, ArrowLeft, Send } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const { addToast } = useNotification();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    addToast('SUCCESS', 'Reset Link Dispatched', `Password reset token sent to ${email}`);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
      <div className="space-y-1 text-center">
        <h2 className="text-lg font-bold font-mono text-slate-900">Reset Analyst Credentials</h2>
        <p className="text-xs text-slate-600">Enter work email to receive secure recovery magic link</p>
      </div>

      {submitted ? (
        <div className="p-4 rounded-2xl bg-blue-50/40 border border-cyan-800/60 text-center space-y-3 font-mono text-xs">
          <p className="text-blue-700 font-semibold">Recovery Email Dispatched</p>
          <p className="text-slate-600 font-sans text-xs">
            Please check <span className="text-cyan-200">{email}</span> for your SOC password reset token.
          </p>
          <Link
            to="/login"
            className="inline-block mt-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-800 hover:text-white hover:bg-slate-100 transition-colors"
          >
            Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-700 mb-1.5">Registered Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@sentinelsoc.internal"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-300/60"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-mono text-xs font-bold transition-all shadow-lg"
          >
            <Send className="w-4 h-4" />
            <span>Send Reset Token</span>
          </button>
        </form>
      )}

      <div className="text-center pt-2 border-t border-slate-200">
        <Link to="/login" className="inline-flex items-center space-x-1.5 text-xs font-mono text-slate-600 hover:text-blue-600 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Analyst Login</span>
        </Link>
      </div>
    </div>
  );
};
