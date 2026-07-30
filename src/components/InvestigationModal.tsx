import React, { useState } from 'react';
import { X, ShieldAlert, Zap, Globe, Link, Server, AlertCircle, ArrowRight } from 'lucide-react';

interface InvestigationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (params: {
    target?: string;
    targetType?: 'IP' | 'DOMAIN' | 'URL';
    mode: 'REAL' | 'DEMO';
    attackType?: string;
  }) => Promise<void>;
  isLoading: boolean;
}

export const InvestigationModal: React.FC<InvestigationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
}) => {
  const [mode, setMode] = useState<'REAL' | 'DEMO'>('REAL');
  const [targetType, setTargetType] = useState<'IP' | 'DOMAIN' | 'URL'>('IP');
  const [targetValue, setTargetValue] = useState('');
  const [attackType, setAttackType] = useState('RANSOMWARE');
  const [validationError, setValidationError] = useState('');

  if (!isOpen) return null;

  const validateInput = (): boolean => {
    if (mode === 'DEMO') {
      setValidationError('');
      return true;
    }

    const trimmed = targetValue.trim();
    if (!trimmed) {
      setValidationError('Please enter a target value.');
      return false;
    }

    if (targetType === 'IP') {
      const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
      if (!ipRegex.test(trimmed)) {
        setValidationError('Invalid IPv4 address format (e.g. 185.220.101.5).');
        return false;
      }
    } else if (targetType === 'DOMAIN') {
      const domainRegex = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
      if (!domainRegex.test(trimmed)) {
        setValidationError('Invalid domain name format (e.g. update-service-cdn.com).');
        return false;
      }
    } else if (targetType === 'URL') {
      const urlRegex = /^https?:\/\/.+/i;
      if (!urlRegex.test(trimmed)) {
        setValidationError('Invalid URL format. Must start with http:// or https://');
        return false;
      }
    }

    setValidationError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInput()) return;

    await onSubmit({
      mode,
      target: mode === 'REAL' ? targetValue.trim() : undefined,
      targetType: mode === 'REAL' ? targetType : undefined,
      attackType: mode === 'DEMO' ? attackType : undefined,
    });

    onClose();
    setTargetValue('');
    setValidationError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <ShieldAlert className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="font-semibold text-sm text-white">Target Reconnaissance & Investigation</h3>
              <p className="text-xs text-slate-400">Trigger AI Recon workflow or simulated demo attack</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="px-6 pt-4 border-b border-slate-200 bg-slate-50 flex space-x-4">
          <button
            type="button"
            onClick={() => {
              setMode('REAL');
              setValidationError('');
            }}
            className={`pb-2.5 text-xs font-semibold flex items-center space-x-2 border-b-2 transition-colors ${
              mode === 'REAL'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Real Target Recon (Default)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('DEMO');
              setValidationError('');
            }}
            className={`pb-2.5 text-xs font-semibold flex items-center space-x-2 border-b-2 transition-colors ${
              mode === 'DEMO'
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Demo Mode</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {mode === 'REAL' ? (
            <>
              {/* Target Type Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Target Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetType('IP');
                      setValidationError('');
                    }}
                    className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                      targetType === 'IP'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold ring-1 ring-blue-500'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Server className="w-3.5 h-3.5" />
                    <span>IP Address</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTargetType('DOMAIN');
                      setValidationError('');
                    }}
                    className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                      targetType === 'DOMAIN'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold ring-1 ring-blue-500'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Domain</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTargetType('URL');
                      setValidationError('');
                    }}
                    className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                      targetType === 'URL'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold ring-1 ring-blue-500'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Link className="w-3.5 h-3.5" />
                    <span>URL</span>
                  </button>
                </div>
              </div>

              {/* Target Value Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Target Value
                </label>
                <input
                  type="text"
                  value={targetValue}
                  onChange={(e) => {
                    setTargetValue(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  placeholder={
                    targetType === 'IP'
                      ? 'e.g. 185.220.101.5'
                      : targetType === 'DOMAIN'
                      ? 'e.g. update-service-cdn.com'
                      : 'e.g. https://docusign-auth-portal-verify.com/login'
                  }
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 focus:outline-none transition-all ${
                    validationError
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
                {validationError && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{validationError}</span>
                  </p>
                )}
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-600">
                <p className="font-semibold text-slate-700 mb-1">n8n AI Reconnaissance Workflow:</p>
                <p>
                  Target will be processed through VirusTotal, AlienVault OTX, Shodan, Censys, WHOIS, DNS, and URLScan feeds, generating an Incident & Threat Ticket automatically.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Demo Mode Attack Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Scenario Category
                </label>
                <select
                  value={attackType}
                  onChange={(e) => setAttackType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:border-amber-500"
                >
                  <option value="RANSOMWARE">BlackCat / Ransomware Incident</option>
                  <option value="EXFILTRATION">Database Data Exfiltration</option>
                  <option value="CREDENTIAL_STUFFING">Credential Access & MFA Bypass</option>
                  <option value="SUPPLY_CHAIN">Supply Chain Dependency Hijack</option>
                </select>
              </div>

              <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-xs text-amber-800">
                <p className="font-semibold text-amber-900 mb-0.5">Demo Mode Active:</p>
                <p>Injects a pre-configured multi-stage synthetic attack vector for testing SOC workflows.</p>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className={`px-5 py-2 rounded-lg text-xs font-semibold text-white flex items-center space-x-2 transition-all shadow-sm ${
                mode === 'REAL'
                  ? 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400'
                  : 'bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400'
              }`}
            >
              {isLoading ? (
                <span>Analyzing Target...</span>
              ) : (
                <>
                  <span>{mode === 'REAL' ? 'Run AI Investigation' : 'Simulate Demo Attack'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
