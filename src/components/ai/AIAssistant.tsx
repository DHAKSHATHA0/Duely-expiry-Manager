import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, Send, Bot, User, TrendingDown, AlertCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  suggestions?: string[];
}

export const AIAssistant: React.FC = () => {
  const { services, user } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_1',
      sender: 'ai',
      text: `Hello ${user.name}! I am your Duely AI Renewal Assistant. I continuously analyze your ${services.length} tracked items, document expiries, and subscription expenses. Ask me anything about your upcoming renewals!`,
      timestamp: 'Just now',
      suggestions: [
        'What renewals are due next month?',
        'Show smart savings suggestions',
        'Check my vehicle insurance status',
        'Calculate my total annual spend'
      ]
    }
  ]);

  const handleSend = (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    if (!queryText) setInputQuery('');

    // Generate AI response based on real service data
    setTimeout(() => {
      const aiReply = generateAIResponse(textToSend.toLowerCase());
      setMessages([...newMessages, aiReply]);
    }, 600);
  };

  const generateAIResponse = (query: string): ChatMessage => {
    const totalSpend = services.reduce((acc, curr) => acc + curr.price, 0);

    if (query.includes('due') || query.includes('next month') || query.includes('upcoming')) {
      const dueSoon = services.filter(s => s.status === 'Expiring Soon' || s.status === 'Active').slice(0, 4);
      if (dueSoon.length === 0) {
        return {
          id: `msg_a_${Date.now()}`,
          sender: 'ai',
          text: 'You have no renewals due in the next month. All documents and policies are up to date!',
          timestamp: 'Just now'
        };
      }

      const listStr = dueSoon.map(s => `• ${s.name} (${s.category}) - Due: ${s.renewalDate}`).join('\n');
      return {
        id: `msg_a_${Date.now()}`,
        sender: 'ai',
        text: `Here are your upcoming renewals for the next 30 days:\n\n${listStr}\n\nWould you like me to set a priority push reminder for any of these?`,
        timestamp: 'Just now'
      };
    }

    if (query.includes('saving') || query.includes('spend') || query.includes('cost') || query.includes('annual')) {
      return {
        id: `msg_a_${Date.now()}`,
        sender: 'ai',
        text: `Smart Expense Analysis Results:\n\n1. Current Recurring Commitment: ₹${totalSpend.toLocaleString()} across ${services.length} items.\n2. Potential Savings Detected: Switching bundled OTT subscriptions or reviewing vehicle insurance deductibles could save you up to ₹2,400 annually.\n3. Zero Lapsed Insurance Fees: By keeping reminders on, you've avoided potential late renewal penalties!`,
        timestamp: 'Just now'
      };
    }

    if (query.includes('insurance') || query.includes('vehicle') || query.includes('car') || query.includes('bike')) {
      const vehicleItems = services.filter(s => s.category === 'Insurance' || s.category === 'Vehicle');
      if (vehicleItems.length === 0) {
        return {
          id: `msg_a_${Date.now()}`,
          sender: 'ai',
          text: 'No vehicle insurance policies or pollution certificates found in your ledger. Use the OCR Scanner to scan your RC book or insurance policy PDF to track them instantly!',
          timestamp: 'Just now'
        };
      }

      const str = vehicleItems.map(v => `• ${v.name}: Valid till ${v.renewalDate} (ID: ${v.documentNumber || 'N/A'})`).join('\n');
      return {
        id: `msg_a_${Date.now()}`,
        sender: 'ai',
        text: `Your tracked Vehicle & Policy records:\n\n${str}`,
        timestamp: 'Just now'
      };
    }

    return {
      id: `msg_a_${Date.now()}`,
      sender: 'ai',
      text: `I'm tracking ${services.length} active services in your ledger. You can ask me about upcoming expiry dates, category breakdowns, or document OCR extraction details!`,
      timestamp: 'Just now',
      suggestions: ['What renewals are due next month?', 'Show smart savings suggestions']
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center space-x-2 text-[#D4AF37] mb-1">
          <Sparkles className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">AI Concierge Assistant</span>
        </div>
        <h2 className="font-serif text-3xl font-bold text-[#F5F1E3]">
          Smart Expense & Renewal Assistant
        </h2>
        <p className="text-xs text-[#8A95A5] mt-1">
          Ask questions, get expense analysis, and optimize your recurring subscriptions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Chat Container */}
        <div className="lg:col-span-2 navy-card p-6 flex flex-col h-[520px]">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-2xl flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                    msg.sender === 'ai'
                      ? 'bg-[#D4AF37] text-[#0B1221]'
                      : 'bg-[#F5F1E3] text-[#0B1221]'
                  }`}
                >
                  {msg.sender === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div className="max-w-md space-y-2">
                  <div
                    className={`p-4 rounded-3xl text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.sender === 'ai'
                        ? 'bg-[#152035] text-[#F5F1E3] border border-[#2A364F]'
                        : 'bg-[#D4AF37] text-[#0B1221] font-medium'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.suggestions && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.suggestions.map((sug, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSend(sug)}
                          className="text-[11px] px-3 py-1.5 rounded-full bg-[#101A2E] text-[#D4AF37] border border-[#D4AF37]/30 hover:bg-[#D4AF37] hover:text-[#0B1221] transition-all"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Chat Input */}
          <div className="pt-4 border-t border-[#2A364F] mt-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                placeholder="Ask AI about your renewals, documents, or cost optimization..."
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                className="flex-1 px-4 py-3 bg-[#0B1221] text-[#F5F1E3] placeholder-[#8A95A5] text-xs rounded-full border border-[#2A364F] focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                className="gold-btn p-3 text-[#0B1221] font-bold rounded-full"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right: Smart Expense Analysis Highlights Card */}
        <div className="cream-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-[#0B1221] mb-3">
              <TrendingDown className="w-5 h-5 text-emerald-800" />
              <h3 className="font-serif font-bold text-xl text-[#0B1221]">
                Smart Expense Analysis
              </h3>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#0B1221]/5 border border-[#0B1221]/10">
                <div className="text-[10px] uppercase font-bold text-[#0B1221]/60">
                  Total Active Spend
                </div>
                <div className="font-serif text-2xl font-bold text-[#0B1221]">
                  ₹{services.reduce((acc, c) => acc + c.price, 0).toLocaleString()}
                </div>
                <div className="text-[11px] text-[#0B1221]/70 mt-0.5">
                  Across {services.length} items in your ledger
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                <div className="font-bold text-amber-900 flex items-center space-x-1">
                  <AlertCircle className="w-4 h-4" />
                  <span>Optimization Tip</span>
                </div>
                <p className="text-amber-950/80 leading-relaxed">
                  Consolidating individual streaming plans into family bundles can save up to ₹400/month.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
                <div className="font-bold text-emerald-900 flex items-center space-x-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Late Fee Protection</span>
                </div>
                <p className="text-emerald-950/80 leading-relaxed">
                  Duely automated push reminders active for all policy dates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
