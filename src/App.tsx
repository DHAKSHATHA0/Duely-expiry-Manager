import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';

// Dashboard Views
import { MetricsGrid } from './components/dashboard/MetricsGrid';
import { RenewalCharts } from './components/dashboard/RenewalCharts';
import { UpcomingTimeline } from './components/dashboard/UpcomingTimeline';
import { QuickActions } from './components/dashboard/QuickActions';

import { ServiceList } from './components/services/ServiceList';
import { AddServiceWizard } from './components/services/AddServiceWizard';
import { ServiceDetailModal } from './components/services/ServiceDetailModal';
import { NotificationCenter } from './components/notifications/NotificationCenter';
import { AIAssistant } from './components/ai/AIAssistant';
import { SettingsView } from './components/profile/SettingsView';
import { AdminPanel } from './components/admin/AdminPanel';

// Auth Modals
import { LoginModal } from './components/auth/LoginModal';
import { RegisterModal } from './components/auth/RegisterModal';
import { ForgotPassword } from './components/auth/ForgotPassword';
import { LandingPage } from './components/landing/LandingPage';

const MainAppContent: React.FC = () => {
  const { activeTab, isAuthenticated } = useApp();
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | null>(null);

  const handleAuthSuccess = () => {
    setAuthMode(null);
  };

  if (authMode === 'register') {
    return (
      <RegisterModal
        onSwitchToLogin={() => setAuthMode('login')}
        onRegisterSuccess={handleAuthSuccess}
      />
    );
  }

  if (authMode === 'forgot') {
    return (
      <ForgotPassword
        onBackToLogin={() => setAuthMode('login')}
      />
    );
  }

  if (authMode === 'login') {
    return (
      <LoginModal
        onSwitchToRegister={() => setAuthMode('register')}
        onSwitchToForgot={() => setAuthMode('forgot')}
        onLoginSuccess={handleAuthSuccess}
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <LandingPage
        onOpenLogin={() => setAuthMode('login')}
        onOpenRegister={() => setAuthMode('register')}
        onEnterDashboard={() => setAuthMode('login')}
      />
    );
  }

  // 3. Authenticated Dashboard View
  return (
    <div className="min-h-screen bg-[#0C1322] text-[#F5F1E3] flex flex-col font-sans">
      <Header />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full pb-24 lg:pb-12">
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              <MetricsGrid />
              <UpcomingTimeline />
              <RenewalCharts />
            </div>
          )}

          {activeTab === 'services' && (
            <div className="animate-fade-in">
              <ServiceList />
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="animate-fade-in">
              <NotificationCenter />
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="animate-fade-in">
              <AIAssistant />
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="animate-fade-in space-y-6">
              <RenewalCharts />
              <MetricsGrid />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-fade-in">
              <SettingsView />
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="animate-fade-in">
              <AdminPanel />
            </div>
          )}
        </main>
      </div>

      <MobileNav />

      {/* Global Modals */}
      <AddServiceWizard />
      <ServiceDetailModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

export default App;
