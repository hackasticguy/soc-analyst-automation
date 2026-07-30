import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { TopNavbar } from '../components/TopNavbar';
import { ToastContainer } from '../components/ToastContainer';
import { incidentService } from '../services/incidentService';
import { useNotification } from '../contexts/NotificationContext';

export const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const { addToast } = useNotification();

  const handleInvestigateTarget = async (params: {
    target?: string;
    targetType?: 'IP' | 'DOMAIN' | 'URL';
    mode: 'REAL' | 'DEMO';
    attackType?: string;
  }) => {
    setIsSimulating(true);
    try {
      const incident = await incidentService.investigateTarget(params);
      window.dispatchEvent(new CustomEvent('incidentCreated', { detail: incident }));
      if (params.mode === 'REAL') {
        addToast(
          'SUCCESS',
          `INVESTIGATION STARTED: ${params.target}`,
          `Incident ${incident.id} created for ${params.targetType} ${params.target}. Intelligence ingested & scan ticket created.`
        );
      } else {
        addToast(
          'SUCCESS',
          `DEMO ATTACK SIMULATED: ${incident.title}`,
          `Incident ${incident.id} injected on host ${incident.affectedAsset.hostname}. Severity: ${incident.severity}`
        );
      }
    } catch (err: any) {
      console.error('Investigation/simulation request failed:', err);
      addToast('ERROR', 'Investigation Failed', err.message || 'Could not execute investigation');
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 flex">
      {/* Sidebar Navigation */}
      <Sidebar 
        collapsed={collapsed} 
        onToggleCollapse={() => setCollapsed(!collapsed)} 
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${collapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <TopNavbar 
          onInvestigateTarget={handleInvestigateTarget}
          onSimulateAttack={(type) => handleInvestigateTarget({ mode: 'DEMO', attackType: type })} 
          isSimulating={isSimulating}
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
        />
        
        <main className="flex-1 p-4 sm:p-6 md:p-8 lg:p-10 w-full mx-auto max-w-full overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {/* Toast Notification Stream Container */}
      <ToastContainer />
    </div>
  );
};
