import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { 
  Sparkles, Send, Bot, User, TrendingDown, AlertCircle, 
  ShieldCheck, CheckCircle2, Mic, MicOff, Volume2, VolumeX, 
  Camera, Image, Paperclip, Plus, Loader2, FileText 
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  suggestions?: string[];
  imagePreview?: string;
  documentMetadata?: any;
}

export const AIAssistant: React.FC = () => {
  const { services, user, addService } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Voice Assistant States
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_1',
      sender: 'ai',
      text: `Hello ${user.name}! I am your Duely AI Voice & Vision Assistant. Ask me any doubt about the app, your next month renewal plans, smart savings, or attach a photo of any document/bill to analyze it!`,
      timestamp: 'Just now',
      suggestions: [
        'What are my next month plans?',
        'Suggest savings on my subscriptions',
        'Show my tracked documents',
        'How does document OCR work?'
      ]
    }
  ]);

  const renderFormattedText = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, lIdx) => {
      const tokens = line.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
      return (
        <React.Fragment key={lIdx}>
          {tokens.map((token, tIdx) => {
            if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
              return <strong key={tIdx} className="font-bold text-[#F5F1E3]">{token.slice(2, -2)}</strong>;
            }
            if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
              return <em key={tIdx} className="italic text-[#D4AF37]">{token.slice(1, -1)}</em>;
            }
            if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
              return <code key={tIdx} className="px-1.5 py-0.5 rounded bg-black/40 text-amber-300 font-mono text-[11px]">{token.slice(1, -1)}</code>;
            }
            return token;
          })}
          {lIdx < lines.length - 1 && <br />}
        </React.Fragment>
      );
    });
  };

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Speech Recognition Setup (Speech-to-Text)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputQuery(transcript);
        setIsListening(false);
        // Automatically send voice query
        handleSend(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        setIsListening(true);
        recognitionRef.current.start();
      } else {
        alert('Voice recognition is not supported in this browser. Please try Google Chrome or Microsoft Edge.');
      }
    }
  };

  // Text-to-Speech Setup
  const speakText = (msgId: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in your browser.');
      return;
    }

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean text for speech
    const cleanText = text.replace(/[*#`•]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleTrackInLedger = async (metadata: any) => {
    if (!metadata) return;
    const newServicePayload = {
      user_id: user.id,
      name: metadata.name || 'Scanned Document',
      category: (metadata.category as any) || 'Government Documents',
      provider: metadata.provider || 'Authority',
      planName: 'Standard',
      price: 0,
      currency: '₹',
      billingCycle: 'Yearly' as const,
      renewalDate: metadata.renewal_date || new Date().toISOString().split('T')[0],
      documentNumber: metadata.document_number,
      reminderEnabled: true,
      reminderInterval: '1 Month Before' as const,
      notes: `Added via AI Photo Vision Assistant for ${metadata.holder_name || 'user'}`
    };

    const res = await api.createService(newServicePayload);
    if (res) {
      addService({
        name: res.name,
        category: (res.category as any) || 'Government Documents',
        provider: res.provider,
        planName: res.planName,
        price: res.price,
        currency: res.currency,
        billingCycle: (res.billingCycle as any) || 'Yearly',
        renewalDate: res.renewalDate,
        documentNumber: res.documentNumber,
        reminderEnabled: res.reminderEnabled,
        reminderInterval: (res.reminderInterval as any) || '1 Month Before',
        reminderChannels: { push: true, email: true }
      });

      const confirmMsg: ChatMessage = {
        id: `msg_confirm_${Date.now()}`,
        sender: 'ai',
        text: `✅ **Successfully Added to Ledger!**\n\n"${res.name}" is now tracked in your account with automated expiration reminders.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, confirmMsg]);
    }
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() && !selectedFile) return;

    const currentFile = selectedFile;
    const currentPreview = filePreview;

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text: textToSend || (currentFile ? `Attached photo: ${currentFile.name}` : ''),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imagePreview: currentPreview || undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    clearSelectedFile();
    setIsLoading(true);

    try {
      if (currentFile) {
        const aiResponse = await api.sendAIChatImage(currentFile, textToSend);
        setIsLoading(false);

        if (aiResponse) {
          const aiReply: ChatMessage = {
            id: `msg_a_${Date.now()}`,
            sender: 'ai',
            text: aiResponse.answer,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            documentMetadata: aiResponse.document_metadata
          };
          setMessages(prev => [...prev, aiReply]);
          // Optionally speak reply
          speakText(aiReply.id, aiReply.text);
        } else {
          setMessages(prev => [...prev, {
            id: `msg_err_${Date.now()}`,
            sender: 'ai',
            text: 'Unable to analyze photo. Please verify backend connection.',
            timestamp: 'Just now'
          }]);
        }
      } else {
        const aiResponse = await api.sendAIChatMessage(textToSend);
        setIsLoading(false);

        if (aiResponse) {
          const aiReply: ChatMessage = {
            id: `msg_a_${Date.now()}`,
            sender: 'ai',
            text: aiResponse.answer,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestions: ['What are my next month plans?', 'Suggest savings on my subscriptions', 'Show my tracked documents']
          };
          setMessages(prev => [...prev, aiReply]);
        } else {
          setMessages(prev => [...prev, {
            id: `msg_err_${Date.now()}`,
            sender: 'ai',
            text: 'Unable to connect to AI server.',
            timestamp: 'Just now'
          }]);
        }
      }
    } catch (e) {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center space-x-2 text-[#D4AF37] mb-1">
          <Sparkles className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">AI Voice & Vision Assistant</span>
        </div>
        <h2 className="font-serif text-3xl font-bold text-[#F5F1E3]">
          Smart Expense & Renewal Concierge
        </h2>
        <p className="text-xs text-[#8A95A5] mt-1">
          Voice input, document photo analysis, next-month plan queries, and dynamic savings suggestions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Chat Container */}
        <div className="lg:col-span-2 navy-card p-6 flex flex-col h-[560px]">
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
                    className={`p-4 rounded-3xl text-xs leading-relaxed whitespace-pre-wrap relative ${
                      msg.sender === 'ai'
                        ? 'bg-[#152035] text-[#F5F1E3] border border-[#2A364F]'
                        : 'bg-[#D4AF37] text-[#0B1221] font-medium'
                    }`}
                  >
                    {/* User Image Preview */}
                    {msg.imagePreview && (
                      <div className="mb-3 rounded-2xl overflow-hidden border border-black/20">
                        <img src={msg.imagePreview} alt="Attached Document" className="max-h-44 object-cover w-full" />
                      </div>
                    )}

                    <div>{renderFormattedText(msg.text)}</div>

                    {/* Voice Output Speaker Button for AI Messages */}
                    {msg.sender === 'ai' && (
                      <button
                        onClick={() => speakText(msg.id, msg.text)}
                        title="Read Aloud"
                        className="mt-2 flex items-center space-x-1 text-[10px] font-bold text-[#D4AF37] hover:underline"
                      >
                        {speakingMsgId === msg.id ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5 animate-pulse text-amber-400" />
                            <span>Stop Speaking</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Listen Response</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* 1-Click Track in Ledger Button for Photo Metadata */}
                  {msg.documentMetadata && (
                    <div className="p-3 rounded-2xl bg-[#0B1221] border border-[#D4AF37]/40 flex items-center justify-between">
                      <div className="text-[11px] text-[#F5F1E3]">
                        <span className="font-bold text-[#D4AF37]">{msg.documentMetadata.name}</span>
                        <div className="text-[10px] text-[#8A95A5]">Due: {msg.documentMetadata.renewal_date}</div>
                      </div>
                      <button
                        onClick={() => handleTrackInLedger(msg.documentMetadata)}
                        className="gold-btn px-3 py-1.5 text-[11px] font-bold rounded-xl flex items-center space-x-1 text-[#0B1221]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Track in Ledger</span>
                      </button>
                    </div>
                  )}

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

            {isLoading && (
              <div className="flex items-center space-x-2 text-xs text-[#D4AF37]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AI Concierge is analyzing your request...</span>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* File Selected Tag Preview */}
          {selectedFile && (
            <div className="mb-2 p-2 bg-[#101A2E] rounded-2xl border border-[#D4AF37]/30 flex items-center justify-between text-xs text-[#F5F1E3]">
              <div className="flex items-center space-x-2 truncate">
                <FileText className="w-4 h-4 text-[#D4AF37]" />
                <span className="truncate">{selectedFile.name}</span>
              </div>
              <button onClick={clearSelectedFile} className="text-[#8A95A5] hover:text-red-400 font-bold text-sm px-2">
                ✕
              </button>
            </div>
          )}

          {/* Chat Input Bar */}
          <div className="pt-3 border-t border-[#2A364F] mt-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2"
            >
              {/* Photo Upload Icon */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Attach Document Photo"
                className="p-3 bg-[#101A2E] text-[#D4AF37] rounded-full border border-[#2A364F] hover:bg-[#2A364F] transition-all"
              >
                <Camera className="w-4 h-4" />
              </button>

              {/* Voice Microphone Icon */}
              <button
                type="button"
                onClick={toggleListening}
                title={isListening ? 'Stop Listening' : 'Speak to AI'}
                className={`p-3 rounded-full border transition-all ${
                  isListening
                    ? 'bg-red-500 text-white border-red-400 animate-pulse'
                    : 'bg-[#101A2E] text-[#D4AF37] border-[#2A364F] hover:bg-[#2A364F]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                placeholder={isListening ? 'Listening to voice...' : 'Ask AI about next month plans, savings, or attach a photo...'}
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                className="flex-1 px-4 py-3 bg-[#0B1221] text-[#F5F1E3] placeholder-[#8A95A5] text-xs rounded-full border border-[#2A364F] focus:outline-none focus:border-[#D4AF37]"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="gold-btn p-3 text-[#0B1221] font-bold rounded-full disabled:opacity-50"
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
                  Across {services.length} items in your database
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                <div className="font-bold text-amber-900 flex items-center space-x-1">
                  <AlertCircle className="w-4 h-4" />
                  <span>Next Month Outflow</span>
                </div>
                <p className="text-amber-950/80 leading-relaxed">
                  Ask AI <span className="font-bold">"What are my next month plans?"</span> for an automated cost breakdown.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
                <div className="font-bold text-emerald-900 flex items-center space-x-1">
                  <Camera className="w-4 h-4" />
                  <span>Photo Document Vision</span>
                </div>
                <p className="text-emerald-950/80 leading-relaxed">
                  Upload photos of Passport, DL, or Bills directly in chat to auto-extract and track.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

