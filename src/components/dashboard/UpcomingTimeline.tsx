import React from 'react';
import { useApp } from '../../context/AppContext';
import { calculateDaysRemaining } from '../../utils/reminderEngine';
import { Calendar, ArrowUpRight, AlertCircle, FileText } from 'lucide-react';

export const UpcomingTimeline: React.FC = () => {
  const { services, setSelectedService, setActiveTab } = useApp();

  // Sort by renewal date ascending
  const sorted = [...services].sort((a, b) => {
    return new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime();
  }).slice(0, 6);

  return (
    <div className="cream-card p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif text-2xl font-bold text-[#0B1221]">
            Upcoming Renewals & Expiries
          </h3>
          <p className="text-xs text-[#0B1221]/70">
            Timeline of your immediate upcoming policy, certificate, and bill dates
          </p>
        </div>
        <button
          onClick={() => setActiveTab('services')}
          className="text-xs font-bold text-[#0B1221] hover:underline flex items-center space-x-1"
        >
          <span>View Full Ledger</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="text-center py-10 text-xs text-[#0B1221]/60 italic">
          No upcoming renewals scheduled. Click "Add Service" or "OCR Scan" to add your first item!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map(svc => {
            const daysLeft = calculateDaysRemaining(svc.renewalDate);
            const isExpired = daysLeft < 0;
            const isUrgent = daysLeft >= 0 && daysLeft <= 7;

            return (
              <div
                key={svc.id}
                onClick={() => {
                  setSelectedService(svc);
                }}
                className="p-4 rounded-2xl bg-[#0B1221]/5 hover:bg-[#0B1221]/10 border border-[#0B1221]/10 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#0B1221]/60 px-2 py-0.5 rounded-full bg-[#0B1221]/10">
                      {svc.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isExpired
                          ? 'bg-rose-500/20 text-rose-800 border border-rose-500/30'
                          : isUrgent
                          ? 'bg-amber-500/20 text-amber-800 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-800'
                      }`}
                    >
                      {isExpired
                        ? `Expired ${Math.abs(daysLeft)}d ago`
                        : daysLeft === 0
                        ? 'Due Today!'
                        : `In ${daysLeft} days`}
                    </span>
                  </div>

                  <h4 className="font-serif text-lg font-bold text-[#0B1221] truncate">
                    {svc.name}
                  </h4>
                  {svc.documentNumber && (
                    <p className="text-[11px] text-[#0B1221]/70 font-mono mt-0.5">
                      Doc #: {svc.documentNumber}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#0B1221]/10 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-1.5 text-[#0B1221]/80">
                    <Calendar className="w-3.5 h-3.5 text-[#0B1221]" />
                    <span>{svc.renewalDate}</span>
                  </div>
                  <span className="font-bold text-[#0B1221]">
                    {svc.price > 0 ? `${svc.currency || '₹'}${svc.price}` : 'Free / Doc'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
