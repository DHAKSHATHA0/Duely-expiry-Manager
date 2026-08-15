import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { storage } from '../../utils/storage';
import {
  User,
  Bell,
  ShieldCheck,
  Download,
  Upload,
  Trash2,
  Moon,
  Sun,
  CheckCircle2,
  Smartphone,
  Lock
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { user, updateUser, clearAllUserData, services, notifications } = useApp();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [address, setAddress] = useState(user.address);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ name, phone, address });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  const handleExportJSON = () => {
    const data = {
      user,
      services,
      notifications,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duely-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="font-serif text-3xl font-bold text-[#F5F1E3]">
          Account & Platform Settings
        </h2>
        <p className="text-xs text-[#8A95A5] mt-1">
          Manage your personal concierge preferences, security, and offline data backups
        </p>
      </div>

      {savedMsg && (
        <div className="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs rounded-2xl flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Profile changes saved successfully!</span>
        </div>
      )}

      {/* 1. Profile Info Edit */}
      <div className="cream-card p-6">
        <div className="flex items-center space-x-3 mb-6 border-b border-[#0B1221]/10 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-[#0B1221] text-[#D4AF37] flex items-center justify-center font-bold font-serif text-lg">
            {name.charAt(0)}
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-[#0B1221]">Personal Profile</h3>
            <p className="text-xs text-[#0B1221]/70">Update your primary identity and contact credentials</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0B1221]/80 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-[#0B1221]/5 border border-[#0B1221]/15 rounded-2xl text-sm font-semibold focus:outline-none focus:border-[#0B1221]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#0B1221]/80 mb-1">
                Email Address (Read-Only)
              </label>
              <input
                type="email"
                readOnly
                value={user.email}
                className="w-full px-4 py-3 bg-[#0B1221]/10 border border-[#0B1221]/10 rounded-2xl text-sm opacity-75 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0B1221]/80 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-[#0B1221]/5 border border-[#0B1221]/15 rounded-2xl text-sm focus:outline-none focus:border-[#0B1221]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#0B1221]/80 mb-1">
                Address / Location
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 bg-[#0B1221]/5 border border-[#0B1221]/15 rounded-2xl text-sm focus:outline-none focus:border-[#0B1221]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="gold-btn px-6 py-3 text-xs font-semibold"
          >
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* 2. Security & 2FA */}
      <div className="navy-card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#2A364F] pb-4">
          <div className="flex items-center space-x-3">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            <div>
              <h3 className="font-serif font-bold text-lg text-[#F5F1E3]">Two-Factor Authentication (2FA)</h3>
              <p className="text-xs text-[#8A95A5]">Add an extra security layer for sensitive document storage</p>
            </div>
          </div>
          <button
            onClick={() => updateUser({ is2FAEnabled: !user.is2FAEnabled })}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              user.is2FAEnabled
                ? 'bg-emerald-500 text-[#0B1221]'
                : 'bg-[#152035] text-[#8A95A5] border border-[#2A364F]'
            }`}
          >
            {user.is2FAEnabled ? '2FA Active' : 'Enable 2FA'}
          </button>
        </div>
      </div>

      {/* 3. Data Backup & Export */}
      <div className="cream-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#0B1221]">Data Backup & Export</h3>
            <p className="text-xs text-[#0B1221]/70">Download a complete JSON snapshot of all your tracked services and documents</p>
          </div>
          <button
            onClick={handleExportJSON}
            className="px-5 py-2.5 bg-[#0B1221] text-[#D4AF37] font-semibold text-xs rounded-full flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* 4. Danger Zone */}
      <div className="p-6 rounded-3xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs">
        <div>
          <h4 className="font-serif font-bold text-rose-800 text-base">Clear Local Storage Data</h4>
          <p className="text-rose-900/70 mt-0.5">Permanently purge all services, notifications, and settings from browser storage.</p>
        </div>
        <button
          onClick={() => {
            if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
              clearAllUserData();
              alert('Local storage data cleared.');
            }
          }}
          className="px-4 py-2 bg-rose-600 text-white font-bold rounded-full hover:bg-rose-700 transition-colors"
        >
          Clear Data
        </button>
      </div>
    </div>
  );
};
