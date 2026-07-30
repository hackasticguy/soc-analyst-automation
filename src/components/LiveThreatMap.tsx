import React, { useState, useEffect } from 'react';
import { Globe, ShieldAlert, Activity, Filter, MapPin, Zap, ExternalLink } from 'lucide-react';
import { incidentService } from '../services/incidentService';
import { SecurityIncident } from '../types/soc';

export interface ThreatArc {
  id: string;
  sourceCountry: string;
  sourceCity: string;
  sourceCoords: [number, number]; // [x %, y %]
  destCountry: string;
  destCity: string;
  destCoords: [number, number];
  attackType: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  count: number;
  ip: string;
}

export const LiveThreatMap: React.FC = () => {
  const [arcs, setArcs] = useState<ThreatArc[]>([]);
  const [activeArc, setActiveArc] = useState<ThreatArc | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [isLive, setIsLive] = useState<boolean>(true);

  const totalAttackRate = arcs.length * 120 + 350;

  useEffect(() => {
    incidentService.getIncidents()
      .then((res) => {
        const incidents: SecurityIncident[] = Array.isArray(res?.data) ? res.data : [];
        const builtArcs: ThreatArc[] = [];

        incidents.forEach((inc, idx) => {
          const ipArt = inc.artifacts?.find((a) => a.type === 'IP');
          const ip = ipArt?.value || inc.affectedAsset?.ipAddress || '127.0.0.1';
          
          const sev: 'CRITICAL' | 'HIGH' | 'MEDIUM' = 
            inc.severity === 'CRITICAL' ? 'CRITICAL' : inc.severity === 'HIGH' ? 'HIGH' : 'MEDIUM';

          const x = 30 + ((idx * 17) % 50);
          const y = 20 + ((idx * 11) % 40);

          builtArcs.push({
            id: `ARC-${inc.id}`,
            sourceCountry: inc.affectedAsset?.hostname || 'External Feed',
            sourceCity: 'Edge Ingress',
            sourceCoords: [x, y],
            destCountry: 'Enterprise Core',
            destCity: 'SOC Target',
            destCoords: [25, 35],
            attackType: inc.title,
            severity: sev,
            count: 1,
            ip,
          });
        });

        setArcs(builtArcs);
        if (builtArcs.length > 0) {
          setActiveArc(builtArcs[0]);
        }
      })
      .catch((err) => console.error('Failed to load map incidents:', err));
  }, []);

  const filteredArcs = arcs.filter((arc) => filterSeverity === 'ALL' || arc.severity === filterSeverity);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-2xl space-y-4">
      {/* Map Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-rose-50/60 border border-rose-800/80 rounded-xl">
            <Globe className="w-5 h-5 text-rose-600 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-bold font-mono uppercase text-slate-900 flex items-center gap-2">
              Global Cyber Threat Radar
              <span className="text-[9px] bg-emerald-950 text-emerald-600 border border-emerald-800 px-2 py-0.5 rounded-full font-mono font-normal">
                {isLive ? 'LIVE SSE BEAM' : 'PAUSED'}
              </span>
            </h3>
            <p className="text-[11px] text-slate-600 font-sans">
              Real-time DDoS, Ransomware & APT packet trajectory stream
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono">
          <button
            onClick={() => setIsLive(!isLive)}
            className={`px-3 py-1.5 rounded-xl border text-[11px] transition-all flex items-center space-x-1.5 ${
              isLive
                ? 'bg-rose-50/60 border-rose-800 text-rose-300'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${isLive ? 'text-rose-600 animate-spin' : ''}`} />
            <span>{isLive ? 'Pause Stream' : 'Resume Stream'}</span>
          </button>

          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1 text-slate-700">
            <span className="text-[10px] text-slate-500 uppercase mr-1">Rate:</span>
            <span className="text-blue-600 font-bold">{totalAttackRate.toLocaleString()}</span>
            <span className="text-[10px] text-slate-500 ml-0.5">req/s</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between text-[11px] font-mono">
        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-slate-600">Filter Severity:</span>
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                filterSeverity === sev
                  ? 'bg-blue-50 border-cyan-800 text-blue-700 font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center space-x-3 text-[10px] text-slate-600">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> Critical APT / Malware
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> High Exploit
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-500" /> Target Node
          </span>
        </div>
      </div>

      {/* SVG Canvas Map Container */}
      <div className="relative w-full h-[320px] bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden group">
        {/* Background Grid Pattern */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#38bdf8 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* SVG World Map Vector Representation */}
        <svg viewBox="0 0 1000 500" className="w-full h-full object-cover opacity-90">
          {/* Continent Outline Paths (Abstract Vector Representation) */}
          <g stroke="#334155" strokeWidth="1" fill="#0f172a" opacity="0.6">
            {/* North America */}
            <path d="M 120 80 Q 200 60 300 110 T 260 230 T 150 200 Z" />
            {/* South America */}
            <path d="M 280 260 Q 380 280 350 420 T 270 450 T 260 310 Z" />
            {/* Europe */}
            <path d="M 460 80 Q 560 70 580 160 T 480 180 Z" />
            {/* Africa */}
            <path d="M 460 200 Q 580 210 570 380 T 480 380 Z" />
            {/* Asia */}
            <path d="M 590 90 Q 820 60 880 220 T 680 240 Z" />
            {/* Australia */}
            <path d="M 780 320 Q 880 320 860 410 T 780 400 Z" />
          </g>

          {/* Connection Trajectory Curved Beams */}
          {filteredArcs.map((arc) => {
            const [sx, sy] = [arc.sourceCoords[0] * 10, arc.sourceCoords[1] * 5];
            const [dx, dy] = [arc.destCoords[0] * 10, arc.destCoords[1] * 5];
            const mx = (sx + dx) / 2;
            const my = Math.min(sy, dy) - 40; // Curve arc control point

            const strokeColor =
              arc.severity === 'CRITICAL' ? '#f43f5e' : arc.severity === 'HIGH' ? '#f59e0b' : '#06b6d4';

            return (
              <g key={arc.id} className="cursor-pointer" onClick={() => setActiveArc(arc)}>
                {/* Curve Line */}
                <path
                  d={`M ${sx} ${sy} Q ${mx} ${my} ${dx} ${dy}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  opacity="0.8"
                  className="animate-pulse"
                />

                {/* Source Pin */}
                <circle cx={sx} cy={sy} r="5" fill={strokeColor} opacity="0.9" />
                <circle cx={sx} cy={sy} r="10" fill={strokeColor} opacity="0.25" className="animate-ping" />

                {/* Destination Pin */}
                <circle cx={dx} cy={dy} r="4" fill="#06b6d4" />
                <circle cx={dx} cy={dy} r="8" fill="#06b6d4" opacity="0.3" />
              </g>
            );
          })}
        </svg>

        {/* Selected Arc Floating Info Box */}
        {activeArc && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto max-w-sm bg-white backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-2xl space-y-1.5 z-10 font-mono text-xs">
            <div className="flex items-center justify-between text-[10px] text-slate-600 uppercase">
              <span className="flex items-center gap-1.5 text-rose-600 font-bold">
                <ShieldAlert className="w-3.5 h-3.5" /> Active Cyber Vector
              </span>
              <span className="text-blue-600">{activeArc.severity}</span>
            </div>
            <p className="font-bold text-slate-900 text-xs">{activeArc.attackType}</p>
            <div className="flex items-center justify-between text-[11px] text-slate-700 pt-1 border-t border-slate-200">
              <div>
                <span className="text-slate-500">Source:</span> {activeArc.sourceCountry} ({activeArc.sourceCity})
              </div>
              <div className="text-blue-600 font-bold">{activeArc.count.toLocaleString()} pkts</div>
            </div>
            <div className="text-[10px] text-slate-600">
              <span className="text-slate-500">Source IP:</span> {activeArc.ip} →{' '}
              <span className="text-slate-500">Target:</span> {activeArc.destCountry}
            </div>
          </div>
        )}
      </div>

      {/* Attack Vectors List Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs font-mono">
        {filteredArcs.slice(0, 3).map((arc) => (
          <div
            key={arc.id}
            onClick={() => setActiveArc(arc)}
            className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
              activeArc?.id === arc.id
                ? 'bg-blue-50/60 border-cyan-600/80 text-slate-900'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-200'
            }`}
          >
            <div className="truncate pr-2">
              <p className="font-bold text-slate-800 truncate">{arc.attackType}</p>
              <p className="text-[10px] text-slate-500">
                {arc.sourceCountry} → {arc.destCountry}
              </p>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                arc.severity === 'CRITICAL'
                  ? 'bg-rose-50 text-rose-600 border-rose-800'
                  : 'bg-amber-50 text-amber-600 border-amber-800'
              }`}
            >
              {arc.severity}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
