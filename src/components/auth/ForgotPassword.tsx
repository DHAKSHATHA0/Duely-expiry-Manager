import React, { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface ForgotPasswordProps {
  onBackToLogin: () => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B1221]/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#F5F1E3] text-[#0B1221] w-full max-w-md rounded-4xl p-8 shadow-2xl border border-[#D4AF37]/30 animate-fade-in relative">
        <button
          onClick={onBackToLogin}
          className="flex items-center space-x-1.5 text-xs text-[#0B1221]/70 hover:text-[#0B1221] mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Sign In</span>
        </button>

        <div className="text-center mb-6">
          <h2 className="font-serif text-3xl font-bold text-[#0B1221]">Reset Password</h2>
          <p className="text-xs text-[#0B1221]/70 mt-1 font-sans">
            Enter your registered email address to receive password instructions.
          </p>
        </div>

        {submitted ? (
          <div className="text-center p-6 bg-[#0B1221]/10 rounded-3xl space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#0B1221] mx-auto" />
            <h4 className="font-serif font-bold text-lg text-[#0B1221]">Instructions Sent!</h4>
            <p className="text-xs text-[#0B1221]/80 leading-relaxed">
              We have dispatched a password reset link to <strong>{email}</strong>. Check your inbox and follow the instructions.
            </p>
            <button
              onClick={onBackToLogin}
              className="mt-4 px-6 py-2.5 bg-[#0B1221] text-[#D4AF37] font-semibold text-xs rounded-full"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1221]/80 mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B1221]/50" />
                <input
                  type="email"
                  required
                  placeholder="alex.vance@duely.app"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-[#0B1221]/5 border border-[#0B1221]/15 rounded-full text-sm text-[#0B1221] placeholder-[#0B1221]/40 focus:outline-none focus:border-[#0B1221]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-[#0B1221] text-[#D4AF37] font-semibold text-sm rounded-full shadow-concierge hover:bg-[#152035] transition-all"
            >
              Send Reset Link
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
