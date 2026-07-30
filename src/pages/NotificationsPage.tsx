import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { SOCNotification } from '../types/soc';
import {
  Bell,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  FileText,
  ExternalLink,
  RotateCw,
  MessageSquare,
  HardDrive,
  Info,
  ChevronRight,
  Filter
} from 'lucide-react';

type NotifFilter = 'ALL' | 'UNREAD' | 'CRITICAL' | 'DISCORD_FAILED' | 'DISCORD_DELIVERED';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { socNotifications, markNotificationRead, clearAllNotifications, retryNotification } = useNotification();
  const [activeFilter, setActiveFilter] = useState<NotifFilter>('ALL');
  const [retryingIds, setRetryingIds] = useState<Record<string, boolean>>({});

  const handleRetry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRetryingIds((prev) => ({ ...prev, [id]: true }));
    await retryNotification(id);
    setRetryingIds((prev) => ({ ...prev, [id]: false }));
  };

  const handleOpenIncident = (incidentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/incidents?id=${encodeURIComponent(incidentId)}`);
  };

  const filtered = socNotifications.filter((n) => {
    if (activeFilter === 'UNREAD') return !n.read;
    if (activeFilter === 'CRITICAL') return n.severity === 'CRITICAL' || n.severity === 'HIGH';
    if (activeFilter === 'DISCORD_FAILED') return n.discordStatus === 'FAILED';
    if (activeFilter === 'DISCORD_DELIVERED') return n.discordStatus === 'DELIVERED' || n.discordStatus === 'SENT';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-medium text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-slate-700" />
            SentinelSOC Notification Center
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Real-time security incident alerts & n8n Discord webhook delivery history
          </p>
        </div>

        <button
          onClick={clearAllNotifications}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors border border-slate-200 shadow-sm self-start sm:self-auto"
        >
          <Trash2 className="w-3.5 h-3.5 text-slate-600" />
          <span>Clear Notification History</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-sm font-medium">
        {[
          { id: 'ALL', label: `All (${socNotifications.length})`, icon: Bell },
          { id: 'UNREAD', label: `Unread (${socNotifications.filter((n) => !n.read).length})`, icon: ShieldAlert },
          { id: 'CRITICAL', label: 'Critical / High', icon: AlertTriangle },
          { id: 'DISCORD_DELIVERED', label: 'Discord Delivered', icon: MessageSquare },
          { id: 'DISCORD_FAILED', label: 'Discord Failed', icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as NotifFilter)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md border transition-all ${
                activeFilter === tab.id
                  ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-slate-500 text-sm shadow-sm space-y-2">
            <Info className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-medium text-slate-700">No notifications match the filter "{activeFilter}".</p>
            <p className="text-xs text-slate-500">Incoming n8n threat intel callbacks will automatically appear here in real time.</p>
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-5 rounded-lg border transition-all space-y-3 cursor-pointer ${
                n.read
                  ? 'bg-white border-slate-200 shadow-xs hover:border-slate-300'
                  : 'bg-blue-50/50 border-blue-200 shadow-sm ring-1 ring-blue-100'
              }`}
            >
              {/* Top Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center space-x-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                      n.severity === 'CRITICAL'
                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                        : n.severity === 'HIGH'
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-blue-100 text-blue-800 border-blue-200'
                    }`}
                  >
                    {n.severity}
                  </span>

                  <span className="text-xs font-mono font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                    {n.incidentId}
                  </span>

                  <span className="text-xs text-slate-500 font-mono">
                    Target: <span className="font-semibold text-slate-800">{n.target}</span> {n.targetType ? `(${n.targetType})` : ''}
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  {/* Risk Score Pill */}
                  <div className="flex items-center space-x-1 bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono">
                    <span className="text-[10px] text-slate-500 uppercase">Risk Score:</span>
                    <span className={`font-bold ${n.riskScore >= 70 ? 'text-red-600' : n.riskScore >= 30 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {n.riskScore}/100
                    </span>
                  </div>

                  {/* Timestamp */}
                  <span className="text-[11px] text-slate-500 font-mono">
                    {new Date(n.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Executive Summary Narrative */}
              <div className="space-y-1">
                <p className="text-sm font-sans text-slate-800 leading-relaxed font-normal">
                  {n.executiveSummary}
                </p>
              </div>

              {/* Bottom Actions and Delivery Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs font-medium">
                {/* Discord Status & Links */}
                <div className="flex flex-wrap items-center space-x-3">
                  {/* Discord Status Badge */}
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[11px] text-slate-500 font-medium">Discord Status:</span>
                    <span
                      className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        n.discordStatus === 'DELIVERED' || n.discordStatus === 'SENT'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : n.discordStatus === 'FAILED'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>{n.discordStatus}</span>
                    </span>
                  </div>

                  {/* PDF Report Link */}
                  {n.reportLink && (
                    <a
                      href={n.reportLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-xs font-mono hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                      <span>Report PDF</span>
                    </a>
                  )}

                  {/* Google Drive Link */}
                  {n.googleDriveLink && (
                    <a
                      href={n.googleDriveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center space-x-1 text-emerald-600 hover:text-emerald-800 text-xs font-mono hover:underline"
                    >
                      <HardDrive className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Google Drive Report</span>
                    </a>
                  )}
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => handleRetry(n.id, e)}
                    disabled={retryingIds[n.id]}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-mono transition shadow-xs disabled:opacity-50"
                  >
                    <RotateCw className={`w-3 h-3 ${retryingIds[n.id] ? 'animate-spin' : ''}`} />
                    <span>Retry Notification</span>
                  </button>

                  <button
                    onClick={(e) => handleOpenIncident(n.incidentId, e)}
                    className="flex items-center space-x-1 px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono transition shadow-xs"
                  >
                    <span>Open Incident</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
