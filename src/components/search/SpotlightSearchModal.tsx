import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { api, NavigationSearchResponse, NavigationSearchResultItem } from '../../services/api';
import { ServiceCategory } from '../../types';
import {
  Search,
  Command,
  X,
  Compass,
  ArrowRight,
  Sparkles,
  LayoutDashboard,
  List,
  Bell,
  Bot,
  BarChart3,
  Settings,
  ShieldCheck,
  FileCheck,
  Tv,
  Shield,
  Zap,
  Car,
  CreditCard,
  Plus,
  FileText,
  CornerDownLeft
} from 'lucide-react';

interface SpotlightSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SpotlightSearchModal: React.FC<SpotlightSearchModalProps> = ({ isOpen, onClose }) => {
  const {
    user,
    services,
    setActiveTab,
    setSelectedCategory,
    setSelectedService,
    setIsAddWizardOpen
  } = useApp();

  const [query, setQuery] = useState<string>('');
  const [navResponse, setNavResponse] = useState<NavigationSearchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const userId = user.id || user.email;

  // Keyboard Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          setQuery('');
          setNavResponse(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Execute Navigation Search Agent asynchronously with debouncing
  useEffect(() => {
    if (!isOpen || !userId) return;

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.executeNavigationSearchAgent(query, userId);
        setNavResponse(res);
        setSelectedIndex(0);

        // Single High-Confidence Auto-Navigation Handling
        if (res?.auto_navigate && res?.primary_target && query.trim().length >= 2) {
          handleExecuteTarget(res.primary_target);
        }
      } catch (e) {
        console.warn('Navigation Search Error:', e);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, isOpen, userId]);

  if (!isOpen) return null;

  const results = navResponse?.results || [];

  const handleExecuteTarget = (item: NavigationSearchResultItem) => {
    onClose();

    // 1. Handle Categories
    if (item.entity_type === 'category' && item.category_name) {
      setSelectedCategory(item.category_name as ServiceCategory);
      setActiveTab('services');
      return;
    }

    // 2. Handle Actions
    if (item.route === 'action:add_service') {
      setIsAddWizardOpen(true);
      return;
    }

    // 3. Handle Service / Document Item Selection
    if (item.entity_id && (item.entity_type === 'service' || item.entity_type === 'document')) {
      const targetSvc = services.find(s => s.id === item.entity_id);
      if (targetSvc) {
        setSelectedService(targetSvc);
        return;
      }
    }

    // 4. Handle Page Navigation Routes
    if (item.route.includes('dashboard')) setActiveTab('dashboard');
    else if (item.route.includes('services')) setActiveTab('services');
    else if (item.route.includes('notifications')) setActiveTab('notifications');
    else if (item.route.includes('ai')) setActiveTab('ai');
    else if (item.route.includes('analytics')) setActiveTab('analytics');
    else if (item.route.includes('settings')) setActiveTab('settings');
    else if (item.route.includes('admin')) setActiveTab('admin');
  };

  const getEntityIcon = (iconName: string, type: string) => {
    switch (iconName) {
      case 'layout-dashboard': return <LayoutDashboard className="w-4 h-4 text-[#D4AF37]" />;
      case 'list': return <List className="w-4 h-4 text-blue-400" />;
      case 'bell': return <Bell className="w-4 h-4 text-amber-400" />;
      case 'bot': return <Bot className="w-4 h-4 text-purple-400" />;
      case 'bar-chart-3': return <BarChart3 className="w-4 h-4 text-emerald-400" />;
      case 'settings': return <Settings className="w-4 h-4 text-gray-400" />;
      case 'shield-check': return <ShieldCheck className="w-4 h-4 text-cyan-400" />;
      case 'file-check': return <FileCheck className="w-4 h-4 text-[#D4AF37]" />;
      case 'tv': return <Tv className="w-4 h-4 text-[#D4AF37]" />;
      case 'shield': return <Shield className="w-4 h-4 text-rose-400" />;
      case 'zap': return <Zap className="w-4 h-4 text-amber-300" />;
      case 'car': return <Car className="w-4 h-4 text-blue-300" />;
      case 'credit-card': return <CreditCard className="w-4 h-4 text-emerald-300" />;
      case 'plus': return <Plus className="w-4 h-4 text-[#D4AF37]" />;
      default: return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C1322]/85 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4 animate-fade-in">
      <div 
        className="bg-[#111A2C] text-[#F5F1E3] w-full max-w-2xl rounded-3xl shadow-2xl border border-[#D4AF37]/30 overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Spotlight Command Input Bar */}
        <div className="p-4 border-b border-[#232E42] flex items-center space-x-3 bg-[#0C1322]/60">
          <Search className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a page, category, document or action (e.g. 'ott', 'passport', 'settings')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-[#F5F1E3] placeholder-[#8A95A5] text-base font-sans focus:outline-none"
          />
          <div className="flex items-center space-x-2 shrink-0">
            {navResponse?.intent && (
              <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
                Intent: {navResponse.intent}
              </span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#232E42] text-[#8A95A5] hover:text-[#F5F1E3] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auto-Navigation Target Banner */}
        {navResponse?.auto_navigate && navResponse?.primary_target && (
          <div className="px-5 py-2.5 bg-[#D4AF37]/10 border-b border-[#D4AF37]/30 text-xs text-[#D4AF37] flex items-center justify-between animate-pulse">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>
                Single High Confidence Target: <strong>{navResponse.primary_target.title}</strong>
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase font-bold">Auto-Navigating...</span>
          </div>
        )}

        {/* Navigation Command Palette Results List */}
        <div className="p-3 overflow-y-auto flex-1 space-y-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-[#8A95A5]">
              Navigation Search Agent evaluating routes...
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#8A95A5]">
              No navigation targets matched "{query}".
            </div>
          ) : (
            results.map((item: NavigationSearchResultItem, idx: number) => (
              <div
                key={idx}
                onClick={() => handleExecuteTarget(item)}
                className={`p-3.5 rounded-2xl cursor-pointer transition-all flex items-center justify-between border ${
                  idx === selectedIndex
                    ? 'bg-[#1C2A47] border-[#D4AF37] text-[#F5F1E3]'
                    : 'bg-[#0C1322]/40 border-[#232E42] hover:border-[#D4AF37]/50 text-[#F5F1E3]/90'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <div className="p-2 rounded-xl bg-[#111A2C] border border-[#232E42]">
                    {getEntityIcon(item.icon, item.entity_type)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-serif font-bold text-sm text-[#F5F1E3]">
                        {item.title}
                      </span>
                      <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded-full bg-[#111A2C] text-[#8A95A5] border border-[#232E42]">
                        {item.entity_type}
                      </span>
                    </div>
                    <p className="text-xs text-[#8A95A5] mt-0.5">
                      {item.reason}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    {Math.round(item.confidence * 100)}% match
                  </span>
                  <div className="w-6 h-6 rounded-lg bg-[#111A2C] border border-[#232E42] flex items-center justify-center text-[#D4AF37]">
                    <CornerDownLeft className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Command Palette Footer */}
        <div className="px-5 py-3 bg-[#0C1322] border-t border-[#232E42] flex items-center justify-between text-[11px] text-[#8A95A5] font-mono">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 bg-[#111A2C] border border-[#232E42] rounded text-xs text-[#F5F1E3]">↵</kbd>
              <span>Select / Navigate</span>
            </span>
            <span className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 bg-[#111A2C] border border-[#232E42] rounded text-xs text-[#F5F1E3]">esc</kbd>
              <span>Dismiss</span>
            </span>
          </div>

          <div className="flex items-center space-x-1.5 text-[#D4AF37]">
            <Command className="w-3.5 h-3.5" />
            <span>Raycast Navigation Agent v2.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};
