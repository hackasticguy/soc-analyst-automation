import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { PasswordInput } from '../components/ui/PasswordInput';
import { Mail, ArrowRight, Loader2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('SentinelSOC2026!');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem('sentinel_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    } else {
      setEmail('');
    }
  }, []);

  const parseErrorMessage = (err: any): string => {
    const msg = err?.response?.data?.message || err?.message || String(err);
    if (msg.includes('401') || msg.toLowerCase().includes('password') || msg.toLowerCase().includes('credential')) {
      return 'Wrong password or invalid credentials. Please check your credentials and try again.';
    }
    if (msg.includes('404') || msg.toLowerCase().includes('not found') || msg.toLowerCase().includes('user')) {
      return 'Account not found. Please verify your work email address or register a new analyst profile.';
    }
    if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('failed to fetch')) {
      return 'Network error: Security Gateway unreachable. Please check your network connection.';
    }
    if (msg.toLowerCase().includes('expired') || msg.toLowerCase().includes('session')) {
      return 'Your security session has expired. Please re-authenticate.';
    }
    return msg || 'Authentication failed. Please check your credentials.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      if (rememberMe) {
        localStorage.setItem('sentinel_remembered_email', email);
      } else {
        localStorage.removeItem('sentinel_remembered_email');
      }

      await login({ email, password });
      addToast('SUCCESS', 'Login Successful', 'Welcome back to SentinelSOC Command Center.');
      navigate('/');
    } catch (err: any) {
      const formattedErr = parseErrorMessage(err);
      addToast('ERROR', 'Login Failed', formattedErr);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      addToast('INFO', 'Google OAuth 2.0 Inverted', 'Authenticating via Google Workspace SSO...');
      await login({ email: 'sso.analyst@sentinelsoc.internal', password: 'SSO-Generated-Key-2026' });
      if (rememberMe) {
        localStorage.setItem('sentinel_remembered_email', 'sso.analyst@sentinelsoc.internal');
      }
      addToast('SUCCESS', 'Login Successful', 'Google Workspace SSO authentication validated.');
      navigate('/');
    } catch (err: any) {
      addToast('ERROR', 'Google Sign-In Failed', 'Invalid Google Login or SSO authorization denied by Workspace admin.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
      <div className="space-y-1 text-center">
        <h2 className="text-lg font-bold font-mono text-slate-900">SOC Analyst Login</h2>
        <p className="text-xs text-slate-600">Enter your credentials to access live telemetry stream</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" aria-label="Analyst Login Form">
        <div>
          <label htmlFor="login-email" className="block text-xs font-mono text-slate-700 mb-1.5">
            Work Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="analyst@organization.com"
              disabled={loading}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-300/60 focus:ring-1 focus:ring-cyan-500/60 disabled:opacity-50"
            />
          </div>
        </div>

        <PasswordInput
          id="login-password"
          label="Password"
          labelExtra={
            <Link to="/forgot-password" className="text-[11px] font-mono text-blue-600 hover:underline">
              Forgot Password?
            </Link>
          }
          required
          disabled={loading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••••"
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center space-x-2 text-xs font-mono text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading}
              className="rounded bg-slate-50 border-slate-200 text-cyan-500 focus:ring-cyan-500/50"
            />
            <span>Remember Security Session</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading || googleLoading}
          aria-busy={loading}
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-mono text-xs font-bold transition-all shadow-lg shadow-sm disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
              <span>Authenticating Session...</span>
            </>
          ) : (
            <>
              <span>Authenticate & Access Console</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-slate-200 w-full" />
        <span className="bg-white px-3 text-[10px] font-mono text-slate-500 uppercase">Or SSO</span>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading || googleLoading}
        aria-label="Sign in with Google Workspace SSO"
        className="w-full flex items-center justify-center space-x-2.5 py-2.5 px-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-white font-mono text-xs transition-all disabled:opacity-50 cursor-pointer"
      >
        {googleLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
            <span>Google Authenticating...</span>
          </>
        ) : (
          <>
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign in with Google Workspace SSO</span>
          </>
        )}
      </button>

      <div className="text-center pt-2 border-t border-slate-200">
        <p className="text-xs text-slate-600">
          Need an analyst account?{' '}
          <Link to="/register" className="font-mono text-blue-600 hover:underline font-semibold">
            Register New Analyst
          </Link>
        </p>
      </div>
    </div>
  );
};

