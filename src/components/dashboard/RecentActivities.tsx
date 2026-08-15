import React from 'react';
import { useApp } from '../../context/AppContext';
import { FileUp, PlusCircle, Bell, RefreshCw, Trash2, Clock } from 'lucide-react';

export const RecentActivities: React.FC = () => {
  const { activities } = useApp();

  const getIcon = (type: string) => {
    switch (type) {
      case 'upload': return <FileUp className="w-4 h-4 text-[#D4AF37]" />;
      case 'addition': return <PlusCircle className="w-4 h-4 text-emerald-400" />;
      case 'reminder': return <Bell className="w-4 h-4 text-amber-400" />;
      case 'update': return <RefreshCw className="w-4 h-4 text-blue-400" />;
      case 'deletion': return <Trash2 className="w-4 h-4 text-rose-400" />;
      default: return <Clock className="w-4 h-4 text-[#8A95A5]" />;
    }
  };

  return (
    <div className="navy-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#F5F1E3]">
            Recent Activities Timeline
          </h3>
          <p className="text-xs text-[#8A95A5]">
            Audit history of uploads, reminders, and service entries
          </p>
        </div>
        <span className="text-xs text-[#D4AF37] font-semibold">
          {activities.length} Recorded
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#8A95A5] italic">
          No activity logs recorded yet. Add services or scan documents to build your timeline.
        </div>
      ) : (
        <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
          {activities.slice(0, 10).map((act) => (
            <div key={act.id} className="flex items-start space-x-3.5 p-3 rounded-2xl bg-[#0B1221]/50 border border-[#2A364F]">
              <div className="p-2 rounded-xl bg-[#152035] border border-[#2A364F] mt-0.5">
                {getIcon(act.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-[#F5F1E3] truncate">
                    {act.title}
                  </h4>
                  <span className="text-[10px] text-[#8A95A5]">{act.timestamp}</span>
                </div>
                <p className="text-xs text-[#8A95A5] mt-0.5 leading-relaxed">
                  {act.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
