import React from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password?: string;
  showDetails?: boolean;
}

export interface StrengthAnalysis {
  score: number; // 0 to 5
  level: 'Weak' | 'Fair' | 'Good' | 'Strong';
  colorClass: string;
  bgClass: string;
  widthPercent: number;
  checks: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

export function analyzePasswordStrength(password: string = ''): StrengthAnalysis {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  let score = 0;
  if (checks.length) score += 1;
  if (password.length >= 12) score += 1;
  if (checks.uppercase && checks.lowercase) score += 1;
  if (checks.number) score += 1;
  if (checks.special) score += 1;

  if (password.length === 0) {
    return {
      score: 0,
      level: 'Weak',
      colorClass: 'text-slate-500',
      bgClass: 'bg-slate-800',
      widthPercent: 0,
      checks,
    };
  }

  if (score <= 2) {
    return {
      score,
      level: 'Weak',
      colorClass: 'text-rose-400',
      bgClass: 'bg-rose-500',
      widthPercent: 25,
      checks,
    };
  }

  if (score === 3) {
    return {
      score,
      level: 'Fair',
      colorClass: 'text-amber-400',
      bgClass: 'bg-amber-500',
      widthPercent: 50,
      checks,
    };
  }

  if (score === 4) {
    return {
      score,
      level: 'Good',
      colorClass: 'text-cyan-400',
      bgClass: 'bg-cyan-500',
      widthPercent: 75,
      checks,
    };
  }

  return {
    score,
    level: 'Strong',
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500',
    widthPercent: 100,
    checks,
  };
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password = '',
  showDetails = true,
}) => {
  const analysis = analyzePasswordStrength(password);

  if (!password) {
    return null;
  }

  return (
    <div className="space-y-2 mt-2" aria-live="polite">
      {/* Header with level text */}
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-slate-400">Password Strength:</span>
        <span className={`font-bold uppercase tracking-wider ${analysis.colorClass}`}>
          {analysis.level}
        </span>
      </div>

      {/* Colored Progress Bar */}
      <div
        className="h-1.5 w-full bg-slate-950 border border-slate-800 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={analysis.widthPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`Password strength is ${analysis.level}`}
      >
        <div
          className={`h-full transition-all duration-300 ${analysis.bgClass}`}
          style={{ width: `${analysis.widthPercent}%` }}
        />
      </div>

      {/* Requirements Checklist */}
      {showDetails && (
        <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px] font-mono">
          <div
            className={`flex items-center space-x-1 ${
              analysis.checks.length ? 'text-emerald-400' : 'text-slate-500'
            }`}
          >
            {analysis.checks.length ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>Min 8 characters</span>
          </div>

          <div
            className={`flex items-center space-x-1 ${
              analysis.checks.uppercase && analysis.checks.lowercase
                ? 'text-emerald-400'
                : 'text-slate-500'
            }`}
          >
            {analysis.checks.uppercase && analysis.checks.lowercase ? (
              <Check className="w-3 h-3" />
            ) : (
              <X className="w-3 h-3" />
            )}
            <span>Upper & Lowercase</span>
          </div>

          <div
            className={`flex items-center space-x-1 ${
              analysis.checks.number ? 'text-emerald-400' : 'text-slate-500'
            }`}
          >
            {analysis.checks.number ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>At least 1 Number</span>
          </div>

          <div
            className={`flex items-center space-x-1 ${
              analysis.checks.special ? 'text-emerald-400' : 'text-slate-500'
            }`}
          >
            {analysis.checks.special ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>1 Special Symbol</span>
          </div>
        </div>
      )}
    </div>
  );
};
