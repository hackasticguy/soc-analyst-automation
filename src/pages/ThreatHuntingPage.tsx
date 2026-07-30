import React, { useState } from 'react';
import { 
  Search, Terminal, Shield, FileCode2, Clock, Star, Database, Bot, 
  Send, Maximize2, Download, ExternalLink, ChevronDown, Activity, User, Server, Share2, CornerDownRight, Play, Bookmark, RefreshCw
} from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { aiService } from '../services/aiService';

export const ThreatHuntingPage: React.FC = () => {
  const { addToast } = useNotification();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'RESULTS' | 'MITRE' | 'QUERIES'>('RESULTS');
  const [isSearching, setIsSearching] = useState(false);
  const [copilotInput, setCopilotInput] = useState('');
  const [copilotMessages, setCopilotMessages] = useState<
    { role: 'user' | 'assistant'; text: string; action?: string }[]
  >([
    {
      role: 'assistant',
      text: 'I am your SOC Threat Hunting Copilot. What IOCs, threat actors, or TTPs are we hunting for today?',
    },
  ]);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [mobileTab, setMobileTab] = useState<'HUNTS' | 'SEARCH' | 'COPILOT'>('SEARCH');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      addToast('SUCCESS', 'Query Executed', 'Retrieved 243 matching events from data lake.');
      setActiveTab('RESULTS');
    }, 1500);
  };

  const handleCopilotSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotInput.trim()) return;
    const msg = copilotInput;
    setCopilotInput('');
    setCopilotMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setCopilotLoading(true);

    aiService.queryCopilot(msg, null)
      .then((res) => {
        setCopilotMessages((prev) => [
          ...prev,
          { role: 'assistant', text: res },
        ]);
      })
      .catch((err) => {
        addToast('ERROR', 'Copilot Failed', 'Could not reach AI engine.');
        setCopilotMessages((prev) => [
          ...prev,
          { role: 'assistant', text: 'Error: Failed to reach AI service.' },
        ]);
      })
      .finally(() => setCopilotLoading(false));
  };

  const recentHunts = [
    "IP: 185.153.196.22",
    "hash: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "MITRE: T1059.001 (PowerShell)",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-5.5rem)] -m-6 md:-m-8 lg:-m-10 bg-white">
      {/* Top Header */}
      <div className="flex-none h-14 border-b border-slate-200 bg-slate-50 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3">
          <Terminal className="w-5 h-5 text-slate-500" />
          <h2 className="text-sm font-medium text-slate-900">Threat Hunting</h2>
        </div>
        <div className="flex items-center space-x-2">
          <button className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-md transition-colors border border-slate-200 flex items-center space-x-2 shadow-sm">
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANEL: History & Saved */}
        <div className="w-64 flex-none border-r border-slate-200 bg-white overflow-y-auto hidden lg:block">
          <div className="p-4 space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Saved Hunts</h3>
              <ul className="space-y-1 text-sm text-slate-600">
                <li className="flex items-center space-x-2 p-1.5 hover:bg-slate-50 rounded cursor-pointer group">
                  <Bookmark className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-500" />
                  <span className="truncate">Log4j Exploitation</span>
                </li>
                <li className="flex items-center space-x-2 p-1.5 hover:bg-slate-50 rounded cursor-pointer group">
                  <Bookmark className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-500" />
                  <span className="truncate">Suspicious PowerShell</span>
                </li>
                <li className="flex items-center space-x-2 p-1.5 hover:bg-slate-50 rounded cursor-pointer group">
                  <Bookmark className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-500" />
                  <span className="truncate">Cobalt Strike Beacons</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Recent Hunts</h3>
              <ul className="space-y-1 text-sm text-slate-600">
                {recentHunts.map((hunt, idx) => (
                  <li key={idx} className="flex items-center space-x-2 p-1.5 hover:bg-slate-50 rounded cursor-pointer group">
                    <Clock className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-600" />
                    <span className="truncate">{hunt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">IOC Pivoting</h3>
              <div className="grid grid-cols-1 gap-2">
                <button className="flex items-center justify-between px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs rounded-md border border-slate-200 transition-colors text-left shadow-sm">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-3.5 h-3.5 text-slate-600" />
                    <span>Find Related Incidents</span>
                  </div>
                </button>
                <button className="flex items-center justify-between px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs rounded-md border border-slate-200 transition-colors text-left shadow-sm">
                  <div className="flex items-center space-x-2">
                    <Server className="w-3.5 h-3.5 text-slate-600" />
                    <span>Find Related Hosts</span>
                  </div>
                </button>
                <button className="flex items-center justify-between px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs rounded-md border border-slate-200 transition-colors text-left shadow-sm">
                  <div className="flex items-center space-x-2">
                    <User className="w-3.5 h-3.5 text-slate-600" />
                    <span>Find Related Users</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER PANEL: Main Content */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
          {/* Search Area */}
          <div className="p-6 border-b border-slate-200 bg-white">
            <form onSubmit={handleSearch} className="max-w-4xl">
              <div className="relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-slate-600" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by IP, Domain, Hash, CVE, MITRE Technique..."
                  className="w-full bg-white border border-slate-200 rounded-lg pl-12 pr-24 py-3 text-sm text-slate-900 focus:outline-none focus:border-slate-300 shadow-sm"
                />
                <button
                  type="submit"
                  disabled={isSearching || !searchQuery.trim()}
                  className="absolute right-2 px-4 py-1.5 bg-white hover:bg-slate-100 text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50 flex items-center space-x-2 shadow-sm"
                >
                  {isSearching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  <span>Hunt</span>
                </button>
              </div>
            </form>
          </div>

          {/* Tabs */}
          <div className="flex-none border-b border-slate-200 px-6 flex items-end space-x-6 bg-white">
            {[
              { id: 'RESULTS', label: 'Telemetry Results', icon: Database },
              { id: 'QUERIES', label: 'AI Query Generator', icon: FileCode2 },
              { id: 'MITRE', label: 'MITRE Navigator', icon: Activity },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-3 px-1 border-b-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'RESULTS' && (
              <div className="max-w-5xl space-y-4">
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                        <th className="px-6 py-4 font-medium">Timestamp</th>
                        <th className="px-6 py-4 font-medium">Source</th>
                        <th className="px-6 py-4 font-medium">Event Type</th>
                        <th className="px-6 py-4 font-medium">Host</th>
                        <th className="px-6 py-4 font-medium text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-100">
                      {[1, 2, 3, 4, 5].map((item) => (
                        <tr key={item} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                            {new Date().toISOString()}
                          </td>
                          <td className="px-6 py-4 text-slate-900 font-medium">Windows Event</td>
                          <td className="px-6 py-4 text-slate-600">Process Creation (4688)</td>
                          <td className="px-6 py-4 text-slate-600">DESKTOP-X912</td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-slate-600 hover:text-slate-600">
                              <Maximize2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'QUERIES' && (
              <div className="max-w-4xl space-y-6">
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-slate-900">AI Query Generation</h3>
                    <div className="flex items-center space-x-2">
                      <button className="px-3 py-1.5 bg-white text-slate-700 text-xs font-medium rounded-md border border-slate-200 hover:bg-slate-50 flex items-center space-x-1.5 shadow-sm">
                        <Download className="w-3.5 h-3.5" />
                        <span>Export All (.json)</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 mb-6">
                    Ask Copilot to generate SIEM queries for Sigma, YARA, Splunk SPL, KQL, or Elastic Query DSL.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                      <div className="bg-white px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span className="text-xs font-medium text-slate-700 uppercase">Splunk SPL</span>
                        <button className="text-xs text-slate-500 hover:text-slate-700 flex items-center space-x-1">
                          <FileCode2 className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <pre className="p-4 text-sm font-mono text-slate-800 whitespace-pre-wrap">
                        index=* sourcetype="wineventlog:security" EventCode=4688 CommandLine="*powershell* -enc *"
                      </pre>
                    </div>
                    
                    <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                      <div className="bg-white px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span className="text-xs font-medium text-slate-700 uppercase">Microsoft Sentinel KQL</span>
                        <button className="text-xs text-slate-500 hover:text-slate-700 flex items-center space-x-1">
                          <FileCode2 className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <pre className="p-4 text-sm font-mono text-slate-800 whitespace-pre-wrap">
                        SecurityEvent{'\n'}| where EventID == 4688{'\n'}| where CommandLine contains "powershell" and CommandLine contains "-enc"
                      </pre>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                      <div className="bg-white px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span className="text-xs font-medium text-slate-700 uppercase">Elastic Query DSL</span>
                        <button className="text-xs text-slate-500 hover:text-slate-700 flex items-center space-x-1">
                          <FileCode2 className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <pre className="p-4 text-sm font-mono text-slate-800 whitespace-pre-wrap">
                        {`{
  "query": {
    "bool": {
      "must": [
        { "match": { "event.code": "4688" } },
        { "wildcard": { "process.command_line": "*powershell* -enc *" } }
      ]
    }
  }
}`}
                      </pre>
                    </div>
                    
                    <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                      <div className="bg-white px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span className="text-xs font-medium text-slate-700 uppercase">Sigma Rule</span>
                        <button className="text-xs text-slate-500 hover:text-slate-700 flex items-center space-x-1">
                          <FileCode2 className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <pre className="p-4 text-sm font-mono text-slate-800 whitespace-pre-wrap">
                        {`title: Suspicious PowerShell Encoded Command
logsource:
    product: windows
    service: security
detection:
    selection:
        EventID: 4688
        CommandLine|contains|all: 
            - 'powershell'
            - '-enc'
    condition: selection`}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'MITRE' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-slate-900">MITRE ATT&CK Navigator</h3>
                  <div className="flex items-center space-x-2">
                    <button className="px-3 py-1.5 bg-white text-slate-700 text-xs font-medium rounded-md border border-slate-200 hover:bg-slate-50 shadow-sm">Enterprise v14</button>
                    <button className="px-3 py-1.5 bg-white text-slate-700 text-xs font-medium rounded-md border border-slate-200 hover:bg-slate-50 shadow-sm">Export Layer</button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[
                    { tactic: 'Initial Access', techniques: ['T1190 Exploit Public-Facing Application', 'T1566 Phishing'] },
                    { tactic: 'Execution', techniques: ['T1059 Command and Scripting Interpreter', 'T1047 WMI'] },
                    { tactic: 'Persistence', techniques: ['T1543 Create or Modify System Process', 'T1053 Scheduled Task/Job'] },
                    { tactic: 'Privilege Escalation', techniques: ['T1134 Access Token Manipulation', 'T1548 Abuse Elevation Control Mechanism'] },
                  ].map((col, idx) => (
                    <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">{col.tactic}</h4>
                      <div className="space-y-2">
                        {col.techniques.map((tech, i) => (
                          <div key={i} className="p-2 bg-white border border-slate-200 rounded-md text-xs text-slate-700 hover:border-slate-300 cursor-pointer transition-colors shadow-sm">
                            {tech}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: AI Copilot */}
        <div className={`w-full md:w-80 lg:w-96 flex-none border-l border-slate-200 bg-white flex flex-col ${mobileTab === 'COPILOT' ? 'flex' : 'hidden md:flex'}`}>
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5 text-slate-500" />
              <h3 className="text-sm font-medium text-slate-900">Copilot</h3>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {copilotMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-blue-600 border border-blue-700 text-white rounded-br-none'
                      : 'bg-slate-50 border border-slate-200 text-slate-900 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.action && (
                    <div className="mt-3 p-2 bg-white rounded-md border border-slate-200 font-mono text-xs text-slate-700 whitespace-pre-wrap">
                      {msg.action}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 px-1">
                  {msg.role === 'user' ? 'You' : 'Copilot'}
                </span>
              </div>
            ))}
            {copilotLoading && (
              <div className="flex items-start">
                <div className="bg-slate-50 border border-slate-200 text-slate-500 rounded-2xl rounded-bl-none px-4 py-2.5 text-sm flex items-center space-x-2 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100" />
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200" />
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-200">
            <form onSubmit={handleCopilotSend} className="relative">
              <input
                type="text"
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                placeholder="Ask to build a query, summarize..."
                className="w-full bg-slate-50 border border-slate-200 rounded-md pl-4 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-300 transition-colors shadow-sm"
              />
              <button
                type="submit"
                disabled={copilotLoading || !copilotInput.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-slate-600 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
