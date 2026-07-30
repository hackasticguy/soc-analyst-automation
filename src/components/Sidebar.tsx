import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Zap,
  LayoutDashboard,
  ShieldAlert,
  Search,
  Bot,
  FileText,
  BarChart3,
  Clock,
  Bell,
  Users,
  Settings,
  Shield,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Globe,
  X,
  Lock
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileMenuOpen?: boolean;
  onCloseMobileMenu?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse, mobileMenuOpen, onCloseMobileMenu }) => {
  const location = useLocation();
  const { hasRole } = useAuth();
  const isAdmin = hasRole(['ADMIN']);

  useEffect(() => {
    if (onCloseMobileMenu) {
      onCloseMobileMenu();
    }
  }, [location.pathname]);

  const navItems = [
    { label: 'Overview', path: '/', icon: LayoutDashboard },
    { label: 'Incidents', path: '/incidents', icon: ShieldAlert },
    { label: 'Threat Hunting', path: '/threat-hunting', icon: Search },
    { label: 'Intelligence', path: '/threat-intel', icon: Globe },
    { label: 'AI Copilot', path: '/ai-investigation', icon: Bot },
    { label: 'SOAR Automation', path: '/soar', icon: Zap },
    { label: 'Reports', path: '/reports', icon: FileText },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Timeline', path: '/timeline', icon: Clock },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden transition-opacity"
          onClick={onCloseMobileMenu}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen bg-white border-r border-slate-200 z-50 flex flex-col transition-all duration-300 
        ${mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'} 
        ${collapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        {/* Brand Header */}
        <div className="h-14 md:h-16 px-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-slate-700" />
            </div>
            {(!collapsed || mobileMenuOpen) && (
              <div>
                <h1 className="text-sm font-medium text-slate-900">
                  SentinelSOC
                </h1>
              </div>
            )}
          </div>
          
          {/* Desktop Collapse Toggle */}
          <button
            onClick={onToggleCollapse}
            className="hidden md:block p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          
          {/* Mobile Close Button */}
          <button
            onClick={onCloseMobileMenu}
            className="md:hidden p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation items */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed && !mobileMenuOpen ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors group ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <div className="flex items-center space-x-3 truncate">
                <item.icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    location.pathname === item.path
                      ? 'text-blue-600'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                {(!collapsed || mobileMenuOpen) && <span className="truncate">{item.label}</span>}
              </div>
            </NavLink>
          ))}

          {/* Administration Section - System Admin Access Only */}
          {isAdmin && (
            <div className="pt-3 mt-3 border-t border-slate-100">
              {(!collapsed || mobileMenuOpen) && (
                <div className="px-3 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Governance
                </div>
              )}
              <NavLink
                to="/admin"
                title={collapsed && !mobileMenuOpen ? 'Administration' : undefined}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors group ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 font-medium border border-blue-200/60'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center space-x-3 truncate">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-blue-600" />
                  {(!collapsed || mobileMenuOpen) && <span className="truncate font-medium">Administration</span>}
                </div>
                {(!collapsed || mobileMenuOpen) && (
                  <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                    ADMIN
                  </span>
                )}
              </NavLink>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
