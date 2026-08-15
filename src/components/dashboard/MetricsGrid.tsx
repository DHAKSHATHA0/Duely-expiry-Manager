import React from 'react';
import { useApp } from '../../context/AppContext';
import { Layers, AlertTriangle, Clock, Bell, DollarSign } from 'lucide-react';

export const MetricsGrid: React.FC = () => {
  const { services, unreadCount, setActiveTab } = useApp();

  const totalServices = services.length;
  const expiringSoon = services.filter(s => s.status === 'Expiring Soon').length;
  const expired = services.filter(s => s.status === 'Expired').length;
  
  // Calculate total monthly expenditure
  const totalMonthlySpend = services.reduce((acc, curr) => {
    let monthlyPrice = curr.price;
    if (curr.billingCycle === 'Yearly') monthlyPrice = curr.price / 12;
    else if (curr.billingCycle === 'Quarterly') monthlyPrice = curr.price / 3;
    else if (curr.billingCycle === 'Half-Yearly') monthlyPrice = curr.price / 6;
    else if (curr.billingCycle === 'One-Time') monthlyPrice = 0;
    return acc + monthlyPrice;
  }, 0);

  const metrics = [
    {
      title: 'Total Tracked Items',
      value: totalServices,
      subtitle: 'Active & Government Docs',
      icon: Layers,
      color: 'text-[#0B1221]',
      onClick: () => setActiveTab('services')
    },
    {
      title: 'Expiring Soon',
      value: expiringSoon,
      subtitle: 'Due within 14 days',
      icon: Clock,
      color: 'text-amber-700',
      badge: expiringSoon > 0 ? `${expiringSoon} Urgent` : undefined,
      onClick: () => setActiveTab('services')
    },
    {
      title: 'Expired Items',
      value: expired,
      subtitle: 'Action required',
      icon: AlertTriangle,
      color: 'text-rose-700',
      badge: expired > 0 ? `${expired} Action Needed` : undefined,
      onClick: () => setActiveTab('services')
    },
    {
      title: 'Monthly Spend',
      value: `₹${Math.round(totalMonthlySpend).toLocaleString()}`,
      subtitle: 'Estimated recurring cost',
      icon: DollarSign,
      color: 'text-emerald-800',
      onClick: () => setActiveTab('analytics')
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {metrics.map((m, idx) => {
        const Icon = m.icon;
        return (
          <div
            key={idx}
            onClick={m.onClick}
            className="cream-card p-6 cursor-pointer group hover:-translate-y-1 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-sans uppercase font-bold tracking-wider text-[#0B1221]/70">
                {m.title}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-[#0B1221]/10 flex items-center justify-center group-hover:bg-[#0B1221] group-hover:text-[#D4AF37] transition-colors">
                <Icon className={`w-5 h-5 ${m.color}`} />
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <div className="font-serif text-3xl font-bold text-[#0B1221]">
                {m.value}
              </div>
              {m.badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-800 border border-rose-500/30">
                  {m.badge}
                </span>
              )}
            </div>

            <p className="text-xs text-[#0B1221]/60 mt-1 font-medium">
              {m.subtitle}
            </p>
          </div>
        );
      })}
    </div>
  );
};
