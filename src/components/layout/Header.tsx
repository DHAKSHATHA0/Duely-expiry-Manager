import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SpotlightSearchModal } from '../search/SpotlightSearchModal';
import {
  Bell,
  Search,
  Plus,
  User,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Globe,
  Command,
  Sparkles
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    services,
    unreadCount,
    setActiveTab,
    setIsAddWizardOpen,
    user,
    logout,
    notifications,
    markAsRead
  } = useApp();

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);

  const activeNotifs = notifications.filter(n => !n.isDismissed).slice(0, 5);

  return (
    <header className="sticky top-0 z-30 bg-[#0C1322]/95 backdrop-blur-md border-b border-[#232E42] px-4 lg:px-8 py-3.5 flex items-center justify-between">
      {/* Left: Brand Identity & Spotlight Raycast Navigation Agent Bar */}
      <div className="flex items-center space-x-6 flex-1 max-w-2xl">
        <div className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-2xl bg-[#D4AF37] text-[#0C1322] flex items-center justify-center font-serif font-bold text-xl shadow-gold-glow group-hover:scale-105 transition-transform">
            D
          </div>
          <div>
            <span className="font-serif text-2xl font-bold text-[#F5F1E3] tracking-wide">
              Duely
            </span>
          </div>
        </div>

        {/* Raycast / Spotlight Style Navigation Search Agent Launcher Input */}
        <div className="relative flex-1 hidden md:block">
          <button
            onClick={() => setIsSpotlightOpen(true)}
            className="w-full pl-10 pr-24 py-2.5 bg-[#111A2C] text-[#8A95A5] text-sm rounded-full border border-[#232E42] hover:border-[#D4AF37] transition-all flex items-center justify-between cursor-pointer text-left group"
          >
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-[#D4AF37] group-hover:scale-110 transition-transform" />
              <span>Search routes, OTT, documents, settings (Press Ctrl+K)...</span>
            </div>
            <div className="flex items-center space-x-1.5 font-mono text-[10px] bg-[#0C1322] px-2.5 py-1 rounded-full text-[#D4AF37] border border-[#232E42]">
              <Command className="w-3 h-3" />
              <span>K</span>
            </div>
          </button>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Quick Add Service CTA */}
        <button
          onClick={() => setIsAddWizardOpen(true)}
          className="gold-btn px-5 py-2 text-xs sm:text-sm font-bold flex items-center space-x-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="relative p-2.5 rounded-full bg-[#111A2C] border border-[#232E42] text-[#F5F1E3] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#F5F1E3]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#D4AF37] text-[#0C1322] text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifDropdown && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#F5F1E3] text-[#0C1322] rounded-3xl shadow-2xl border border-[#D4AF37]/30 p-4 z-50 animate-fade-in">
              <div className="flex items-center justify-between border-b border-[#0C1322]/10 pb-3 mb-3">
                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-[#0C1322]" />
                  <h4 className="font-serif font-bold text-[#0C1322]">Notifications</h4>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('notifications');
                    setShowNotifDropdown(false);
                  }}
                  className="text-xs font-semibold text-[#0C1322]/70 hover:text-[#0C1322] underline cursor-pointer"
                >
                  View All ({notifications.length})
                </button>
              </div>

              {activeNotifs.length === 0 ? (
                <div className="text-center py-6 text-[#0C1322]/60 text-sm">
                  No active notifications right now.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {activeNotifs.map(n => (
                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`p-3 rounded-2xl text-xs transition-colors cursor-pointer ${
                        !n.isRead ? 'bg-[#0C1322]/10 border-l-4 border-[#0C1322]' : 'bg-[#0C1322]/5'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-[#0C1322]/60">{n.date}</span>
                      </div>
                      <p className="text-[#0C1322]/80 leading-relaxed">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Avatar / User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center space-x-2.5 pl-2 pr-3 py-1.5 rounded-full bg-[#111A2C] border border-[#232E42] hover:border-[#D4AF37] transition-all cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center font-bold text-xs">
              {user.name ? user.name.charAt(0) : 'U'}
            </div>
            <span className="hidden sm:inline-block text-xs font-medium text-[#F5F1E3] max-w-[100px] truncate">
              {user.name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#8A95A5]" />
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 mt-3 w-56 bg-[#111A2C] border border-[#232E42] rounded-3xl shadow-2xl p-2 z-50 text-sm animate-fade-in">
              <div className="px-3 py-2 border-b border-[#232E42] mb-1">
                <div className="font-medium text-[#F5F1E3]">{user.name}</div>
                <div className="text-xs text-[#8A95A5] truncate">{user.email}</div>
              </div>


              <button
                onClick={() => {
                  setActiveTab('settings');
                  setShowUserDropdown(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-[#F5F1E3] hover:bg-[#0C1322] rounded-2xl flex items-center space-x-2 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#D4AF37]" />
                <span>Profile & Settings</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setShowUserDropdown(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-[#F5F1E3] hover:bg-[#0C1322] rounded-2xl flex items-center space-x-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>Admin Console</span>
              </button>
              <button
                onClick={() => {
                  logout();
                  setShowUserDropdown(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 rounded-2xl flex items-center space-x-2 mt-1 border-t border-[#232E42] pt-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Spotlight Command Palette Modal */}
      <SpotlightSearchModal
        isOpen={isSpotlightOpen}
        onClose={() => setIsSpotlightOpen(false)}
      />
    </header>
  );
};
