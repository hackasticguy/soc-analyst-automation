import React from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Cpu, FileText, Layers, ShieldCheck, Sparkles, X } from 'lucide-react';

interface PhaseTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PhaseTrackerModal: React.FC<PhaseTrackerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white border border-indigo-500/30 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight uppercase flex items-center gap-2">
                Sentinel<span className="text-indigo-400">SOC</span> Architecture Blueprint
              </h2>
              <p className="text-xs text-slate-600 font-mono">
                Phase 1 – Project Planning & Technical Requirements Specification
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-100 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-sm leading-relaxed font-sans">
          {/* Phase Stepper Status */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="bg-indigo-600/15 border border-indigo-500/40 p-3 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">Phase 1</p>
                <p className="text-xs font-bold text-white">Project Planning</p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="bg-slate-100/40 border border-slate-200 p-3 rounded-xl opacity-60">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Phase 2</p>
              <p className="text-xs font-bold text-slate-600">Core API & Ingestion</p>
            </div>
            <div className="bg-slate-100/40 border border-slate-200 p-3 rounded-xl opacity-60">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Phase 3</p>
              <p className="text-xs font-bold text-slate-600">AI Engine & Triage</p>
            </div>
            <div className="bg-slate-100/40 border border-slate-200 p-3 rounded-xl opacity-60">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Phase 4</p>
              <p className="text-xs font-bold text-slate-600">SOAR & Automation</p>
            </div>
          </div>

          {/* Mentor Advice Highlight Banner */}
          <div className="p-4 bg-indigo-950/30 border border-indigo-500/30 rounded-xl flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1">
                Senior Security Architect Advice
              </p>
              <p className="text-xs text-slate-700 italic">
                "Modern SOC scale requires event-driven threat analysis and instant zero-friction automation. Prioritize explicit schema modeling and Gemini function calling so playbooks run deterministically across all attack vectors."
              </p>
            </div>
          </div>

          {/* Document Content Highlights */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-200 pb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" /> Executive Blueprint Overview
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2">
                <p className="text-xs font-bold text-indigo-400 uppercase">1. Core Objective</p>
                <p className="text-xs text-slate-700">
                  Build SentinelSOC: an autonomous AI-driven Security Operations Center platform to ingest alerts, execute multi-stage threat investigations using Gemini 3.6, and auto-apply SOAR remediation playbooks.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2">
                <p className="text-xs font-bold text-emerald-600 uppercase">2. Targeted Impact</p>
                <p className="text-xs text-slate-700">
                  Reduce Mean-Time-To-Respond (MTTR) from hours to under 3 minutes, eliminate alert fatigue for SOC L1 analysts, and provide automated root-cause analysis.
                </p>
              </div>
            </div>

            {/* Architecture Highlights */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">3. Tech Stack Architecture</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <div className="p-2 bg-white border border-slate-200 rounded-lg">
                  <span className="text-indigo-400 block font-bold">Frontend</span> React + Vite + Tailwind
                </div>
                <div className="p-2 bg-white border border-slate-200 rounded-lg">
                  <span className="text-blue-600 block font-bold">Backend</span> Express + Node TS
                </div>
                <div className="p-2 bg-white border border-slate-200 rounded-lg">
                  <span className="text-emerald-600 block font-bold">AI Intelligence</span> Gemini 3.6 Flash
                </div>
                <div className="p-2 bg-white border border-slate-200 rounded-lg">
                  <span className="text-amber-600 block font-bold">Automation</span> SOAR Playbooks
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs font-mono">
          <span className="text-emerald-600 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Phase 1 Review Complete & Confirmed
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition"
          >
            Close Blueprint Viewer
          </button>
        </div>
      </div>
    </div>
  );
};
