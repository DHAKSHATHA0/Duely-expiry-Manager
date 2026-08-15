import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ServiceCategory, BillingCycle, ReminderInterval } from '../../types';
import { scanDocumentWithOCR, calculateDocumentExpiryFromIssue } from '../../utils/ocrScanner';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Tv,
  Smartphone,
  FileCheck,
  Shield,
  CreditCard,
  Car,
  Zap,
  Code,
  GraduationCap,
  Bell,
  UploadCloud,
  ScanLine,
  Sparkles,
  FileText
} from 'lucide-react';

interface PrebuiltPreset {
  name: string;
  category: ServiceCategory;
  price: number;
  billingCycle: BillingCycle;
  defaultPlan?: string;
}

const PRESET_TEMPLATES: PrebuiltPreset[] = [
  { name: 'Aadhaar Card', category: 'Government Documents', price: 0, billingCycle: 'One-Time', defaultPlan: 'UIDAI Certificate (15 Yrs Validity)' },
  { name: 'Income Certificate', category: 'Government Documents', price: 0, billingCycle: 'One-Time', defaultPlan: 'Annual Income Cert (1 Yr Validity)' },
  { name: 'Indian Passport', category: 'Government Documents', price: 0, billingCycle: 'One-Time', defaultPlan: '36 Pages (10 Yrs Validity)' },
  { name: 'Driving License (DL)', category: 'Government Documents', price: 0, billingCycle: 'One-Time', defaultPlan: 'Permanent DL (20 Yrs Validity)' },
  { name: 'PAN Card', category: 'Government Documents', price: 0, billingCycle: 'One-Time', defaultPlan: 'Income Tax Identity (10 Yrs Validity)' },
  { name: 'Community Certificate', category: 'Government Documents', price: 0, billingCycle: 'One-Time', defaultPlan: 'Caste Certificate (10 Yrs Validity)' },
  { name: 'Vehicle Pollution (PUC)', category: 'Vehicle', price: 100, billingCycle: 'Half-Yearly', defaultPlan: 'Emission Cert (1 Yr Validity)' },
  { name: 'Vehicle Insurance Policy', category: 'Insurance', price: 3450, billingCycle: 'Yearly', defaultPlan: 'Comprehensive Cover (1 Yr Validity)' },
  { name: 'Netflix Premium', category: 'OTT', price: 649, billingCycle: 'Monthly', defaultPlan: '4K Ultra HD' },
  { name: 'Amazon Prime Video', category: 'OTT', price: 1499, billingCycle: 'Yearly', defaultPlan: 'Prime Annual' },
  { name: 'Spotify Premium', category: 'OTT', price: 119, billingCycle: 'Monthly', defaultPlan: 'Individual' },
  { name: 'Airtel Fiber Broadband', category: 'Utilities', price: 999, billingCycle: 'Monthly', defaultPlan: '200 Mbps Unlimited' },
  { name: 'Electricity Bill', category: 'Utilities', price: 1850, billingCycle: 'Monthly', defaultPlan: 'State Board' },
  { name: 'Microsoft 365 Family', category: 'Software', price: 6199, billingCycle: 'Yearly', defaultPlan: '6 Users + 6TB' },
  { name: 'ChatGPT Plus', category: 'Software', price: 1999, billingCycle: 'Monthly', defaultPlan: 'GPT-4o Access' },
];

export const AddServiceWizard: React.FC = () => {
  const { isAddWizardOpen, setIsAddWizardOpen, addService, selectedCategory } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [category, setCategory] = useState<ServiceCategory>(
    selectedCategory !== 'All' ? selectedCategory : 'Government Documents'
  );
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('');
  const [planName, setPlanName] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [currency, setCurrency] = useState('₹');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('Monthly');
  const [renewalDate, setRenewalDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 15); // Default 15 Years for Aadhaar / Govt Docs
    return d.toISOString().split('T')[0];
  });
  const [issueDate, setIssueDate] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderInterval, setReminderInterval] = useState<ReminderInterval>('1 Month Before');
  const [reminderChannels, setReminderChannels] = useState({
    push: true,
    email: true,
    sms: false,
    whatsapp: false
  });
  const [notes, setNotes] = useState('');

  // OCR state inside wizard
  const [isScanningOCR, setIsScanningOCR] = useState(false);
  const [ocrStatusMsg, setOcrStatusMsg] = useState('');
  const [ocrSuccess, setOcrSuccess] = useState(false);

  if (!isAddWizardOpen) return null;

  const categoriesList: { id: ServiceCategory; icon: React.FC<{ className?: string }> }[] = [
    { id: 'Government Documents', icon: FileCheck },
    { id: 'OTT', icon: Tv },
    { id: 'Recharge', icon: Smartphone },
    { id: 'Insurance', icon: Shield },
    { id: 'Finance', icon: CreditCard },
    { id: 'Vehicle', icon: Car },
    { id: 'Utilities', icon: Zap },
    { id: 'Software', icon: Code },
    { id: 'Education', icon: GraduationCap },
  ];

  const handleSelectPreset = (preset: PrebuiltPreset) => {
    setCategory(preset.category);
    setName(preset.name);
    setPrice(preset.price);
    setBillingCycle(preset.billingCycle);
    setPlanName(preset.defaultPlan || '');

    // Auto-calculate default validity expiry for presets
    const calculatedExp = calculateDocumentExpiryFromIssue(preset.name, new Date().toISOString().split('T')[0]);
    if (calculatedExp) {
      setRenewalDate(calculatedExp);
    }

    setStep(2);
  };

  const handleIssueDateChange = (newIssueDate: string) => {
    setIssueDate(newIssueDate);
    if (newIssueDate) {
      const calculatedExp = calculateDocumentExpiryFromIssue(name || category, newIssueDate);
      if (calculatedExp) {
        setRenewalDate(calculatedExp);
      }
    }
  };

  const handleFileUploadOCR = async (file: File) => {
    setIsScanningOCR(true);
    setOcrStatusMsg('Reading character patterns & expiry date...');

    const res = await scanDocumentWithOCR(file, (prog, msg) => setOcrStatusMsg(msg));

    let detectedName = name;
    if (res.documentType) {
      if (res.documentType.includes('Passport')) detectedName = 'Passport Renewal';
      else if (res.documentType.includes('License')) detectedName = 'Driving License';
      else if (res.documentType.includes('PAN')) detectedName = 'PAN Card';
      else if (res.documentType.includes('Aadhaar')) detectedName = 'Aadhaar Card';
      else if (res.documentType.includes('Income')) detectedName = 'Income Certificate';
      else detectedName = res.documentType;
      setName(detectedName);
    }

    if (res.documentNumber) setDocumentNumber(res.documentNumber);
    if (res.issueDate) {
      setIssueDate(res.issueDate);
      // Auto-calculate exact validity (e.g. Aadhaar = 15 yrs, Income Cert = 1 yr)
      const calculatedExp = calculateDocumentExpiryFromIssue(detectedName, res.issueDate);
      setRenewalDate(calculatedExp || res.expiryDate || '');
    } else if (res.expiryDate) {
      setRenewalDate(res.expiryDate);
    }

    if (res.name) setNotes(`Holder: ${res.name}`);

    setIsScanningOCR(false);
    setOcrSuccess(true);
  };

  const handleFinish = () => {
    if (!name || !renewalDate) return;

    addService({
      name,
      category,
      provider: provider || (category === 'Government Documents' ? 'Government Issuer' : name),
      planName,
      price: Number(price) || 0,
      currency,
      billingCycle: category === 'Government Documents' ? 'One-Time' : billingCycle,
      renewalDate,
      issueDate,
      documentNumber,
      reminderEnabled,
      reminderInterval,
      reminderChannels,
      notes
    });

    setIsAddWizardOpen(false);
    setStep(1);
    setName('');
    setOcrSuccess(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C1322]/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#F5F1E3] text-[#0C1322] w-full max-w-2xl rounded-4xl p-6 sm:p-8 shadow-2xl border border-[#D4AF37]/30 animate-fade-in relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={() => setIsAddWizardOpen(false)}
          className="absolute right-6 top-6 p-2 rounded-full bg-[#0C1322]/10 text-[#0C1322] hover:bg-[#0C1322]/20 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Wizard Step Indicator Header */}
        <div className="mb-6 border-b border-[#0C1322]/10 pb-4">
          <span className="text-[11px] font-sans uppercase font-bold text-[#0C1322]/60 tracking-wider">
            Step {step} of 3 — Service & Document Wizard
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0C1322]">
            {step === 1 && 'Choose Category & Preset'}
            {step === 2 && (category === 'Government Documents' ? 'Scan & Enter Document Expiry' : 'Fill Service Details')}
            {step === 3 && 'Configure Reminder Engine'}
          </h2>

          {/* Progress Bar */}
          <div className="w-full bg-[#0C1322]/10 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-[#0C1322] h-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: CATEGORY & PRESETS */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-3">
                1. Select Category
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
                {categoriesList.map(cat => {
                  const Icon = cat.icon;
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col items-start space-y-2 ${
                        isSelected
                          ? 'bg-[#0C1322] text-[#D4AF37] border-[#0C1322] shadow-lg scale-105'
                          : 'bg-[#0C1322]/5 text-[#0C1322] border-[#0C1322]/15 hover:bg-[#0C1322]/10'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-bold leading-tight">{cat.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-2">
                2. Quick Pick Popular Presets
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                {PRESET_TEMPLATES.filter(p => p.category === category).map((preset, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectPreset(preset)}
                    className="p-3 rounded-2xl bg-[#0C1322]/5 border border-[#0C1322]/10 hover:bg-[#0C1322] hover:text-[#D4AF37] transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold font-serif">{preset.name}</div>
                      <div className="text-[10px] opacity-75">{preset.defaultPlan}</div>
                    </div>
                    <div className="text-xs font-bold">
                      {preset.price > 0 ? `₹${preset.price}` : 'Doc'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3 bg-[#0C1322] text-[#D4AF37] font-semibold text-xs rounded-full flex items-center space-x-2"
              >
                <span>Continue to Details</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: FILL DETAILS (Includes OCR Scanner & Auto Validity Calculation) */}
        {step === 2 && (
          <div className="space-y-4">
            {/* Embedded OCR Document Scanner for Government Documents */}
            {category === 'Government Documents' && (
              <div className="p-4 rounded-3xl bg-[#0C1322] text-[#F5F1E3] space-y-3 mb-4">
                <div className="flex items-center space-x-2 text-[#D4AF37]">
                  <ScanLine className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    OCR Expiry Date Auto-Detection
                  </span>
                </div>
                <p className="text-xs text-[#8A95A5]">
                  Upload a photo of your Passport, DL, Aadhaar, PAN card, or Income Certificate. Expiry is auto-calculated based on official validity (Aadhaar = 15 yrs, Income Cert = 1 yr, Passport = 10 yrs, DL = 20 yrs).
                </p>

                <div className="border border-dashed border-[#232E42] hover:border-[#D4AF37] rounded-2xl p-4 text-center relative group bg-[#111A2C] transition-all">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUploadOCR(e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {isScanningOCR ? (
                    <div className="text-xs text-[#D4AF37] font-semibold animate-pulse">
                      {ocrStatusMsg || 'Reading document OCR text...'}
                    </div>
                  ) : ocrSuccess ? (
                    <div className="text-xs text-emerald-400 font-bold flex items-center justify-center space-x-1">
                      <Check className="w-4 h-4" />
                      <span>Document Scanned! Validity & Expiry Auto-Calculated below.</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2 text-xs text-[#8A95A5] group-hover:text-[#F5F1E3]">
                      <UploadCloud className="w-4 h-4 text-[#D4AF37]" />
                      <span>Click to upload document image for instant OCR detection</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                  Service / Document Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Passport, Aadhaar Card, Income Certificate"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (issueDate) {
                      const calculatedExp = calculateDocumentExpiryFromIssue(e.target.value, issueDate);
                      if (calculatedExp) setRenewalDate(calculatedExp);
                    }
                  }}
                  className="w-full px-4 py-3 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-sm focus:outline-none focus:border-[#0C1322]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                  Document / Policy Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 9876 5432 1098, Z9876543, DL-14201100123"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#0C1322]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                  Expiry / Renewal Date *
                </label>
                <input
                  type="date"
                  required
                  value={renewalDate}
                  onChange={(e) => setRenewalDate(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-sm font-semibold focus:outline-none focus:border-[#0C1322]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                  Issue Date (Optional)
                </label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => handleIssueDateChange(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-sm focus:outline-none focus:border-[#0C1322]"
                />
              </div>
            </div>

            {category !== 'Government Documents' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                    Plan / Description
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Premium 4K"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-sm focus:outline-none focus:border-[#0C1322]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                    Cost (Price)
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-sm focus:outline-none focus:border-[#0C1322]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                    Billing Cycle
                  </label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                    className="w-full px-4 py-3 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-sm focus:outline-none focus:border-[#0C1322]"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Half-Yearly">Half-Yearly</option>
                    <option value="Yearly">Yearly</option>
                    <option value="One-Time">One-Time</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-1">
                Notes / Reference
              </label>
              <textarea
                rows={2}
                placeholder="Add internal notes, holder names, or reference numbers..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#0C1322]/5 border border-[#0C1322]/15 rounded-2xl text-xs focus:outline-none focus:border-[#0C1322]"
              />
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 bg-[#0C1322]/10 text-[#0C1322] font-semibold text-xs rounded-full flex items-center space-x-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!name) return alert('Please enter a document/service name.');
                  setStep(3);
                }}
                className="px-6 py-3 bg-[#0C1322] text-[#D4AF37] font-semibold text-xs rounded-full flex items-center space-x-2"
              >
                <span>Setup Reminders</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: REMINDER ENGINE */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="p-4 rounded-3xl bg-[#0C1322] text-[#F5F1E3] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-[#D4AF37]" />
                  <span className="font-serif font-bold text-lg text-[#F5F1E3]">Reminder Status</span>
                </div>
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="w-5 h-5 accent-[#D4AF37] cursor-pointer"
                />
              </div>

              {reminderEnabled && (
                <div>
                  <label className="block text-xs uppercase font-semibold text-[#8A95A5] mb-2">
                    Select Interval Schedule
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        '1 Month Before',
                        '1 Week Before',
                        '3 Days Before',
                        '1 Day Before',
                        '1 Hour Before',
                        'Custom'
                      ] as ReminderInterval[]
                    ).map(interval => (
                      <button
                        key={interval}
                        type="button"
                        onClick={() => setReminderInterval(interval)}
                        className={`p-2.5 rounded-2xl text-xs font-semibold border transition-all ${
                          reminderInterval === interval
                            ? 'bg-[#D4AF37] text-[#0C1322] border-[#D4AF37]'
                            : 'bg-[#17233B] text-[#8A95A5] border-[#232E42] hover:text-[#F5F1E3]'
                        }`}
                      >
                        {interval}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0C1322]/80 mb-3">
                Notification Channels
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="p-3.5 rounded-2xl bg-[#0C1322]/5 border border-[#0C1322]/15 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-bold text-[#0C1322]">Push Notifications</span>
                  <input
                    type="checkbox"
                    checked={reminderChannels.push}
                    onChange={(e) => setReminderChannels({ ...reminderChannels, push: e.target.checked })}
                    className="w-4 h-4 accent-[#0C1322]"
                  />
                </label>

                <label className="p-3.5 rounded-2xl bg-[#0C1322]/5 border border-[#0C1322]/15 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-bold text-[#0C1322]">Email Alerts</span>
                  <input
                    type="checkbox"
                    checked={reminderChannels.email}
                    onChange={(e) => setReminderChannels({ ...reminderChannels, email: e.target.checked })}
                    className="w-4 h-4 accent-[#0C1322]"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-[#0C1322]/10 text-[#0C1322] font-semibold text-xs rounded-full flex items-center space-x-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleFinish}
                className="px-8 py-3.5 bg-[#0C1322] text-[#D4AF37] font-semibold text-sm rounded-full shadow-concierge hover:bg-[#131C30] flex items-center space-x-2"
              >
                <Check className="w-4 h-4" />
                <span>Save to Ledger</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
