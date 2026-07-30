import React, { useState, forwardRef } from 'react';
import { Lock, Eye, EyeOff, LucideIcon, AlertTriangle, Check, X } from 'lucide-react';
import { PasswordStrengthMeter } from '../PasswordStrengthMeter';

export interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  labelExtra?: React.ReactNode;
  error?: string;
  icon?: LucideIcon | null;
  register?: any;
  containerClassName?: string;
  showIcon?: boolean;
  showStrengthMeter?: boolean;
  confirmTargetValue?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      label,
      labelExtra,
      error,
      icon: Icon = Lock,
      register,
      containerClassName = '',
      className = '',
      value,
      onChange,
      onKeyDown,
      onKeyUp,
      placeholder = '••••••••••••',
      disabled,
      required,
      autoComplete = 'current-password',
      id,
      name,
      showIcon = true,
      showStrengthMeter = false,
      confirmTargetValue,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isCapsLockOn, setIsCapsLockOn] = useState(false);

    const togglePasswordVisibility = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      setShowPassword((prev) => !prev);
    };

    const handleKeyActivity = (e: React.KeyboardEvent<HTMLInputElement>) => {
      const capsOn = e.getModifierState && e.getModifierState('CapsLock');
      setIsCapsLockOn(Boolean(capsOn));
    };

    const hasLeftIcon = showIcon && Boolean(Icon);
    const currentValueStr = String(value || '');

    // Check confirm password match state
    let matchElement: React.ReactNode = null;
    if (confirmTargetValue !== undefined && currentValueStr.length > 0) {
      const isMatch = currentValueStr === confirmTargetValue;
      matchElement = (
        <div
          className={`flex items-center space-x-1 text-[11px] font-mono font-bold mt-1.5 ${
            isMatch ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}
          aria-live="polite"
        >
          {isMatch ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>✔ Passwords Match</span>
            </>
          ) : (
            <>
              <X className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>❌ Passwords Do Not Match</span>
            </>
          )}
        </div>
      );
    }

    return (
      <div className={`space-y-1.5 ${containerClassName}`}>
        {(label || labelExtra) && (
          <div className="flex items-center justify-between">
            {label ? (
              <label htmlFor={id} className="block text-xs font-mono font-medium text-slate-700 dark:text-slate-300">
                {label}
              </label>
            ) : (
              <div />
            )}
            {labelExtra}
          </div>
        )}

        <div className="relative flex items-center">
          {hasLeftIcon && Icon && (
            <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none z-10" />
          )}
          <input
            ref={ref}
            id={id}
            name={name}
            type={showPassword ? 'text' : 'password'}
            value={value}
            onChange={onChange}
            onKeyDown={(e) => {
              handleKeyActivity(e);
              if (onKeyDown) onKeyDown(e);
            }}
            onKeyUp={(e) => {
              handleKeyActivity(e);
              if (onKeyUp) onKeyUp(e);
            }}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            autoComplete={autoComplete}
            aria-label={label || 'Password'}
            aria-invalid={Boolean(error)}
            className={`w-full h-10 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md ${
              hasLeftIcon ? 'pl-9' : 'pl-3.5'
            } pr-10 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 caret-slate-900 dark:caret-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-cyan-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed ${
              error ? 'border-rose-500 focus:ring-rose-500' : ''
            } ${className}`}
            {...(register || {})}
            {...props}
          />
          <button
            type="button"
            onClick={togglePasswordVisibility}
            disabled={disabled}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            title={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/40 rounded transition-colors disabled:opacity-50 cursor-pointer z-10"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Caps Lock Detection Warning */}
        {isCapsLockOn && (
          <div
            className="flex items-center space-x-1.5 text-[11px] font-mono text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-2.5 py-1 rounded-md mt-1"
            role="alert"
            aria-live="assertive"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>⚠ Caps Lock is ON</span>
          </div>
        )}

        {/* Match Element */}
        {matchElement}

        {/* Password Strength Meter */}
        {showStrengthMeter && <PasswordStrengthMeter password={currentValueStr} />}

        {/* Error Message */}
        {error && <p className="text-[11px] font-mono text-rose-600 dark:text-rose-400 mt-1" role="alert">{error}</p>}
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';

