import React from 'react';
import { useApp } from '../../context/AppContext';
import { PlusCircle, FileCheck, Bell, Sparkles } from 'lucide-react';

export const QuickActions: React.FC = () => {
  const { setIsAddWizardOpen, setActiveTab, setSelectedCategory } = useApp();

  const actions = [
    {
      title: 'Add New Service',
      desc: 'Subscriptions, Insurance, Bills',
      icon: PlusCircle,
      onClick: () => setIsAddWizardOpen(true),
      bg: 'bg-[#D4AF37] text-[#0C1322] hover:bg-[#C29F2D]'
    },
    {
      title: 'Government Documents',
      desc: 'Passport, License, Aadhaar, PAN',
      icon: FileCheck,
      onClick: () => {
        setSelectedCategory('Government Documents');
        setActiveTab('services');
      },
      bg: 'bg-[#F5F1E3] text-[#0C1322] hover:bg-[#EAE3D2]'
    },
    {
      title: 'View Notifications',
      desc: 'Upcoming alerts & expiries',
      icon: Bell,
      onClick: () => setActiveTab('notifications'),
      bg: 'bg-[#111A2C] text-[#F5F1E3] border border-[#232E42] hover:border-[#D4AF37]'
    },
    {
      title: 'AI Renewal Chat',
      desc: 'Ask questions & optimize spend',
      icon: Sparkles,
      onClick: () => setActiveTab('ai'),
      bg: 'bg-[#111A2C] text-[#D4AF37] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/10'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {actions.map((act, idx) => {
        const Icon = act.icon;
        return (
          <button
            key={idx}
            onClick={act.onClick}
            className={`p-5 rounded-3xl text-left transition-all shadow-concierge flex items-center justify-between group hover:-translate-y-1 ${act.bg}`}
          >
            <div>
              <div className="font-serif text-lg font-bold">
                {act.title}
              </div>
              <div className="text-xs opacity-80 mt-0.5">
                {act.desc}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-black/10 group-hover:scale-110 transition-transform">
              <Icon className="w-5 h-5" />
            </div>
          </button>
        );
      })}
    </div>
  );
};
