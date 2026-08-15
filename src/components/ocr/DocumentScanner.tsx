import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { scanDocumentWithOCR } from '../../utils/ocrScanner';
import { OCRResult, ServiceCategory } from '../../types';
import {
  ScanLine,
  UploadCloud,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles,
  ArrowRight,
  Shield,
  CreditCard,
  FileText
} from 'lucide-react';

export const DocumentScanner: React.FC = () => {
  const { addService, setActiveTab } = useApp();

  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);

  // Editable fields extracted by OCR
  const [extractedType, setExtractedType] = useState('Passport');
  const [extractedNumber, setExtractedNumber] = useState('');
  const [extractedExpiry, setExtractedExpiry] = useState('');
  const [extractedName, setExtractedName] = useState('');

  const sampleDocuments = [
    {
      title: 'Indian Passport (Demo Scan)',
      type: 'Passport',
      number: 'Z9876543',
      expiry: '2034-11-15',
      name: 'VIKRAM SHARMA',
      img: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Driving License (Demo Scan)',
      type: 'Driving License',
      number: 'DL-042021009988',
      expiry: '2038-06-20',
      name: 'ALEX VANCE',
      img: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Vehicle Insurance Policy',
      type: 'Vehicle Insurance',
      number: 'POL-8877665544',
      expiry: '2027-10-31',
      name: 'CAR COVER POLICY',
      img: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const handleFileUpload = async (uploadedFile: File) => {
    setFile(uploadedFile);
    setImagePreview(URL.createObjectURL(uploadedFile));
    await runOCR(uploadedFile);
  };

  const handleSampleSelect = async (sample: typeof sampleDocuments[0]) => {
    setImagePreview(sample.img);
    const mockText = `DOCUMENT TYPE: ${sample.type}\nDOC NO: ${sample.number}\nEXPIRY DATE: ${sample.expiry}\nNAME: ${sample.name}`;
    await runOCR(mockText);
  };

  const runOCR = async (input: File | string) => {
    setIsScanning(true);
    setProgress(10);
    setStatusMsg('Initializing Tesseract OCR Engine...');

    const result = await scanDocumentWithOCR(input, (prog, msg) => {
      setProgress(prog);
      setStatusMsg(msg);
    });

    setOcrResult(result);
    setExtractedType(result.documentType || 'Government Certificate');
    setExtractedNumber(result.documentNumber || '');
    setExtractedExpiry(result.expiryDate || new Date().toISOString().split('T')[0]);
    setExtractedName(result.name || '');
    setIsScanning(false);
  };

  const handleSaveDocumentService = () => {
    if (!extractedExpiry) return alert('Expiry date is required.');

    let category: ServiceCategory = 'Government Documents';
    if (extractedType.includes('Insurance')) category = 'Insurance';
    else if (extractedType.includes('Pollution') || extractedType.includes('RC')) category = 'Vehicle';

    addService({
      name: `${extractedType} (${extractedName || 'Personal'})`,
      category,
      provider: 'Official Issuer',
      planName: extractedType,
      price: 0,
      currency: '₹',
      billingCycle: 'One-Time',
      renewalDate: extractedExpiry,
      documentNumber: extractedNumber,
      reminderEnabled: true,
      reminderInterval: '1 Month Before',
      reminderChannels: { push: true, email: true },
      notes: `Extracted automatically via Duely OCR Vision. Doc ID: ${extractedNumber}`
    });

    alert('Document added to your ledger! Reminder engine active.');
    setActiveTab('services');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-[#D4AF37] mb-1">
          <Sparkles className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">AI OCR Vision Scanner</span>
        </div>
        <h2 className="font-serif text-3xl font-bold text-[#F5F1E3]">
          Smart Document Expiry Detection
        </h2>
        <p className="text-xs text-[#8A95A5] mt-1 max-w-2xl">
          Upload any Passport, Driving License, Aadhaar, PAN Card, Vehicle Insurance PDF/Image, or Pollution Certificate. Duely's OCR reads the expiry dates automatically — zero manual typing required.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Upload Drag & Drop Area */}
        <div className="cream-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#0B1221] mb-4">
              Upload Document Image
            </h3>

            <div className="border-2 border-dashed border-[#0B1221]/20 hover:border-[#0B1221] rounded-3xl p-8 text-center transition-all bg-[#0B1221]/5 hover:bg-[#0B1221]/10 relative group">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />

              {imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={imagePreview}
                    alt="Document preview"
                    className="max-h-48 mx-auto rounded-2xl shadow-md border border-[#0B1221]/20 object-cover"
                  />
                  <p className="text-xs font-semibold text-[#0B1221]">
                    Click or drop another file to replace
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-14 h-14 bg-[#0B1221] text-[#D4AF37] rounded-3xl mx-auto flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-7 h-7" />
                  </div>
                  <h4 className="font-serif font-bold text-lg text-[#0B1221]">
                    Drag & Drop Document Image Here
                  </h4>
                  <p className="text-xs text-[#0B1221]/70">
                    Supports JPG, PNG, WEBP, PDF (Passport, DL, Aadhaar, Insurance, PAN)
                  </p>
                </div>
              )}
            </div>

            {/* Quick Demo Sample Picker */}
            <div className="mt-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1221]/80 mb-2">
                Or Try Sample Demo Scans:
              </label>
              <div className="space-y-2">
                {sampleDocuments.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSampleSelect(sample)}
                    className="w-full p-3 rounded-2xl bg-[#0B1221]/5 hover:bg-[#0B1221] hover:text-[#D4AF37] text-left transition-all flex items-center justify-between text-xs font-semibold border border-[#0B1221]/10"
                  >
                    <span>{sample.title}</span>
                    <ScanLine className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: OCR Scanner Progress & Extracted Results */}
        <div className="navy-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-[#2A364F] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#F5F1E3] flex items-center space-x-2">
                <FileCheck className="w-5 h-5 text-[#D4AF37]" />
                <span>Extracted Document Meta</span>
              </h3>
              {ocrResult && (
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Confidence: {Math.round(ocrResult.confidence * 100)}%
                </span>
              )}
            </div>

            {isScanning ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="space-y-1">
                  <h4 className="font-serif text-lg font-bold text-[#F5F1E3]">{statusMsg}</h4>
                  <p className="text-xs text-[#8A95A5]">Reading character patterns and expiry dates...</p>
                </div>
                <div className="w-full bg-[#152035] h-2 rounded-full overflow-hidden max-w-xs mx-auto">
                  <div
                    className="bg-[#D4AF37] h-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : !ocrResult ? (
              <div className="py-16 text-center text-xs text-[#8A95A5] italic">
                Upload a document or choose a sample scan to view AI OCR extracted expiry date and ID numbers.
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#8A95A5] mb-1">
                    Detected Document Type
                  </label>
                  <input
                    type="text"
                    value={extractedType}
                    onChange={(e) => setExtractedType(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#0B1221] border border-[#2A364F] text-[#F5F1E3] text-xs font-bold rounded-2xl focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#8A95A5] mb-1">
                      Document / Policy No.
                    </label>
                    <input
                      type="text"
                      value={extractedNumber}
                      onChange={(e) => setExtractedNumber(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#0B1221] border border-[#2A364F] text-[#D4AF37] font-mono text-xs font-bold rounded-2xl focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#8A95A5] mb-1">
                      Detected Expiry Date *
                    </label>
                    <input
                      type="date"
                      value={extractedExpiry}
                      onChange={(e) => setExtractedExpiry(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#0B1221] border border-[#2A364F] text-[#F5F1E3] text-xs font-bold rounded-2xl focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#8A95A5] mb-1">
                    Holder Name
                  </label>
                  <input
                    type="text"
                    value={extractedName}
                    onChange={(e) => setExtractedName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#0B1221] border border-[#2A364F] text-[#F5F1E3] text-xs font-bold rounded-2xl focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Raw OCR snippet view */}
                <div className="p-3 rounded-2xl bg-[#0B1221] border border-[#2A364F]">
                  <span className="text-[10px] uppercase font-bold text-[#8A95A5] block mb-1">
                    Raw OCR Text Extract
                  </span>
                  <pre className="text-[10px] text-[#F5F1E3]/80 font-mono whitespace-pre-wrap max-h-24 overflow-y-auto">
                    {ocrResult.text}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {ocrResult && !isScanning && (
            <div className="pt-6 border-t border-[#2A364F] mt-4">
              <button
                onClick={handleSaveDocumentService}
                className="w-full py-3.5 bg-[#D4AF37] text-[#0B1221] font-bold text-xs rounded-full shadow-gold-glow hover:bg-[#C29F2D] flex items-center justify-center space-x-2 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Auto-Create Service & Set Reminder</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
