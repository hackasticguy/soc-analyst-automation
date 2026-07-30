import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ShieldAlert, Cpu, Database, FileText, Bug, ExternalLink } from 'lucide-react';

interface SearchResultItem {
  id: string;
  type: 'INCIDENT' | 'IOC_IP' | 'HASH' | 'DOMAIN' | 'MITRE' | 'CVE';
  title: string;
  subtitle: string;
  link: string;
  badge: string;
}

const MOCK_SEARCH_INDEX: SearchResultItem[] = [
  {
    id: '1',
    type: 'INCIDENT',
    title: 'INC-2026-8801 - Ransomware Execution Attempt',
    subtitle: 'SRV-FINANCE-01 • LockBit 3.0 • Critical Risk',
    link: '/incidents/INC-2026-8801',
    badge: 'CRITICAL INCIDENT',
  },
  {
    id: '2',
    type: 'INCIDENT',
    title: 'INC-2026-8802 - Phishing Token Harvest',
    subtitle: 'john.doe@company.com • Microsoft 365 OAuth • High Severity',
    link: '/incidents/INC-2026-8802',
    badge: 'HIGH INCIDENT',
  },
  {
    id: '3',
    type: 'IOC_IP',
    title: '185.220.101.5',
    subtitle: 'Tor Exit Node • AbuseIPDB 100% Malicious Score',
    link: '/threat-intel',
    badge: 'MALICIOUS IP',
  },
  {
    id: '4',
    type: 'HASH',
    title: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    subtitle: 'SHA-256 • Cobalt Strike Beacon Stager',
    link: '/threat-intel',
    badge: 'MALICIOUS HASH',
  },
  {
    id: '5',
    type: 'DOMAIN',
    title: 'login-microsoft-secure-auth.org',
    subtitle: 'C2 Endpoint • VirusTotal 58/72 Engines Flagged',
    link: '/threat-intel',
    badge: 'PHISHING DOMAIN',
  },
  {
    id: '6',
    type: 'MITRE',
    title: 'T1059.001 - Command & Scripting Interpreter: PowerShell',
    subtitle: 'Execution Tactic • Used in 14 recent alerts',
    link: '/analytics',
    badge: 'MITRE TECHNIQUE',
  },
  {
    id: '7',
    type: 'CVE',
    title: 'CVE-2024-3094 - XZ Utils Backdoor Vulnerability',
    subtitle: 'CVSS 10.0 Critical • CISA KEV Exploited',
    link: '/threat-intel',
    badge: 'CVE VULNERABILITY',
  },
];

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !isOpen) {
        e.preventDefault();
        // opened by parent or shortcut
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = query.trim()
    ? MOCK_SEARCH_INDEX.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
          item.badge.toLowerCase().includes(query.toLowerCase())
      )
    : MOCK_SEARCH_INDEX.slice(0, 5);

  const handleSelect = (link: string) => {
    onClose();
    navigate(link);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'INCIDENT':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'IOC_IP':
      case 'DOMAIN':
      case 'HASH':
        return <Database className="w-4 h-4 text-blue-600" />;
      case 'MITRE':
        return <Cpu className="w-4 h-4 text-purple-400" />;
      case 'CVE':
        return <Bug className="w-4 h-4 text-amber-600" />;
      default:
        return <FileText className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-50 backdrop-blur-md animate-fade-in">
      <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-3xl p-5 shadow-2xl space-y-4 font-mono text-xs">
        {/* Search Input Bar */}
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-blue-600 absolute left-4 pointer-events-none" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Incidents, IOCs, IPs, Hashes, Domains, MITRE T1059, CVEs..."
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-10 py-3 text-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-300/80 focus:ring-1 focus:ring-cyan-500/80 transition-all font-mono"
          />
          <button
            onClick={onClose}
            className="absolute right-3 p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center space-x-2 text-[10px] text-slate-600 border-b border-slate-200 pb-2">
          <span className="text-slate-500">Quick Filters:</span>
          <button onClick={() => setQuery('INC')} className="hover:text-blue-600">
            Incidents
          </button>
          <span>•</span>
          <button onClick={() => setQuery('185.')} className="hover:text-blue-600">
            IPs
          </button>
          <span>•</span>
          <button onClick={() => setQuery('T1059')} className="hover:text-blue-600">
            MITRE
          </button>
          <span>•</span>
          <button onClick={() => setQuery('CVE')} className="hover:text-blue-600">
            CVEs
          </button>
        </div>

        {/* Results Stream */}
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {results.length === 0 ? (
            <div className="text-center py-8 text-slate-500 font-sans">
              No matching security intelligence records found for "{query}".
            </div>
          ) : (
            results.map((res) => (
              <div
                key={res.id}
                onClick={() => handleSelect(res.link)}
                className="p-3 bg-slate-50/70 border border-slate-200 hover:border-blue-300/60 rounded-2xl cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3 truncate pr-2">
                  <div className="p-2 bg-white border border-slate-200 rounded-xl shrink-0">
                    {getIcon(res.type)}
                  </div>
                  <div className="truncate">
                    <p className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                      {res.title}
                    </p>
                    <p className="text-[11px] text-slate-600 font-sans truncate">{res.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-cyan-800 px-2 py-0.5 rounded uppercase">
                    {res.badge}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-600" />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200">
          <span>Press ESC to exit</span>
          <span>SentinelSOC Unified Query Engine</span>
        </div>
      </div>
    </div>
  );
};
