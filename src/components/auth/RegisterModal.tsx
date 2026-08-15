import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft } from 'lucide-react';

interface RegisterModalProps {
  onSwitchToLogin: () => void;
  onRegisterSuccess: () => void;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({ onSwitchToLogin, onRegisterSuccess }) => {
  const { register, loginWithGoogle } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all required fields (Name, Email, Password).');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setError('');
    const success = await register(name, email, password, phone, addressLine, pincode, city, state, country);
    if (success) {
      onRegisterSuccess();
    } else {
      setError('Unable to create the account right now.');
    }
  };

  const handleGoogleSignIn = async () => {
    const success = await loginWithGoogle('signup');
    if (!success) {
      setError('Google sign-up is not available right now.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C1322]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#F5F1E3] text-[#0C1322] w-full max-w-md rounded-4xl p-6 sm:p-8 shadow-2xl border border-[#D4AF37]/30 animate-fade-in relative my-8 max-h-[92vh] overflow-y-auto">
        
        {/* Brand Logo Header */}
        <div className="text-center mb-6">
          <h1 className="font-serif text-3xl font-bold text-[#0C1322] tracking-wide">
            Duely
          </h1>
        </div>

        {/* Segmented Tab Switcher (Sign In vs Create Account) */}
        <div className="bg-[#EAE3D2] p-1 rounded-2xl flex items-center mb-6">
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="flex-1 py-2.5 text-xs font-bold text-[#0C1322]/70 hover:text-[#0C1322] rounded-xl transition-all text-center"
          >
            Sign in
          </button>
          <button
            type="button"
            className="flex-1 py-2.5 text-xs font-bold bg-[#0C1322] text-[#F5F1E3] rounded-xl shadow-md text-center"
          >
            Create account
          </button>
        </div>

        {/* Google Continue Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full py-3 px-4 bg-white border border-[#0C1322]/15 hover:border-[#0C1322]/40 text-[#0C1322] text-xs font-bold rounded-2xl flex items-center justify-center space-x-2.5 shadow-sm transition-all mb-5"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-6">
          <div className="border-t border-[#0C1322]/15 w-full" />
          <span className="bg-[#F5F1E3] px-3 text-[10px] uppercase font-bold text-[#0C1322]/50 absolute">
            OR
          </span>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 text-xs rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
              FULL NAME
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Naveen Kumar"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/40 focus:outline-none focus:border-[#0C1322]"
            />
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              required
              placeholder="abishek07412@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[#B0B8C4]/60 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/50 focus:outline-none focus:border-[#0C1322]"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
              PHONE NUMBER
            </label>
            <input
              type="text"
              placeholder="+91 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/40 focus:outline-none focus:border-[#0C1322]"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
              PASSWORD
            </label>
            <input
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#B0B8C4]/60 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/50 focus:outline-none focus:border-[#0C1322]"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
              CONFIRM PASSWORD
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/40 focus:outline-none focus:border-[#0C1322]"
            />
          </div>

          {/* Section Divider: ADDRESS DETAILS */}
          <div className="pt-2">
            <div className="border-t border-[#0C1322]/15 pt-3 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/80">
                ADDRESS DETAILS
              </span>
            </div>

            {/* Address Line */}
            <div className="mb-3">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
                ADDRESS LINE
              </label>
              <input
                type="text"
                placeholder="Street, Flat/House No."
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/40 focus:outline-none focus:border-[#0C1322]"
              />
            </div>

            {/* Grid: PINCODE & CITY */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
                  PINCODE
                </label>
                <input
                  type="text"
                  placeholder="560001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/40 focus:outline-none focus:border-[#0C1322]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
                  CITY
                </label>
                <input
                  type="text"
                  placeholder="Bengaluru"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/40 focus:outline-none focus:border-[#0C1322]"
                />
              </div>
            </div>

            {/* Grid: STATE & COUNTRY */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
                  STATE
                </label>
                <input
                  type="text"
                  placeholder="Karnataka"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] placeholder-[#0C1322]/40 focus:outline-none focus:border-[#0C1322]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0C1322]/70 mb-1">
                  COUNTRY
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 bg-[#EAE3D2]/70 border border-[#0C1322]/10 rounded-2xl text-xs text-[#0C1322] focus:outline-none focus:border-[#0C1322]"
                >
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                  <option value="UAE">UAE</option>
                  <option value="Singapore">Singapore</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 bg-[#D4AF37] text-[#0C1322] font-bold text-sm rounded-2xl shadow-gold-glow hover:bg-[#C29F2D] transition-all mt-6"
          >
            Create account
          </button>
        </form>
      </div>
    </div>
  );
};
