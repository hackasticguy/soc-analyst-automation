import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs } from './Breadcrumbs';
import { UserProfileMenu } from './UserProfileMenu';
import { GlobalSearchModal } from './GlobalSearchModal';
import { InvestigationModal } from './InvestigationModal';
import { useNotification } from '../contexts/NotificationContext';
import { Search, Bell, ShieldAlert, RefreshCw, Menu, ExternalLink, CheckCircle2, AlertOctagon, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface TopNavbarProps {
  onInvestigateTarget?: (params: {
    target?: string;
    targetType?: 'IP' | 'DOMAIN' | 'URL';
    mode: 'REAL' | 'DEMO';
    attackType?: string;
  }) => Promise<void>;
  onSimulateAttack?: (attackType: string) => void;
  isSimulating?: boolean;
  onToggleMobileMenu?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ 
  onInvestigateTarget, 
  onSimulateAttack, 
  isSimulating, 
  onToggleMobileMenu 
}) => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { socNotifications, unreadCount, markNotificationRead } = useNotification();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleModalSubmit = async (params: {
    target?: string;
    targetType?: 'IP' | 'DOMAIN' | 'URL';
    mode: 'REAL' | 'DEMO';
    attackType?: string;
  }) => {
    if (onInvestigateTarget) {
      await onInvestigateTarget(params);
    } else if (onSimulateAttack && params.attackType) {
      onSimulateAttack(params.attackType);
    }
  };

  return (
    <>
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <InvestigationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        isLoading={!!isSimulating}
      />
      <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20">
        
        {/* Left section: Breadcrumbs & Quick Search */}
        <div className="flex items-center space-x-2 md:space-x-4">
          <button 
            onClick={onToggleMobileMenu}
            className="md:hidden p-2.5 -ml-2 rounded-md text-slate-500 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden sm:block">
            <Breadcrumbs />
          </div>
        </div>

        {/* Middle section: Global Search */}
        <div className="flex-1 flex justify-end md:justify-center max-w-md mx-2 md:mx-4">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="hidden md:flex items-center relative w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-md px-3 py-1.5 text-sm text-slate-500 transition-all text-left group shadow-sm"
          >
            <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0 group-hover:text-slate-500" />
            <span className="truncate">Search...</span>
            <kbd className="ml-auto bg-white border border-slate-200 text-[10px] text-slate-400 px-1.5 py-0.5 rounded">
              /
            </kbd>
          </button>
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden p-2 rounded-md text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

      {/* Right section: Quick Action, Notification Bell, Profile */}
      <div className="flex items-center space-x-1 sm:space-x-3">
        {/* Target Recon Quick Action */}
        <button
          onClick={() => setIsModalOpen(true)}
          disabled={isSimulating}
          className="flex items-center space-x-2 px-2.5 sm:px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 shadow-sm"
        >
          {isSimulating ? (
            <RefreshCw className="w-4 h-4 animate-spin text-blue-100" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-blue-100" />
          )}
          <span className="hidden sm:inline">Investigate Target</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'DARK' ? 'LIGHT' : 'DARK')}
          className="p-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'DARK' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="p-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 relative transition-colors"
            title="Notification Center"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full min-w-[18px] text-center shadow-sm">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)} />
              <div className="absolute -right-2 sm:right-0 mt-2 w-[calc(100vw-2rem)] sm:w-96 max-w-md rounded-lg bg-white border border-slate-200 shadow-2xl p-3 z-50 text-sm space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-slate-600" />
                    <span className="font-semibold text-slate-900 text-sm">Notifications</span>
                  </div>
                  <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                    {unreadCount} unread
                  </span>
                </div>

                <div className="max-h-[60vh] sm:max-h-80 overflow-y-auto space-y-2 pr-1">
                  {socNotifications.length === 0 ? (
                    <div className="text-center py-6 text-slate-500 text-xs font-mono">No new notifications</div>
                  ) : (
                    socNotifications.slice(0, 5).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-2.5 rounded-lg border transition-all cursor-pointer space-y-1 ${
                          n.read
                            ? 'bg-slate-50 border-slate-200 text-slate-600'
                            : 'bg-blue-50/70 border-blue-200 text-slate-900 shadow-xs'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                            n.severity === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                            n.severity === 'HIGH' ? 'bg-amber-100 text-amber-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {n.severity}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">{n.incidentId}</span>
                        </div>
                        <p className="font-medium text-xs text-slate-800 line-clamp-1">Target: {n.target}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-tight">{n.executiveSummary}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setIsNotifOpen(false);
                      navigate('/notifications');
                    }}
                    className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition shadow-xs"
                  >
                    <span>Open Full Notification Center</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Profile */}
        <UserProfileMenu />
      </div>
    </header>
    </>
  );
};

