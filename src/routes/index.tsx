import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';

const LoginPage = lazy(() => import('../pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('../pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));
const DashboardPage = lazy(() => import('../pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const IncidentsPage = lazy(() => import('../pages/IncidentsPage').then(m => ({ default: m.IncidentsPage })));
const IncidentDetailsPage = lazy(() => import('../pages/IncidentDetailsPage').then(m => ({ default: m.IncidentDetailsPage })));
const ThreatHuntingPage = lazy(() => import('../pages/ThreatHuntingPage').then(m => ({ default: m.ThreatHuntingPage })));
const ThreatIntelPage = lazy(() => import('../pages/ThreatIntelPage').then(m => ({ default: m.ThreatIntelPage })));
const SoarPlaybooksPage = lazy(() => import('../pages/SoarPlaybooksPage').then(m => ({ default: m.SoarPlaybooksPage })));
const AIInvestigationPage = lazy(() => import('../pages/AIInvestigationPage').then(m => ({ default: m.AIInvestigationPage })));
const ReportsPage = lazy(() => import('../pages/ReportsPage').then(m => ({ default: m.ReportsPage })));
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const TimelinePage = lazy(() => import('../pages/TimelinePage').then(m => ({ default: m.TimelinePage })));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage').then(m => ({ default: m.NotificationsPage })));
const UsersPage = lazy(() => import('../pages/UsersPage').then(m => ({ default: m.UsersPage })));
const SettingsPage = lazy(() => import('../pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const AdministrationPage = lazy(() => import('../pages/AdministrationPage').then(m => ({ default: m.AdministrationPage })));
const ProfilePage = lazy(() => import('../pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const UnauthorizedPage = lazy(() => import('../pages/UnauthorizedPage').then(m => ({ default: m.UnauthorizedPage })));

const SuspenseFallback = () => (
  <div className="flex h-[50vh] items-center justify-center">
    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
  </div>
);

import { AuthLayout } from '../layouts/AuthLayout';
import { MainLayout } from '../layouts/MainLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';
























export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<SuspenseFallback />}>
      <Routes>
      {/* Public Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Protected SOC Dashboard Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/incidents/:id" element={<IncidentDetailsPage />} />
          <Route path="/threat-hunting" element={<ThreatHuntingPage />} />
          <Route path="/threat-intel" element={<ThreatIntelPage />} />
          <Route path="/ai-investigation" element={<AIInvestigationPage />} />
          <Route path="/soar" element={<SoarPlaybooksPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin" element={<AdministrationPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Error & Fallback Routes */}
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  );
};
