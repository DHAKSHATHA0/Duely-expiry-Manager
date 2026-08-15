import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ServiceCategory, ServiceItem } from '../../types';
import { calculateDaysRemaining } from '../../utils/reminderEngine';
import {
  Search,
  Filter,
  Plus,
  Tv,
  Smartphone,
  FileCheck,
  Shield,
  CreditCard,
  Car,
  Zap,
  Code,
  GraduationCap,
  Calendar,
  MoreVertical,
  Trash2,
  Edit,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react';

export const ServiceList: React.FC = () => {
  const {
    services,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    setIsAddWizardOpen,
    setSelectedService,
    deleteService
  } = useApp();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [activeStatusFilter, setActiveStatusFilter] = useState<'All' | 'Active' | 'Expiring Soon' | 'Expired'>('All');

  const categories: (ServiceCategory | 'All')[] = [
    'All',
    'OTT',
    'Recharge',
    'Government Documents',
    'Insurance',
    'Finance',
    'Vehicle',
    'Utilities',
    'Software',
    'Education'
  ];

  const getCategoryIcon = (cat: ServiceCategory) => {
    switch (cat) {
      case 'OTT': return Tv;
      case 'Recharge': return Smartphone;
      case 'Government Documents': return FileCheck;
      case 'Insurance': return Shield;
      case 'Finance': return CreditCard;
      case 'Vehicle': return Car;
      case 'Utilities': return Zap;
      case 'Software': return Code;
      case 'Education': return GraduationCap;
      default: return FileCheck;
    }
  };

  // Filter Services
  const filteredServices = services.filter(svc => {
    const matchesCat = selectedCategory === 'All' || svc.category === selectedCategory;
    const matchesSearch =
      svc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (svc.provider && svc.provider.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (svc.documentNumber && svc.documentNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      svc.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = activeStatusFilter === 'All' || svc.status === activeStatusFilter;

    return matchesCat && matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-[#F5F1E3]">
            Service Ledger & Documents
          </h2>
          <p className="text-xs text-[#8A95A5] mt-1">
            Central repository tracking all active subscriptions, policies, and official certificates
          </p>
        </div>

        <button
          onClick={() => setIsAddWizardOpen(true)}
          className="gold-btn px-5 py-2.5 text-sm font-semibold flex items-center space-x-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{selectedCategory === 'Government Documents' ? 'Scan & Add Document' : 'Add New Service'}</span>
        </button>
      </div>

      {/* Categories Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-[#F5F1E3] text-[#0B1221] shadow-cream-card'
                : 'bg-[#101A2E] text-[#8A95A5] hover:text-[#F5F1E3] border border-[#2A364F]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Secondary Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-3xl bg-[#101A2E] border border-[#2A364F]">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A95A5]" />
          <input
            type="text"
            placeholder="Search by name, passport number, license, insurance, plan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#0B1221] text-[#F5F1E3] placeholder-[#8A95A5] text-xs rounded-full border border-[#2A364F] focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-end">
          {/* Status Filter */}
          <div className="flex items-center space-x-1 bg-[#0B1221] p-1 rounded-full border border-[#2A364F]">
            {(['All', 'Active', 'Expiring Soon', 'Expired'] as const).map(st => (
              <button
                key={st}
                onClick={() => setActiveStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                  activeStatusFilter === st
                    ? 'bg-[#D4AF37] text-[#0B1221] font-bold'
                    : 'text-[#8A95A5] hover:text-[#F5F1E3]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Services List Content */}
      {filteredServices.length === 0 ? (
        <div className="cream-card p-12 text-center my-6">
          <FileCheck className="w-12 h-12 text-[#0B1221]/40 mx-auto mb-3" />
          <h3 className="font-serif text-2xl font-bold text-[#0B1221]">No Services Found</h3>
          <p className="text-xs text-[#0B1221]/70 max-w-md mx-auto mt-1 mb-6">
            {searchTerm
              ? `No items matching "${searchTerm}" in your ledger.`
              : 'Your service ledger is currently empty. Start by adding a recurring subscription or uploading a document image for instant OCR detection.'}
          </p>
          <button
            onClick={() => setIsAddWizardOpen(true)}
            className="gold-btn px-6 py-3 text-sm font-semibold inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Your First Service</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map(svc => {
            const Icon = getCategoryIcon(svc.category);
            const daysLeft = calculateDaysRemaining(svc.renewalDate);
            const isExpired = daysLeft < 0;
            const isUrgent = daysLeft >= 0 && daysLeft <= 14;

            return (
              <div
                key={svc.id}
                className="cream-card p-6 flex flex-col justify-between group hover:shadow-2xl transition-all"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 rounded-2xl bg-[#0B1221] text-[#D4AF37]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-[#0B1221]/70">
                        {svc.category}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isExpired
                          ? 'bg-rose-500/20 text-rose-800 border border-rose-500/30'
                          : isUrgent
                          ? 'bg-amber-500/20 text-amber-900 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-900'
                      }`}
                    >
                      {isExpired
                        ? `Expired (${Math.abs(daysLeft)}d ago)`
                        : daysLeft === 0
                        ? 'Renews Today!'
                        : `In ${daysLeft} days`}
                    </span>
                  </div>

                  {/* Title & Info */}
                  <h3 className="font-serif text-xl font-bold text-[#0B1221] group-hover:text-[#0B1221]/80 transition-colors">
                    {svc.name}
                  </h3>
                  
                  {svc.planName && (
                    <p className="text-xs text-[#0B1221]/80 font-medium mt-0.5">
                      Plan: {svc.planName}
                    </p>
                  )}

                  {svc.documentNumber && (
                    <div className="mt-2 text-xs font-mono bg-[#0B1221]/10 px-2.5 py-1 rounded-xl text-[#0B1221] inline-block">
                      ID: {svc.documentNumber}
                    </div>
                  )}

                  {svc.notes && (
                    <p className="text-xs text-[#0B1221]/70 italic mt-2 line-clamp-2">
                      "{svc.notes}"
                    </p>
                  )}
                </div>

                {/* Bottom Footer */}
                <div className="mt-6 pt-4 border-t border-[#0B1221]/10 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-[#0B1221]/50">
                      Renewal Date
                    </div>
                    <div className="text-xs font-bold text-[#0B1221] flex items-center space-x-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-[#0B1221]" />
                      <span>{svc.renewalDate}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-serif font-bold text-[#0B1221]">
                      {svc.price > 0 ? `${svc.currency || '₹'}${svc.price}` : 'Document'}
                    </div>
                    <div className="text-[10px] text-[#0B1221]/60">
                      {svc.billingCycle}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setSelectedService(svc)}
                      className="p-2 rounded-full hover:bg-[#0B1221]/10 text-[#0B1221]"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteService(svc.id)}
                      className="p-2 rounded-full hover:bg-rose-500/20 text-rose-700"
                      title="Delete Service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
