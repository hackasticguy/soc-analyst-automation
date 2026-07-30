import React, { useState, useEffect } from 'react';
import { Clock, ShieldAlert, Search, Bot, FileText, Mail, MessageSquare, CheckCircle, Zap } from 'lucide-react';
import { incidentService } from '../services/incidentService';
import { SecurityIncident } from '../types/soc';

export interface TimelineStepItem {
  id: string;
  time: string;
  title: string;
  stage: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';
  actor: string;
  detail: string;
  iconType: 'ALERT' | 'IOC' | 'INTEL' | 'MITRE' | 'AI' | 'RISK' | 'REPORT' | 'EMAIL' | 'DISCORD';
}

interface SocTimelineStreamProps {
  incidents?: SecurityIncident[];
}

export const SocTimelineStream: React.FC<SocTimelineStreamProps> = ({ incidents: propIncidents }) => {
  const [steps, setSteps] = useState<TimelineStepItem[]>([]);
  const [isLoading, setIsLoading] = useState(!propIncidents);

  useEffect(() => {
    if (propIncidents) {
      buildSteps(propIncidents);
      setIsLoading(false);
      return;
    }

    incidentService.getIncidents()
      .then((res) => {
        const data = Array.isArray(res?.data) ? res.data : [];
        buildSteps(data);
      })
      .catch((err) => console.error('Failed to load stream incidents:', err))
      .finally(() => setIsLoading(false));
  }, [propIncidents]);

  const buildSteps = (incList: SecurityIncident[]) => {
    const generatedSteps: TimelineStepItem[] = [];

    incList.forEach((inc) => {
      const timeStr = new Date(inc.createdAt).toLocaleTimeString();
      
      generatedSteps.push({
        id: `SIEM-${inc.id}`,
        time: timeStr,
        title: `SIEM Alert: ${inc.title}`,
        stage: 'Ingestion',
        status: 'COMPLETED',
        actor: 'Security Operations Pipeline',
        detail: inc.description || `Target: ${inc.affectedAsset?.hostname || 'Unknown Host'}`,
        iconType: 'ALERT',
      });

      if (inc.artifacts && inc.artifacts.length > 0) {
        generatedSteps.push({
          id: `IOC-${inc.id}`,
          time: timeStr,
          title: `IOC Artifact Ingestion (${inc.artifacts.length})`,
          stage: 'Parsing',
          status: 'COMPLETED',
          actor: 'Evidence Engine',
          detail: `Primary IOC: ${inc.artifacts[0].value} (${inc.artifacts[0].type})`,
          iconType: 'IOC',
        });
      }

      if (inc.aiTriage) {
        generatedSteps.push({
          id: `TRIAGE-${inc.id}`,
          time: timeStr,
          title: `AI Investigation Summary`,
          stage: 'Triage',
          status: 'COMPLETED',
          actor: 'Google Gemini Agent',
          detail: inc.aiTriage.summary || 'Evidence Engine verdict processed',
          iconType: 'AI',
        });

        if (inc.aiTriage.mitreMappings && inc.aiTriage.mitreMappings.length > 0) {
          generatedSteps.push({
            id: `MITRE-${inc.id}`,
            time: timeStr,
            title: `MITRE ATT&CK Mapped`,
            stage: 'Classification',
            status: 'COMPLETED',
            actor: 'MITRE Engine',
            detail: inc.aiTriage.mitreMappings.map(m => `${m.techniqueId}: ${m.techniqueName}`).join(', '),
            iconType: 'MITRE',
          });
        }
      }
    });

    setSteps(generatedSteps);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'ALERT':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'IOC':
        return <Search className="w-4 h-4 text-blue-600" />;
      case 'INTEL':
        return <Zap className="w-4 h-4 text-amber-600" />;
      case 'MITRE':
        return <CheckCircle className="w-4 h-4 text-purple-400" />;
      case 'AI':
        return <Bot className="w-4 h-4 text-purple-400" />;
      case 'RISK':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'REPORT':
        return <FileText className="w-4 h-4 text-blue-400" />;
      case 'EMAIL':
        return <Mail className="w-4 h-4 text-emerald-600" />;
      case 'DISCORD':
        return <MessageSquare className="w-4 h-4 text-indigo-400" />;
      default:
        return <Clock className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-2xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-50/60 border border-cyan-800/80 rounded-xl">
            <Clock className="w-5 h-5 text-blue-600 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-bold font-mono uppercase text-slate-900 flex items-center gap-2">
              Autonomous SOC Event Lifecycle Stream
            </h3>
            <p className="text-[11px] text-slate-600 font-sans">
              End-to-end incident lifecycle progression sequence
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-blue-50 text-blue-600 border border-cyan-800 px-2.5 py-1 rounded-lg">
          {steps.length} Pipeline Milestones
        </span>
      </div>

      <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
        {steps.length === 0 ? (
          <p className="text-xs text-slate-500 font-mono p-4">No events in stream.</p>
        ) : (
          steps.map((step) => (
            <div
              key={step.id}
              className="p-3 bg-slate-50 border border-slate-200 hover:border-blue-200 rounded-2xl transition-all flex items-start space-x-3 text-xs font-mono"
            >
              <div className="p-2 bg-white border border-slate-200 rounded-xl shrink-0 mt-0.5">
                {getIcon(step.iconType)}
              </div>

              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">{step.title}</span>
                  <span className="text-[10px] text-slate-500">{step.time}</span>
                </div>
                <p className="text-[11px] text-slate-600 font-sans line-clamp-1">{step.detail}</p>
                <div className="flex items-center space-x-2 text-[10px] pt-1">
                  <span className="text-blue-600 bg-blue-50/60 border border-cyan-800 px-2 py-0.5 rounded">
                    {step.stage}
                  </span>
                  <span className="text-slate-500">• {step.actor}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
