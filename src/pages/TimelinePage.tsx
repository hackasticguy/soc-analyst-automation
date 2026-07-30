import React, { useEffect, useState } from 'react';
import { Clock, ShieldAlert, CheckCircle2, UserCheck, Bot } from 'lucide-react';
import { incidentService } from '../services/incidentService';
import { SecurityIncident } from '../types/soc';
import { SkeletonCard } from '../components/SkeletonLoader';

export const TimelinePage: React.FC = () => {
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    incidentService.getIncidents()
      .then((res) => {
        setIncidents(Array.isArray(res?.data) ? res.data : []);
      })
      .catch((err) => console.error('Failed to load timeline incidents:', err))
      .finally(() => setIsLoading(false));
  }, []);

  // Construct audit events from real backend incidents
  const events = incidents.flatMap((inc) => {
    const list = [];
    
    // Ingestion event
    list.push({
      id: `${inc.id}-created`,
      time: new Date(inc.createdAt).toLocaleTimeString(),
      dateObj: new Date(inc.createdAt),
      title: `Incident Ingested: ${inc.title}`,
      desc: inc.description || `Incident ${inc.id} logged with status ${inc.status}`,
      severity: inc.severity,
    });

    // Custom timeline items
    if (Array.isArray(inc.timeline)) {
      inc.timeline.forEach((t) => {
        list.push({
          id: t.id || `${inc.id}-${t.timestamp}`,
          time: t.timestamp ? new Date(t.timestamp).toLocaleTimeString() : new Date(inc.createdAt).toLocaleTimeString(),
          dateObj: t.timestamp ? new Date(t.timestamp) : new Date(inc.createdAt),
          title: t.title || `Update on ${inc.id}`,
          desc: t.description || `Actor: ${t.actor || 'System'}`,
          severity: inc.severity,
        });
      });
    }

    return list;
  }).sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime());

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard height="h-20" />
        <SkeletonCard height="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-500" />
          Audit Timeline
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Chronological sequence of incident ingestion, AI reasoning, and analyst containment actions
        </p>
      </div>

      <div className="p-6 rounded-lg bg-white border border-slate-200 shadow-sm space-y-6">
        {events.length === 0 ? (
          <p className="text-sm text-slate-500">No incident timeline events recorded.</p>
        ) : (
          <div className="relative pl-6 border-l border-slate-200 space-y-6">
            {events.map((ev) => (
              <div key={ev.id} className="relative">
                <span className="absolute -left-[29px] top-1.5 w-2 h-2 rounded-full bg-slate-400 ring-4 ring-white" />
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{ev.time}</span>
                  <h4 className="text-sm font-medium text-slate-900">{ev.title}</h4>
                  <p className="text-sm text-slate-600">{ev.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
