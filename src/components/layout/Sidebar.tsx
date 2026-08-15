import React from 'react';
import { useApp, ActiveTab } from '../../context/AppContext';
import {
  LayoutDashboard,
  Layers,
  Bell,
  Sparkles,
  BarChart3,
  Settings,
  ShieldCheck,
  PlusCircle
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, unreadCount, services, setIsAddWizardOpen } = useApp();

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number | string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'services', label: 'Service Ledger', icon: Layers, badge: services.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount > 0 ? unreadCount : undefined },
    { id: 'ai', label: 'AI Renewal Assistant', icon: Sparkles },
    { id: 'analytics', label: 'Analytics & Spend', icon: BarChart3 },
    { id: 'settings', label: 'Profile & Settings', icon: Settings },
    { id: 'admin', label: 'Admin Console', icon: ShieldCheck },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-[#0C1322] border-r border-[#232E42] min-h-[calc(100vh-65px)] p-4 flex-shrink-0">
      <div className="space-y-1.5 flex-1">
        <div className="px-3 py-2 text-[11px] font-sans font-semibold uppercase tracking-wider text-[#8A95A5]">
          Main Menu
        </div>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#F5F1E3] text-[#0C1322] shadow-cream-card font-semibold'
                  : 'text-[#8A95A5] hover:text-[#F5F1E3] hover:bg-[#131C30]'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#0C1322]' : 'text-[#8A95A5]'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-[#0C1322] text-[#F5F1E3]'
                      : 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Modern-Vintage Concierge Banner Card */}
      <div className="mt-auto p-4 rounded-3xl bg-gradient-to-b from-[#131C30] to-[#17233B] border border-[#232E42] text-[#F5F1E3]">
        <div className="flex items-center space-x-2 text-[#D4AF37] mb-2">
          <Sparkles className="w-4 h-4" />
          <span className="font-serif font-bold text-sm">Duely Guarantee</span>
        </div>
        <p className="text-xs text-[#8A95A5] leading-relaxed mb-3">
          Never miss an expiry, policy renewal, or document deadline again.
        </p>
        <button
          onClick={() => setIsAddWizardOpen(true)}
          className="w-full text-xs font-semibold text-[#0C1322] bg-[#D4AF37] hover:bg-[#C29F2D] py-2 rounded-full flex items-center justify-center space-x-1.5 transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add New Service</span>
        </button>
      </div>
    </aside>
  );
};
