import React from 'react';
import { useApp } from '../../context/AppContext';
import { calculateDaysRemaining } from '../../utils/reminderEngine';
import { X, Calendar, Shield, CreditCard, Clock, Bell, Trash2, CheckCircle2, FileText } from 'lucide-react';

export const ServiceDetailModal: React.FC = () => {
  const { selectedService, setSelectedService, deleteService } = useApp();

  if (!selectedService) return null;

  const daysLeft = calculateDaysRemaining(selectedService.renewalDate);
  const isExpired = daysLeft < 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#0B1221]/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#F5F1E3] text-[#0B1221] w-full max-w-lg rounded-4xl p-8 shadow-2xl border border-[#D4AF37]/30 animate-fade-in relative">
        <button
          onClick={() => setSelectedService(null)}
          className="absolute right-6 top-6 p-2 rounded-full bg-[#0B1221]/10 text-[#0B1221] hover:bg-[#0B1221]/20 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <span className="px-3 py-1 bg-[#0B1221] text-[#D4AF37] text-xs font-bold font-sans uppercase rounded-full">
            {selectedService.category}
          </span>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              isExpired ? 'bg-rose-500/20 text-rose-800' : 'bg-emerald-500/20 text-emerald-900'
            }`}
          >
            {isExpired ? `Expired (${Math.abs(daysLeft)}d ago)` : `In ${daysLeft} Days`}
          </span>
        </div>

        <h2 className="font-serif text-3xl font-bold text-[#0B1221] mb-1">
          {selectedService.name}
        </h2>
        {selectedService.provider && (
          <p className="text-xs text-[#0B1221]/70 mb-6 font-medium">
            Provider: {selectedService.provider}
          </p>
        )}

        <div className="space-y-4 bg-[#0B1221]/5 p-5 rounded-3xl border border-[#0B1221]/10 mb-6">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#0B1221]/60 font-semibold uppercase">Plan Name</span>
            <span className="font-bold text-[#0B1221]">{selectedService.planName || 'Standard'}</span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-[#0B1221]/60 font-semibold uppercase">Renewal Date</span>
            <span className="font-bold text-[#0B1221] font-mono">{selectedService.renewalDate}</span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-[#0B1221]/60 font-semibold uppercase">Cost / Billing</span>
            <span className="font-bold text-[#0B1221]">
              {selectedService.price > 0 ? `${selectedService.currency}${selectedService.price} (${selectedService.billingCycle})` : 'Free / Document'}
            </span>
          </div>

          {selectedService.documentNumber && (
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#0B1221]/60 font-semibold uppercase">Document Number</span>
              <span className="font-bold font-mono text-[#0B1221]">{selectedService.documentNumber}</span>
            </div>
          )}

          <div className="flex justify-between items-center text-xs pt-2 border-t border-[#0B1221]/10">
            <span className="text-[#0B1221]/60 font-semibold uppercase">Reminder Schedule</span>
            <span className="font-bold text-[#0B1221]">{selectedService.reminderInterval}</span>
          </div>
        </div>

        {selectedService.notes && (
          <div className="mb-6 p-4 rounded-2xl bg-[#0B1221]/5 text-xs text-[#0B1221]/80">
            <span className="font-bold block mb-1">Notes:</span>
            {selectedService.notes}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              deleteService(selectedService.id);
              setSelectedService(null);
            }}
            className="px-4 py-2.5 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 font-bold text-xs rounded-full flex items-center space-x-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Service</span>
          </button>

          <button
            onClick={() => setSelectedService(null)}
            className="px-6 py-2.5 bg-[#0B1221] text-[#D4AF37] font-semibold text-xs rounded-full"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
