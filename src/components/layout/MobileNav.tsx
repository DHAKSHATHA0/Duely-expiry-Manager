import React from 'react';
import { useApp, ActiveTab } from '../../context/AppContext';
import { LayoutDashboard, Layers, Bell, Sparkles, Settings } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, unreadCount } = useApp();

  const items: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
    { id: 'ai', label: 'AI Bot', icon: Sparkles },
    { id: 'settings', label: 'Profile', icon: Settings },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0C1322]/95 backdrop-blur-md border-t border-[#232E42] px-2 py-2 flex items-center justify-around">
      {items.map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-all relative ${
              isActive ? 'text-[#D4AF37]' : 'text-[#8A95A5]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-1">{item.label}</span>
            {item.badge ? (
              <span className="absolute top-0 right-2 w-4 h-4 bg-[#D4AF37] text-[#0C1322] text-[9px] font-bold rounded-full flex items-center justify-center">
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
};
