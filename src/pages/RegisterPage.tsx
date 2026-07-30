import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { UserRole } from '../types/auth';
import { PasswordInput } from '../components/ui/PasswordInput';
import { User, Mail, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('TIER2_ANALYST');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      addToast('ERROR', 'Registration Failed', 'Passwords do not match. Please verify your entries.');
      return;
    }
    if (!agreed) {
      addToast('WARNING', 'Terms Agreement Required', 'Please accept the SOC Security & Clearance Terms.');
      return;
    }
    setLoading(true);
    try {
      await register({ full_name: fullName, email, password, role });
      addToast('SUCCESS', 'Registration Successful', 'New security analyst profile created successfully.');
      navigate('/');
    } catch (err: any) {
      addToast('ERROR', 'Registration Failed', err?.message || 'Failed to register analyst profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
      <div className="space-y-1 text-center">
        <h2 className="text-lg font-bold font-mono text-slate-900">Request Analyst Clearance</h2>
        <p className="text-xs text-slate-600">Register new Security Operations account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" aria-label="Analyst Registration Form">
        <div>
          <label htmlFor="register-fullname" className="block text-xs font-mono text-slate-700 mb-1.5">Full Name</label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
            <input
              id="register-fullname"
              type="text"
              required
              disabled={loading}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Sarah Connor"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-300/60 disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="block text-xs font-mono text-slate-700 mb-1.5">Work Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
            <input
              id="register-email"
              type="email"
              required
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="s.connor@sentinelsoc.internal"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-300/60 disabled:opacity-50"
            />
          </div>
        </div>

        <PasswordInput
          id="register-password"
          label="Password"
          required
          disabled={loading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••••"
          autoComplete="new-password"
          showStrengthMeter={true}
        />

        <PasswordInput
          id="register-confirm-password"
          label="Confirm Password"
          required
          disabled={loading}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••••••"
          autoComplete="new-password"
          confirmTargetValue={password}
        />

        <div>
          <label htmlFor="register-role" className="block text-xs font-mono text-slate-700 mb-1.5">SOC Clearance Tier</label>
          <div className="relative">
            <ShieldCheck className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
            <select
              id="register-role"
              disabled={loading}
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-300/60 disabled:opacity-50"
            >
              <option value="TIER2_ANALYST">Tier-2 Incident Responder</option>
              <option value="LEAD_ANALYST">Lead SOC Analyst</option>
              <option value="ADMIN">SOC Platform Administrator</option>
            </select>
          </div>
        </div>

        <label className="flex items-start space-x-2.5 text-xs font-sans text-slate-600 cursor-pointer pt-1">
          <input
            type="checkbox"
            disabled={loading}
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 rounded bg-slate-50 border-slate-200 text-cyan-500"
          />
          <span>I agree to the SentinelSOC Confidentiality & Security Protocol guidelines.</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-mono text-xs font-bold transition-all shadow-lg disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
              <span>Provisioning Account...</span>
            </>
          ) : (
            <>
              <span>Submit Registration Request</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center pt-2 border-t border-slate-200">
        <p className="text-xs text-slate-600">
          Already cleared?{' '}
          <Link to="/login" className="font-mono text-blue-600 hover:underline font-semibold">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
};

