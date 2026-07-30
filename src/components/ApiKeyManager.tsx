import React, { useEffect, useState } from 'react';
import { 
  apiKeyService, 
  KeyMetadata, 
  KeyStatus, 
  TestConnectionResult 
} from '../services/apiKeyService';
import { useNotification } from '../contexts/NotificationContext';
import { 
  Key, 
  ShieldCheck, 
  ShieldAlert, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  Trash2, 
  Edit3, 
  Save, 
  RotateCw, 
  Clock, 
  Database, 
  Bot, 
  Globe, 
  Bell, 
  Workflow, 
  Loader2, 
  X,
  Zap,
  CheckCircle2,
  Lock
} from 'lucide-react';

export const ApiKeyManager: React.FC = () => {
  const { addToast } = useNotification();
  const [keys, setKeys] = useState<KeyMetadata[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  // Edit states per key ID
  const [editingKeyId, setEditingKeyId] = useState<string | null>(null);
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [showPlain, setShowPlain] = useState<Record<string, boolean>>({});
  const [savingKeyId, setSavingKeyId] = useState<string | null>(null);
  const [testingKeyId, setTestingKeyId] = useState<string | null>(null);
  const [deletingKeyId, setDeletingKeyId] = useState<string | null>(null);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  const fetchKeys = async () => {
    try {
      setLoading(true);
      const data = await apiKeyService.getKeys();
      setKeys(data);
    } catch (err: any) {
      addToast('ERROR', 'Fetch Failed', 'Unable to load API key configuration from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleStartEdit = (keyItem: KeyMetadata) => {
    setEditingKeyId(keyItem.id);
    setInputValues(prev => ({ ...prev, [keyItem.id]: '' }));
    setShowPlain(prev => ({ ...prev, [keyItem.id]: true }));
  };

  const handleCancelEdit = (keyId: string) => {
    setEditingKeyId(null);
    setInputValues(prev => ({ ...prev, [keyId]: '' }));
    setShowPlain(prev => ({ ...prev, [keyId]: false }));
  };

  const handleSaveKey = async (keyItem: KeyMetadata) => {
    const val = inputValues[keyItem.id]?.trim();
    if (!val) {
      addToast('ERROR', 'Validation Error', 'API Key / Webhook URL cannot be empty.');
      return;
    }

    try {
      setSavingKeyId(keyItem.id);
      const updated = await apiKeyService.saveKey(keyItem.id, val);
      
      setKeys(prev => prev.map(k => k.id === keyItem.id ? updated : k));
      setEditingKeyId(null);
      setInputValues(prev => ({ ...prev, [keyItem.id]: '' }));
      setShowPlain(prev => ({ ...prev, [keyItem.id]: false }));

      if (updated.status === 'CONNECTED') {
        addToast('SUCCESS', 'Key Saved & Verified', `${keyItem.keyName} updated and connected successfully.`);
      } else {
        addToast('WARNING', 'Key Saved with Warnings', `${keyItem.keyName} saved, but connection test failed: ${updated.statusMessage || 'Check value'}`);
      }
    } catch (err: any) {
      addToast('ERROR', 'Save Failed', err.response?.data?.error || err.message || 'Failed to save key.');
    } finally {
      setSavingKeyId(null);
    }
  };

  const handleDeleteKey = async (keyItem: KeyMetadata) => {
    if (!window.confirm(`Are you sure you want to delete and remove the ${keyItem.keyName}?`)) {
      return;
    }

    try {
      setDeletingKeyId(keyItem.id);
      await apiKeyService.deleteKey(keyItem.id);
      
      setKeys(prev => prev.map(k => k.id === keyItem.id ? {
        ...k,
        status: 'MISSING',
        isConfigured: false,
        maskedValue: '',
        lastUpdated: null,
        lastTestedAt: null,
        statusMessage: 'No key configured'
      } : k));

      addToast('SUCCESS', 'Key Removed', `${keyItem.keyName} deleted from vault.`);
    } catch (err: any) {
      addToast('ERROR', 'Delete Failed', err.message || 'Failed to delete key.');
    } finally {
      setDeletingKeyId(null);
    }
  };

  const handleTestConnection = async (keyItem: KeyMetadata) => {
    const overrideValue = editingKeyId === keyItem.id ? inputValues[keyItem.id] : undefined;
    
    if (editingKeyId === keyItem.id && (!overrideValue || !overrideValue.trim())) {
      addToast('ERROR', 'Validation Error', 'Please enter a key value to test.');
      return;
    }

    try {
      setTestingKeyId(keyItem.id);
      const result: TestConnectionResult = await apiKeyService.testConnection(keyItem.id, overrideValue);

      setKeys(prev => prev.map(k => {
        if (k.id === keyItem.id) {
          return {
            ...k,
            status: result.status,
            statusMessage: result.message,
            lastTestedAt: new Date().toISOString(),
            responseTimeMs: result.responseTimeMs
          };
        }
        return k;
      }));

      if (result.status === 'CONNECTED') {
        addToast('SUCCESS', 'Connection Successful', `${keyItem.keyName}: ${result.message} (${result.responseTimeMs}ms)`);
      } else {
        addToast('ERROR', 'Connection Failed', `${keyItem.keyName}: ${result.message}`);
      }
    } catch (err: any) {
      addToast('ERROR', 'Test Failed', err.message || 'Connection test encountered an error.');
    } finally {
      setTestingKeyId(null);
    }
  };

  const handleCopyKey = (keyItem: KeyMetadata) => {
    const textToCopy = keyItem.maskedValue || 'Not Configured';
    navigator.clipboard.writeText(textToCopy);
    setCopiedKeyId(keyItem.id);
    addToast('INFO', 'Copied to Clipboard', `Masked ${keyItem.keyName} copied to clipboard.`);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const categories = [
    'ALL',
    'Threat Intelligence',
    'AI & LLM Engine',
    'Infrastructure & IoT',
    'Web & Sandbox',
    'Alerting & Notifications',
    'SOAR & Automation',
  ];

  const filteredKeys = activeCategory === 'ALL' 
    ? keys 
    : keys.filter(k => k.category === activeCategory);

  const connectedCount = keys.filter(k => k.status === 'CONNECTED').length;
  const invalidCount = keys.filter(k => k.status === 'INVALID').length;
  const missingCount = keys.filter(k => k.status === 'MISSING').length;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Threat Intelligence': return <Database className="w-3.5 h-3.5 text-blue-500" />;
      case 'AI & LLM Engine': return <Bot className="w-3.5 h-3.5 text-purple-500" />;
      case 'Infrastructure & IoT': return <Globe className="w-3.5 h-3.5 text-indigo-500" />;
      case 'Web & Sandbox': return <Zap className="w-3.5 h-3.5 text-amber-500" />;
      case 'Alerting & Notifications': return <Bell className="w-3.5 h-3.5 text-rose-500" />;
      case 'SOAR & Automation': return <Workflow className="w-3.5 h-3.5 text-emerald-500" />;
      default: return <Key className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const renderStatusBadge = (status: KeyStatus) => {
    switch (status) {
      case 'CONNECTED':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Connected</span>
          </span>
        );
      case 'INVALID':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Invalid</span>
          </span>
        );
      case 'MISSING':
      default:
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
            <span>Missing</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="p-6 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Key className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Integration API Keys & Webhooks Vault
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <Lock className="w-3 h-3 mr-1 text-blue-500" />
                AES-256 Encrypted
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage threat intel providers, AI LLM engines, and webhook integrations. Keys are encrypted at rest on the server and never returned in plain text.
            </p>
          </div>

          <button
            onClick={fetchKeys}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-md transition-colors shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            <span>Refresh Vault</span>
          </button>
        </div>

        {/* Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Total Integrations</span>
            <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">{keys.length}</p>
          </div>
          <div className="p-2.5 rounded bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">Connected</span>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{connectedCount}</p>
          </div>
          <div className="p-2.5 rounded bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40">
            <span className="text-rose-700 dark:text-rose-400 font-medium">Invalid</span>
            <p className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">{invalidCount}</p>
          </div>
          <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Missing</span>
            <p className="text-lg font-bold text-slate-600 dark:text-slate-400 mt-0.5">{missingCount}</p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center space-x-1 overflow-x-auto pb-1 scrollbar-thin">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeCategory === cat
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* API Key List */}
      {loading && keys.length === 0 ? (
        <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-sm font-medium">Decrypting vault metadata...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredKeys.map(keyItem => {
            const isEditing = editingKeyId === keyItem.id;
            const isSaving = savingKeyId === keyItem.id;
            const isTesting = testingKeyId === keyItem.id;
            const isDeleting = deletingKeyId === keyItem.id;
            const isPlainVisible = showPlain[keyItem.id] || false;

            return (
              <div 
                key={keyItem.id} 
                className={`p-5 rounded-lg bg-white dark:bg-slate-900 border transition-all shadow-sm flex flex-col justify-between ${
                  keyItem.status === 'CONNECTED'
                    ? 'border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
                    : keyItem.status === 'INVALID'
                    ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        {getCategoryIcon(keyItem.category)}
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {keyItem.keyName}
                        </h4>
                      </div>
                      <span className="inline-block text-[10px] font-mono text-slate-400 dark:text-slate-500">
                        ID: {keyItem.id}
                      </span>
                    </div>
                    {renderStatusBadge(keyItem.status)}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 min-h-[32px]">
                    {keyItem.description}
                  </p>

                  {/* Input / Display Field */}
                  <div className="space-y-1.5">
                    <div className="relative flex items-center">
                      <input
                        type={isPlainVisible ? 'text' : 'password'}
                        value={isEditing ? (inputValues[keyItem.id] ?? '') : (keyItem.maskedValue || '')}
                        onChange={(e) => setInputValues(prev => ({ ...prev, [keyItem.id]: e.target.value }))}
                        readOnly={!isEditing}
                        placeholder={isEditing ? (keyItem.id.includes('webhook') ? 'https://...' : 'Paste API Key here...') : 'Not configured'}
                        className={`w-full h-9 bg-slate-50 dark:bg-slate-950 border rounded-md px-3 pr-20 text-xs font-mono text-slate-900 dark:text-slate-100 shadow-sm focus:outline-none transition-colors ${
                          isEditing
                            ? 'border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-white dark:bg-slate-900'
                            : 'border-slate-200 dark:border-slate-800 cursor-default'
                        }`}
                      />

                      <div className="absolute right-2 flex items-center space-x-1">
                        <button
                          type="button"
                          onClick={() => setShowPlain(prev => ({ ...prev, [keyItem.id]: !prev[keyItem.id] }))}
                          title={isPlainVisible ? 'Mask Key' : 'Unmask Key'}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded cursor-pointer transition-colors"
                        >
                          {isPlainVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyKey(keyItem)}
                          disabled={!keyItem.isConfigured}
                          title="Copy Masked Key"
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 disabled:opacity-30 rounded cursor-pointer transition-colors"
                        >
                          {copiedKeyId === keyItem.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Controls & Timestamps */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSaveKey(keyItem)}
                            disabled={isSaving}
                            className="flex items-center space-x-1 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                          >
                            {isSaving ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Save className="w-3.5 h-3.5" />
                            )}
                            <span>Save</span>
                          </button>

                          <button
                            onClick={() => handleCancelEdit(keyItem.id)}
                            disabled={isSaving}
                            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleStartEdit(keyItem)}
                            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{keyItem.isConfigured ? 'Edit' : 'Add Key'}</span>
                          </button>

                          {keyItem.isConfigured && (
                            <button
                              onClick={() => handleDeleteKey(keyItem)}
                              disabled={isDeleting}
                              title="Delete Key"
                              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            >
                              {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    {/* Test Connection Button */}
                    <button
                      onClick={() => handleTestConnection(keyItem)}
                      disabled={isTesting || (!keyItem.isConfigured && !isEditing)}
                      className="flex items-center space-x-1 px-2.5 py-1.5 rounded-md bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      {isTesting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                      ) : (
                        <RotateCw className="w-3.5 h-3.5 text-blue-600" />
                      )}
                      <span>Test Connection</span>
                    </button>
                  </div>

                  {/* Timestamps & Message */}
                  <div className="flex flex-col space-y-1 text-[11px] font-mono text-slate-400 dark:text-slate-500 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        Updated: {keyItem.lastUpdated ? new Date(keyItem.lastUpdated).toLocaleString() : 'Never'}
                      </span>
                      {keyItem.responseTimeMs !== undefined && (
                        <span className="text-slate-500 dark:text-slate-400 font-semibold">
                          {keyItem.responseTimeMs}ms
                        </span>
                      )}
                    </div>

                    {keyItem.statusMessage && (
                      <p className={`truncate text-[10px] ${
                        keyItem.status === 'CONNECTED' ? 'text-emerald-600 dark:text-emerald-400' : keyItem.status === 'INVALID' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
                      }`}>
                        {keyItem.statusMessage}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
