import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RecentActivities } from '../dashboard/RecentActivities';
import { ShieldCheck, Send, CheckCircle2 } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { services, notifications, addActivity } = useApp();

  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) return;

    addActivity(
      `Global Admin Alert: ${broadcastTitle}`,
      broadcastMessage,
      'reminder'
    );

    setSentSuccess(true);
    setBroadcastTitle('');
    setBroadcastMessage('');
    setTimeout(() => setSentSuccess(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-[#D4AF37] mb-1">
          <ShieldCheck className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">System Administration</span>
        </div>
        <h2 className="font-serif text-3xl font-bold text-[#F5F1E3]">
          Duely Admin & Management Console
        </h2>
        <p className="text-xs text-[#8A95A5] mt-1">
          Monitor system analytics, audit recent activities, broadcast global notifications, and manage service categories
        </p>
      </div>

      {/* Admin Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="cream-card p-6">
          <div className="text-xs font-bold uppercase text-[#0C1322]/60">Total Active Users</div>
          <div className="font-serif text-3xl font-bold text-[#0C1322] mt-2">1,248</div>
          <div className="text-xs text-[#0C1322]/70 mt-1">Single User Concierge Mode Active</div>
        </div>

        <div className="cream-card p-6">
          <div className="text-xs font-bold uppercase text-[#0C1322]/60">Total Tracked Services</div>
          <div className="font-serif text-3xl font-bold text-[#0C1322] mt-2">{services.length}</div>
          <div className="text-xs text-[#0C1322]/70 mt-1">Stored across all categories</div>
        </div>

        <div className="cream-card p-6">
          <div className="text-xs font-bold uppercase text-[#0C1322]/60">Total Dispatched Notifications</div>
          <div className="font-serif text-3xl font-bold text-[#0C1322] mt-2">{notifications.length}</div>
          <div className="text-xs text-[#0C1322]/70 mt-1">Reminders and warnings generated</div>
        </div>
      </div>

      {/* Global Broadcast Form */}
      <div className="navy-card p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Send className="w-5 h-5 text-[#D4AF37]" />
          <h3 className="font-serif text-xl font-bold text-[#F5F1E3]">Send Global Broadcast Notification</h3>
        </div>

        {sentSuccess && (
          <div className="mb-4 p-3 bg-emerald-500/20 text-emerald-300 text-xs rounded-2xl flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Broadcast alert dispatched to activity timeline!</span>
          </div>
        )}

        <form onSubmit={handleBroadcast} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-xs uppercase font-semibold text-[#8A95A5] mb-1">
              Broadcast Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. System Maintenance Notice"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              className="w-full px-4 py-3 bg-[#0C1322] border border-[#232E42] text-[#F5F1E3] text-xs font-semibold rounded-2xl focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-[#8A95A5] mb-1">
              Message Content
            </label>
            <textarea
              rows={3}
              required
              placeholder="Enter message for all registered users..."
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              className="w-full px-4 py-3 bg-[#0C1322] border border-[#232E42] text-[#F5F1E3] text-xs rounded-2xl focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <button
            type="submit"
            className="gold-btn px-6 py-3 text-xs font-semibold flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Dispatch Broadcast</span>
          </button>
        </form>
      </div>

      {/* Moved Recent Activities Timeline into Admin Console */}
      <RecentActivities />
    </div>
  );
};
