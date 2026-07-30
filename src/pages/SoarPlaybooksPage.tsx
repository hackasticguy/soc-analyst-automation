import React, { useEffect, useState } from 'react';
import { soarService } from '../services/soarService';
import { SoarPlaybook, SoarExecutionLog, SoarAction } from '../types/soc';
import { useNotification } from '../contexts/NotificationContext';
import { Zap, Play, Settings, Clock, CheckCircle2, XCircle, AlertCircle, Search, Shield, Server, Activity, ChevronRight, Check, Bot, Globe, FileText } from 'lucide-react';

export const SoarPlaybooksPage: React.FC = () => {
  const { addToast } = useNotification();
  const [playbooks, setPlaybooks] = useState<SoarPlaybook[]>([]);
  const [history, setHistory] = useState<SoarExecutionLog[]>([]);
  const [activeTab, setActiveTab] = useState<'PLAYBOOKS' | 'HISTORY'>('PLAYBOOKS');
  const [selectedPlaybook, setSelectedPlaybook] = useState<SoarPlaybook | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [pbs, hist] = await Promise.all([
      soarService.getPlaybooks(),
      soarService.getExecutionHistory()
    ]);
    setPlaybooks(pbs);
    setHistory(hist);
  };

  const handleToggleStatus = async (pb: SoarPlaybook) => {
    const newStatus = pb.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try {
      await soarService.togglePlaybookStatus(pb.id, newStatus);
      setPlaybooks(playbooks.map(p => p.id === pb.id ? { ...p, status: newStatus } : p));
      addToast('SUCCESS', 'Playbook Updated', `${pb.name} is now ${newStatus.toLowerCase()}.`);
    } catch (e: any) {
      addToast('ERROR', 'Update Failed', e.message);
    }
  };

  const handleManualRun = async (pb: SoarPlaybook) => {
    try {
      addToast('INFO', 'Playbook Started', `Manual execution of ${pb.name} initiated.`);
      const exec = await soarService.executePlaybook(pb.id);
      setHistory([exec, ...history]);
      
      const pbs = await soarService.getPlaybooks();
      setPlaybooks(pbs);

      addToast('SUCCESS', 'Playbook Finished', `Execution ${exec.id} completed successfully.`);
    } catch (e: any) {
      addToast('ERROR', 'Execution Failed', e.message);
    }
  };

  const filteredPlaybooks = playbooks.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-[calc(100vh-5.5rem)] -m-6 md:-m-8 lg:-m-10 bg-white">
      {/* Top Header */}
      <div className="flex-none h-14 border-b border-slate-200 bg-slate-50 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3">
          <Zap className="w-5 h-5 text-blue-600" />
          <h2 className="text-sm font-medium text-slate-900">SOAR Automation</h2>
        </div>
        <div className="flex space-x-1 border border-slate-200 rounded-md bg-white p-1 shadow-sm">
          <button 
            onClick={() => setActiveTab('PLAYBOOKS')}
            className={`px-3 py-1 text-xs font-medium rounded ${activeTab === 'PLAYBOOKS' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Playbooks
          </button>
          <button 
            onClick={() => setActiveTab('HISTORY')}
            className={`px-3 py-1 text-xs font-medium rounded ${activeTab === 'HISTORY' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Audit Log
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'PLAYBOOKS' ? (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Playbook Library</h3>
                  <p className="text-sm text-slate-500 mt-1">Design and manage automated response workflows.</p>
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search playbooks..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:border-blue-500 w-64 shadow-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPlaybooks.map(pb => (
                  <div key={pb.id} onClick={() => setSelectedPlaybook(pb)} className={`bg-white border rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-md ${selectedPlaybook?.id === pb.id ? 'border-blue-500 shadow-sm' : 'border-slate-200'}`}>
                    <div className="p-5 border-b border-slate-100 space-y-3">
                      <div className="flex items-start justify-between">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${pb.status === 'ACTIVE' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                          {pb.status}
                        </span>
                        <div className="flex items-center text-slate-400">
                          <Activity className="w-4 h-4 mr-1" />
                          <span className="text-xs font-mono">{pb.successRate}%</span>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{pb.name}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{pb.description}</p>
                      </div>
                    </div>
                    <div className="bg-slate-50 px-5 py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-3 text-slate-500 font-mono">
                        <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" /> {pb.executionCount} runs</span>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleManualRun(pb); }}
                        className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Run</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-6xl mx-auto space-y-4">
              <h3 className="text-base font-semibold text-slate-900 mb-6">Execution History</h3>
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider font-semibold">
                      <th className="px-6 py-4">Run ID</th>
                      <th className="px-6 py-4">Playbook</th>
                      <th className="px-6 py-4">Incident</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Time</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-slate-100">
                    {history.map(run => (
                      <tr key={run.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-slate-900 font-mono text-xs">{run.id}</td>
                        <td className="px-6 py-4 text-slate-900 font-medium">{run.playbookName}</td>
                        <td className="px-6 py-4 text-blue-600 font-mono text-xs cursor-pointer hover:underline">{run.incidentId || 'Manual'}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${run.status === 'SUCCESS' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                            {run.status === 'SUCCESS' ? <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> : <XCircle className="w-3.5 h-3.5 mr-1" />}
                            {run.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-mono text-xs text-right">
                          {new Date(run.startedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        
        {/* Right Panel: Playbook Details (Designer View) */}
        {activeTab === 'PLAYBOOKS' && selectedPlaybook && (
          <>
            {/* Desktop Panel */}
            <div className="hidden lg:flex w-96 flex-none border-l border-slate-200 bg-slate-50 flex-col overflow-y-auto">
              <div className="p-6 border-b border-slate-200 bg-white">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-slate-900">{selectedPlaybook.name}</h3>
                  <button 
                    onClick={() => handleToggleStatus(selectedPlaybook)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border ${selectedPlaybook.status === 'ACTIVE' ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700'}`}
                  >
                    {selectedPlaybook.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                  </button>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">{selectedPlaybook.description}</p>
                
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Trigger:</span>
                    <span className="text-slate-900 font-medium text-right">{selectedPlaybook.trigger}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Last Run:</span>
                    <span className="text-slate-900 text-right">{selectedPlaybook.lastRunAt ? new Date(selectedPlaybook.lastRunAt).toLocaleString() : 'Never'}</span>
                  </div>
                </div>
              </div>
              <div className="p-6 flex-1 space-y-6">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Automation Flow</h4>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                  {selectedPlaybook.actions.map((action, idx) => (
                    <div key={action.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-50 bg-white text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                        {action.type === 'ENRICHMENT' && <Globe className="w-4 h-4 text-blue-500" />}
                        {action.type === 'AI_ANALYSIS' && <Bot className="w-4 h-4 text-purple-500" />}
                        {action.type === 'REMEDIATION' && <Shield className="w-4 h-4 text-red-500" />}
                        {action.type === 'NOTIFICATION' && <Zap className="w-4 h-4 text-amber-500" />}
                        {action.type === 'APPROVAL' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                        {action.type === 'INVESTIGATION' && <Search className="w-4 h-4 text-cyan-500" />}
                        {action.type === 'TICKETING' && <FileText className="w-4 h-4 text-indigo-500" />}
                        {(!['ENRICHMENT','AI_ANALYSIS','REMEDIATION','NOTIFICATION','APPROVAL','INVESTIGATION','TICKETING'].includes(action.type)) && <Settings className="w-4 h-4" />}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{action.type}</span>
                        </div>
                        <h5 className="font-semibold text-sm text-slate-900">{action.name}</h5>
                        <p className="text-xs font-mono text-slate-500 mt-2 truncate">via {action.provider}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile/Tablet Drawer */}
            <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
              <div className="absolute inset-0 bg-slate-900/50" onClick={() => setSelectedPlaybook(null)} />
              <div className="relative w-full sm:w-96 bg-slate-50 h-full flex flex-col animate-in slide-in-from-right duration-300">
                <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900 truncate pr-2">{selectedPlaybook.name}</h3>
                  <button onClick={() => setSelectedPlaybook(null)} className="p-1 text-slate-400 hover:text-slate-600 shrink-0">
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 border-b border-slate-200 bg-white">
                  <div className="flex items-start justify-between mb-4">
                    <p className="text-sm text-slate-500 leading-relaxed pr-2">{selectedPlaybook.description}</p>
                    <button 
                      onClick={() => handleToggleStatus(selectedPlaybook)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border shrink-0 ${selectedPlaybook.status === 'ACTIVE' ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700'}`}
                    >
                      {selectedPlaybook.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                  
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 space-y-2 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Trigger:</span>
                      <span className="text-slate-900 font-medium text-right">{selectedPlaybook.trigger}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Last Run:</span>
                      <span className="text-slate-900 text-right">{selectedPlaybook.lastRunAt ? new Date(selectedPlaybook.lastRunAt).toLocaleString() : 'Never'}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 flex-1 space-y-6 overflow-y-auto">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Automation Flow</h4>
                  <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                    {selectedPlaybook.actions.map((action, idx) => (
                      <div key={action.id} className="relative flex items-center justify-between group is-active">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-50 bg-white text-slate-500 shadow shrink-0 z-10">
                          {action.type === 'ENRICHMENT' && <Globe className="w-4 h-4 text-blue-500" />}
                          {action.type === 'AI_ANALYSIS' && <Bot className="w-4 h-4 text-purple-500" />}
                          {action.type === 'REMEDIATION' && <Shield className="w-4 h-4 text-red-500" />}
                          {action.type === 'NOTIFICATION' && <Zap className="w-4 h-4 text-amber-500" />}
                          {action.type === 'APPROVAL' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                          {action.type === 'INVESTIGATION' && <Search className="w-4 h-4 text-cyan-500" />}
                          {action.type === 'TICKETING' && <FileText className="w-4 h-4 text-indigo-500" />}
                          {(!['ENRICHMENT','AI_ANALYSIS','REMEDIATION','NOTIFICATION','APPROVAL','INVESTIGATION','TICKETING'].includes(action.type)) && <Settings className="w-4 h-4" />}
                        </div>
                        <div className="w-[calc(100%-3.5rem)] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{action.type}</span>
                          </div>
                          <h5 className="font-semibold text-sm text-slate-900">{action.name}</h5>
                          <p className="text-xs font-mono text-slate-500 mt-2 truncate">via {action.provider}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
};
