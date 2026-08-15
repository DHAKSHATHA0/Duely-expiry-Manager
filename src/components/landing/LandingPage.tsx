import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  Link,
  Bell,
  CheckCircle2,
  Lock,
  ArrowRight,
  Tv,
  Smartphone,
  FileCheck,
  Shield,
  CreditCard,
  Car,
  Zap,
  Code,
  GraduationCap,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface LandingPageProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onEnterDashboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenLogin,
  onOpenRegister,
  onEnterDashboard
}) => {
  const { services, isAuthenticated } = useApp();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const trackedCategories = [
    { name: 'OTT & Streaming', icon: Tv, desc: 'Netflix, Prime, Spotify, YouTube' },
    { name: 'Mobile & Broadband', icon: Smartphone, desc: 'Airtel, Jio, Wi-Fi, SIM' },
    { name: 'Government Docs', icon: FileCheck, desc: 'Passport, Driving License, Aadhaar, PAN' },
    { name: 'Insurance Policies', icon: Shield, desc: 'Health, Vehicle, Life, Travel' },
    { name: 'Finance & EMIs', icon: CreditCard, desc: 'Credit Card Bills, SIP, Loans' },
    { name: 'Vehicle & Taxes', icon: Car, desc: 'Pollution (PUC), Road Tax, RC Renewal' },
    { name: 'Utilities & Bills', icon: Zap, desc: 'Electricity, Water, Gas, DTH' },
    { name: 'Software Licenses', icon: Code, desc: 'Microsoft 365, Adobe, ChatGPT, Figma' },
    { name: 'Education & Fees', icon: GraduationCap, desc: 'Tuition Fees, Exam Registration' },
  ];

  return (
    <div className="min-h-screen bg-[#0C1322] text-[#F5F1E3] font-sans selection:bg-[#D4AF37] selection:text-[#0C1322]">
      {/* 1. Header Navigation Bar (Matches Image 1 Header) */}
      <header className="sticky top-0 z-40 bg-[#0C1322]/90 backdrop-blur-md border-b border-[#232E42] px-6 lg:px-12 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-9 h-9 rounded-xl bg-[#D4AF37] text-[#0C1322] flex items-center justify-center font-serif font-bold text-xl shadow-gold-glow">
            D
          </div>
          <span className="font-serif text-2xl font-bold text-[#F5F1E3] tracking-wide">
            Duely
          </span>
        </div>

        {/* Links & CTA Buttons */}
        <div className="flex items-center space-x-6">
          <nav className="hidden md:flex items-center space-x-6 text-sm text-[#8A95A5]">
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#F5F1E3] transition-colors"
            >
              How it works
            </button>
            <button
              onClick={() => scrollToSection('what-we-track')}
              className="hover:text-[#F5F1E3] transition-colors"
            >
              What we track
            </button>
          </nav>

          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenLogin}
              className="px-5 py-2.5 rounded-full border border-[#232E42] text-[#F5F1E3] hover:border-[#D4AF37] hover:text-[#D4AF37] text-xs font-semibold transition-all"
            >
              Sign in
            </button>

            <button
              onClick={onOpenRegister}
              className="gold-btn px-5 py-2.5 text-xs font-bold"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section (Matches Image 1 Exact Layout & Typography) */}
      <section className="relative px-6 lg:px-12 py-12 lg:py-20 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Hero Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Eyebrow Label */}
          <div className="flex items-center space-x-2">
            <span className="w-8 h-[2px] bg-[#D4AF37]" />
            <span className="eyebrow">AUTONOMOUS RENEWAL CONCIERGE</span>
          </div>

          {/* Headline with Instrument Serif Italic Accent */}
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] text-[#F5F1E3] tracking-tight">
            Never remember <br />
            another{' '}
            <span className="font-editorial italic font-normal text-[#D4AF37]">
              renewal
            </span>{' '}
            again.
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-[#8A95A5] leading-relaxed max-w-xl">
            Duely watches only the bills you choose — subscriptions, broadband, insurance, EMIs, vehicle service, and government renewals — and pays them the way you decide, never on its own terms.
          </p>

          {/* Hero Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
            <button
              onClick={onOpenRegister}
              className="gold-btn px-8 py-4 text-sm font-bold text-center shadow-gold-glow"
            >
              Create your account
            </button>

            <button
              onClick={() => scrollToSection('how-it-works')}
              className="px-8 py-4 rounded-full border border-[#232E42] text-[#F5F1E3] hover:border-[#D4AF37] text-sm font-medium text-center transition-all bg-[#131C30]/50"
            >
              See how it works
            </button>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[#8A95A5]">
            <div className="flex items-center space-x-2">
              <span className="text-base">🔒</span>
              <span>You choose what's tracked</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-base">👋</span>
              <span>Nothing pays without your rule</span>
            </div>
          </div>
        </div>

        {/* Hero Right Column: Floating Cream Card Preview (Matches Image 1 Right Ledger Card) */}
        <div className="lg:col-span-5">
          <div className="cream-card p-6 sm:p-8 relative shadow-2xl transition-transform hover:scale-[1.02] duration-300 border border-[#D4AF37]/20">
            {/* Ledger Card Header */}
            <div className="flex items-center justify-between border-b border-[#0C1322]/10 pb-4 mb-5">
              <h3 className="font-serif text-2xl font-bold text-[#0C1322]">
                This week
              </h3>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#0C1322]/60 block">
                  DUELY LEDGER
                </span>
                <span className="text-xs font-bold text-rose-700">
                  4 upcoming
                </span>
              </div>
            </div>

            {/* Item 1: Netflix */}
            <div className="space-y-3.5">
              <div className="p-3.5 rounded-2xl bg-[#0C1322]/5 flex items-center justify-between text-xs hover:bg-[#0C1322]/10 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0C1322]/10 flex items-center justify-center text-lg">
                    🎬
                  </div>
                  <div>
                    <div className="font-serif font-bold text-sm text-[#0C1322]">Netflix</div>
                    <div className="text-[11px] text-[#0C1322]/70">
                      Due in 3 days · <span className="font-medium">Autopay on</span>
                    </div>
                  </div>
                </div>
                <div className="font-serif font-bold text-base text-[#0C1322]">₹649</div>
              </div>

              {/* Item 2: Airtel Broadband */}
              <div className="p-3.5 rounded-2xl bg-[#0C1322]/5 flex items-center justify-between text-xs hover:bg-[#0C1322]/10 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0C1322]/10 flex items-center justify-center text-lg">
                    📶
                  </div>
                  <div>
                    <div className="font-serif font-bold text-sm text-[#0C1322]">Airtel Broadband</div>
                    <div className="text-[11px] text-amber-800 font-medium">
                      Cheaper plan found · <span className="underline font-bold">Review</span>
                    </div>
                  </div>
                </div>
                <div className="font-serif font-bold text-base text-[#0C1322]">₹1,499</div>
              </div>

              {/* Item 3: ICICI Lombard */}
              <div className="p-3.5 rounded-2xl bg-[#0C1322]/5 flex items-center justify-between text-xs hover:bg-[#0C1322]/10 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0C1322]/10 flex items-center justify-center text-lg">
                    🛡️
                  </div>
                  <div>
                    <div className="font-serif font-bold text-sm text-[#0C1322]">ICICI Lombard</div>
                    <div className="text-[11px] text-[#0C1322]/70">
                      Due in 9 days · Notify only
                    </div>
                  </div>
                </div>
                <div className="font-serif font-bold text-base text-[#0C1322]">₹6,500</div>
              </div>

              {/* Item 4: Passport renewal */}
              <div className="p-3.5 rounded-2xl bg-[#0C1322]/5 flex items-center justify-between text-xs hover:bg-[#0C1322]/10 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0C1322]/10 flex items-center justify-center text-lg">
                    🛂
                  </div>
                  <div>
                    <div className="font-serif font-bold text-sm text-[#0C1322]">Passport renewal</div>
                    <div className="text-[11px] text-[#0C1322]/70">
                      Due in 29 days
                    </div>
                  </div>
                </div>
                <div className="font-serif font-bold text-base text-[#0C1322]">₹2,000</div>
              </div>
            </div>

            {/* Quick Action inside Preview */}
            <button
              onClick={onOpenRegister}
              className="w-full mt-6 py-3 bg-[#0C1322] text-[#D4AF37] font-semibold text-xs rounded-full hover:bg-[#131C30] transition-colors flex items-center justify-center space-x-2"
            >
              <span>Explore Live Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Section: How Duely Works (Matches Image 2 Exact Content & Card Design) */}
      <section id="how-it-works" className="px-6 lg:px-12 py-16 max-w-7xl mx-auto border-t border-[#232E42]">
        <div className="max-w-3xl space-y-4 mb-12">
          {/* Eyebrow Label */}
          <div className="flex items-center space-x-2">
            <span className="w-8 h-[2px] bg-[#D4AF37]" />
            <span className="eyebrow">HOW DUELY WORKS</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#F5F1E3] leading-tight">
            You pick what to track. Duely does the watching.
          </h2>

          <p className="text-base text-[#8A95A5] leading-relaxed">
            Nothing is monitored unless you turn it on, and nothing gets paid unless you say so — one rule at a time.
          </p>
        </div>

        {/* 3 Feature Cards (Matches Image 2 Card Layout) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="navy-card p-8 space-y-4 hover:border-[#D4AF37]/50 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-[#0C1322] text-[#D4AF37] flex items-center justify-center border border-[#232E42] text-xl group-hover:scale-110 transition-transform">
              🧩
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#F5F1E3]">
              Choose your services
            </h3>
            <p className="text-xs text-[#8A95A5] leading-relaxed">
              Pick only the categories you want followed — OTT, broadband, insurance, EMI, vehicle service, or government renewals. Nothing else is touched.
            </p>
          </div>

          {/* Card 2 */}
          <div className="navy-card p-8 space-y-4 hover:border-[#D4AF37]/50 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-[#0C1322] text-[#D4AF37] flex items-center justify-center border border-[#232E42] text-xl group-hover:scale-110 transition-transform">
              🔗
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#F5F1E3]">
              Connect the right way, per service
            </h3>
            <p className="text-xs text-[#8A95A5] leading-relaxed">
              Each category links differently — email for subscriptions, SMS for vehicle service, a document upload for your passport. You approve each one, step by step.
            </p>
          </div>

          {/* Card 3 */}
          <div className="navy-card p-8 space-y-4 hover:border-[#D4AF37]/50 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-[#0C1322] text-[#D4AF37] flex items-center justify-center border border-[#232E42] text-xl group-hover:scale-110 transition-transform">
              🔔
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#F5F1E3]">
              Get a reminder, or let it run
            </h3>
            <p className="text-xs text-[#8A95A5] leading-relaxed">
              By default, Duely just reminds you before something's due. Flip on autopay for a category when you're ready to trust it.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Section: What We Track */}
      <section id="what-we-track" className="px-6 lg:px-12 py-16 max-w-7xl mx-auto border-t border-[#232E42]">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="eyebrow">EXPANSIVE CATEGORY SUPPORT</span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#F5F1E3]">
            Track Every Recurring Service From One Place
          </h2>
          <p className="text-xs text-[#8A95A5]">
            No more scattered emails, SMS alerts, or lost document certificates.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trackedCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                onClick={onOpenRegister}
                className="p-5 rounded-3xl bg-[#131C30] border border-[#232E42] hover:border-[#D4AF37] cursor-pointer transition-all flex items-start space-x-4 group"
              >
                <div className="p-3 rounded-2xl bg-[#0C1322] text-[#D4AF37] border border-[#232E42] group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base text-[#F5F1E3]">{cat.name}</h4>
                  <p className="text-xs text-[#8A95A5] mt-1">{cat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="border-t border-[#232E42] px-6 lg:px-12 py-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-[#8A95A5]">
        <div className="flex items-center space-x-3 mb-4 sm:mb-0">
          <div className="w-6 h-6 rounded-lg bg-[#D4AF37] text-[#0C1322] flex items-center justify-center font-serif font-bold text-xs">
            D
          </div>
          <span className="font-serif font-bold text-[#F5F1E3]">Duely Concierge</span>
          <span>© 2026 Duely Inc. All rights reserved.</span>
        </div>

        <div className="flex items-center space-x-6">
          <button onClick={onOpenLogin} className="hover:text-[#F5F1E3]">Sign In</button>
          <button onClick={onOpenRegister} className="hover:text-[#F5F1E3]">Register</button>
          <button onClick={onEnterDashboard} className="hover:text-[#D4AF37]">Enter Dashboard</button>
        </div>
      </footer>
    </div>
  );
};
