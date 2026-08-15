import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AppNotification, NotificationType } from '../../types';
import { Bell, CheckCheck, Trash2, AlertTriangle, Clock, ShieldAlert, Sparkles, Filter } from 'lucide-react';

export const NotificationCenter: React.FC = () => {
  const { notifications, markAsRead, markAllAsRead, dismissNotification } = useApp();

  const [activeTabFilter, setActiveTabFilter] = useState<'All' | 'Unread' | 'Expired' | 'Reminders'>('All');

  const filtered = notifications.filter(n => {
    if (n.isDismissed) return false;
    if (activeTabFilter === 'Unread') return !n.isRead;
    if (activeTabFilter === 'Expired') return n.type === 'expired';
    if (activeTabFilter === 'Reminders') return n.type === 'reminder' || n.type === 'warning';
    return true;
  });

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'expired': return <AlertTriangle className="w-5 h-5 text-rose-600" />;
      case 'warning': return <ShieldAlert className="w-5 h-5 text-amber-600" />;
      case 'reminder': return <Clock className="w-5 h-5 text-[#0B1221]" />;
      default: return <Bell className="w-5 h-5 text-[#0B1221]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-[#F5F1E3]">
            Notification Engine & Alert Drawer
          </h2>
          <p className="text-xs text-[#8A95A5] mt-1">
            Automated alerts, expiry warnings, and policy renewal reminders
          </p>
        </div>

        <button
          onClick={markAllAsRead}
          className="px-4 py-2 bg-[#101A2E] text-[#F5F1E3] border border-[#2A364F] hover:border-[#D4AF37] text-xs font-semibold rounded-full flex items-center space-x-2 self-start sm:self-auto transition-colors"
        >
          <CheckCheck className="w-4 h-4 text-[#D4AF37]" />
          <span>Mark All as Read</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-[#2A364F] pb-3">
        {(['All', 'Unread', 'Reminders', 'Expired'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTabFilter(tab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              activeTabFilter === tab
                ? 'bg-[#D4AF37] text-[#0B1221]'
                : 'text-[#8A95A5] hover:text-[#F5F1E3]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="cream-card p-12 text-center my-6">
          <Bell className="w-12 h-12 text-[#0B1221]/30 mx-auto mb-3" />
          <h3 className="font-serif text-xl font-bold text-[#0B1221]">No Notifications in this tab</h3>
          <p className="text-xs text-[#0B1221]/70 mt-1">
            All your reminders and alerts are up to date!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(n => (
            <div
              key={n.id}
              className={`p-5 rounded-3xl transition-all border flex items-start justify-between ${
                !n.isRead
                  ? 'cream-card border-[#D4AF37]'
                  : 'bg-[#101A2E] text-[#F5F1E3] border-[#2A364F]'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-2xl ${!n.isRead ? 'bg-[#0B1221]/10' : 'bg-[#0B1221]'}`}>
                  {getIcon(n.type)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <h4 className={`font-serif font-bold text-base ${!n.isRead ? 'text-[#0B1221]' : 'text-[#F5F1E3]'}`}>
                      {n.title}
                    </h4>
                    <span className="text-[10px] font-sans opacity-70">
                      {n.date}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${!n.isRead ? 'text-[#0B1221]/80' : 'text-[#8A95A5]'}`}>
                    {n.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {!n.isRead && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="p-2 rounded-full hover:bg-black/10 text-xs font-bold"
                    title="Mark as Read"
                  >
                    <CheckCheck className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => dismissNotification(n.id)}
                  className="p-2 rounded-full hover:bg-rose-500/20 text-rose-600"
                  title="Dismiss"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
