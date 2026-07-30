import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Settings, ShieldCheck, ChevronDown } from 'lucide-react';

export const UserProfileMenu: React.FC = () => {
  const { user, logout } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    addToast('SUCCESS', 'Logout Successful', 'You have been securely signed out of SentinelSOC.');
    navigate('/login');
  };


  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-1.5 rounded-xl hover:bg-slate-100/60 border border-transparent hover:border-slate-200/60 transition-all focus:outline-none"
      >
        <img
          src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || 'SOC Analyst')}&background=0D8ABC&color=fff`}
          alt={user?.full_name || 'User'}
          className="w-8 h-8 rounded-lg object-cover ring-2 ring-cyan-500/30"
        />
        <div className="hidden md:block text-left">
          <p className="text-xs font-semibold text-slate-800">{user?.full_name}</p>
          <span className="text-[10px] font-mono text-blue-600 bg-blue-50/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
            {user?.role}
          </span>
        </div>
        <ChevronDown className="w-4 h-4 text-slate-600 hidden md:block" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 z-50 text-xs font-sans">
            <div className="px-3 py-2 border-b border-slate-200 mb-1">
              <p className="font-semibold text-slate-900">{user?.full_name}</p>
              <p className="text-[11px] text-slate-600 truncate">{user?.email}</p>
            </div>

            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/profile');
              }}
              className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <User className="w-4 h-4 text-blue-600" />
              <span>Analyst Profile</span>
            </button>

            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/settings');
              }}
              className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Settings className="w-4 h-4 text-blue-600" />
              <span>Platform Settings</span>
            </button>

            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/users');
              }}
              className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>SOC Access Control</span>
            </button>

            <div className="border-t border-slate-200 my-1" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
