"use client";

import { useState, useRef, useEffect } from "react";
import { X, Send, Bot, ChevronDown, Sparkles, ClipboardList, RotateCcw, CheckCircle2 } from "lucide-react";
import apiClient from "@/services/apiClient";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  options?: string[];
}

const FORM_OPTION_TEXT = "📝 Fill Free Admission Guidance Form";

const DEFAULT_SUGGESTIONS = [
  "Top Engineering Colleges in Dehradun",
  "What is the average placement package?",
  "How to apply for 2026 Admissions?",
  "Are scholarships available?",
  FORM_OPTION_TEXT
];

function renderFormattedMessage(text: string) {
  if (!text) return null;

  const lines = text.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />;

        // Parse **bold** parts
        const parts = line.split(/(\*\*.*?\*\*)/g);
        const renderedLine = parts.map((part, pIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={pIdx} className="font-bold text-foreground">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        // Bullet list detection
        if (line.trim().startsWith("•") || line.trim().startsWith("-") || line.trim().startsWith("*")) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="text-purple-600 font-bold shrink-0">•</span>
              <span className="flex-1">{renderedLine}</span>
            </div>
          );
        }

        // Numbered list detection (e.g. "1. ")
        const numMatch = line.match(/^(\d+\.)\s*(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="text-purple-600 font-bold shrink-0">{numMatch[1]}</span>
              <span className="flex-1">{renderedLine}</span>
            </div>
          );
        }

        return <p key={idx} className="m-0 leading-relaxed">{renderedLine}</p>;
      })}
    </div>
  );
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPromptBanner, setShowPromptBanner] = useState(true);
  const [step, setStep] = useState<"chat" | "lead">("chat");
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: "", email: "", phone: "", course: "" });
  const [leadSuccess, setLeadSuccess] = useState(false);

  const initialMessage: Message = {
    id: "welcome-1",
    sender: "bot",
    text: "Hi! 👋 Welcome to **CollegeLauncher AI**.\n\nHow can I help you find your dream college today? You can ask any question or choose from the popular options below:",
    options: DEFAULT_SUGGESTIONS
  };

  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setShowPromptBanner(false);
    }
  }, [messages, isOpen, isTyping, step]);

  const restartChat = () => {
    setMessages([initialMessage]);
    setStep("chat");
    setLeadSuccess(false);
    setInput("");
  };

  const handleSend = async (userText: string) => {
    if (!userText || !userText.trim()) return;
    const cleanText = userText.trim();

    // Check if user clicked form button or asked to apply
    if (cleanText === FORM_OPTION_TEXT || cleanText.toLowerCase().includes("fill free admission") || cleanText.toLowerCase().includes("open form")) {
      setStep("lead");
      const userMsg: Message = { id: Date.now().toString(), sender: "user", text: cleanText };
      const botMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        sender: "bot", 
        text: "Please fill out the quick **Admission Guidance Form** below to connect directly with our senior counselor:" 
      };
      setMessages(prev => [...prev, userMsg, botMsg]);
      setInput("");
      return;
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: cleanText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await apiClient.post("/public/chat", { message: cleanText });
      const data = res?.data?.data || {};
      const botReply = data.reply || "Thank you for reaching out! Our expert counselor will assist you with detailed college options.";
      const botSuggestions = Array.isArray(data.suggestions) && data.suggestions.length > 0
        ? data.suggestions.filter((s: string) => s.toLowerCase() !== cleanText.toLowerCase())
        : DEFAULT_SUGGESTIONS.filter((s: string) => s.toLowerCase() !== cleanText.toLowerCase());

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "bot",
          text: botReply,
          options: botSuggestions.length > 0 ? botSuggestions : [FORM_OPTION_TEXT, "Top Engineering Colleges in Dehradun", "Are scholarships available?"]
        }
      ]);

      if (data.action === "open_lead_form") {
        setStep("lead");
      }
    } catch (err) {
      // Graceful offline fallback
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "bot",
          text: "I can help you with college cutoffs, fee structures, scholarships, and 2026 admissions!\n\nPlease fill our free guidance form or choose a topic below to connect directly with our admissions counselor:",
          options: DEFAULT_SUGGESTIONS
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTyping(true);

    try {
      await apiClient.post("/public/leads", {
        name: leadForm.name,
        email: leadForm.email,
        phone: leadForm.phone,
        courseInterest: leadForm.course,
        source: "website_ai_chatbot",
        message: `Captured via College Launcher AI Chatbot (Course: ${leadForm.course || 'Not specified'})`,
      });

      setLeadCaptured(true);
      setLeadSuccess(true);
      setStep("chat");
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "bot",
          text: `🎉 **Thank you, ${leadForm.name}!**\n\nYour details have been successfully received. Our senior education counselor will contact you shortly on **${leadForm.phone}** with tailored college options, fee concessions, and admission support.\n\nIs there anything else you would like to explore?`,
          options: [
            "Top Engineering Colleges in Dehradun",
            "What is the average placement package?",
            "Are scholarships available?",
            "How to apply for 2026 Admissions?"
          ]
        },
      ]);
    } catch (error) {
      setStep("lead");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Prompt Banner */}
      {!isOpen && showPromptBanner && (
        <div className="fixed bottom-44 right-6 z-[9997] flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="relative bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 text-white p-3.5 rounded-2xl shadow-[0_4px_25px_rgba(124,58,237,0.4)] max-w-[220px] flex flex-col gap-1 border border-purple-400/30">
            <button
              onClick={(e) => { e.stopPropagation(); setShowPromptBanner(false); }}
              aria-label="Dismiss message"
              className="absolute -top-1.5 -right-1.5 bg-slate-900/80 text-white rounded-full p-0.5 hover:bg-slate-900 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <p className="text-xs font-bold leading-tight flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse shrink-0" />
              Get Instant Answer & Free Admission Guidance
            </p>
            <button
              onClick={() => setIsOpen(true)}
              className="mt-1 text-[11px] font-bold bg-white text-purple-700 hover:bg-purple-50 px-2.5 py-1 rounded-full w-fit shadow-sm transition-transform hover:scale-105 active:scale-95"
            >
              Ask / Fill Form →
            </button>
          </div>
        </div>
      )}

      {/* Floating Gradient Button */}
      <div className="fixed bottom-24 right-6 z-[9998] flex items-center justify-center pointer-events-auto">
        {!isOpen && (
          <>
            <div className="absolute -inset-4 rounded-full bg-purple-500/25 animate-ping pointer-events-none" style={{ animationDuration: '3s' }} />
            <div className="absolute -inset-3 rounded-full bg-indigo-500/20 animate-pulse pointer-events-none" />
            <div className="absolute -inset-6 rounded-full bg-purple-400/15 blur-md pointer-events-none" />
          </>
        )}

        <button
          onClick={() => setIsOpen(prev => !prev)}
          className="relative flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95 shadow-[0_8px_30px_rgba(124,58,237,0.45)] bg-transparent border-0 p-0 focus:outline-none cursor-pointer"
          aria-label="Open College Launcher AI Chat"
        >
          {isOpen ? (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-purple-700 via-indigo-600 to-blue-600 text-white shadow-xl">
              <X className="h-6 w-6" />
            </div>
          ) : (
            <div className="relative h-14 w-14 drop-shadow-lg transition-transform duration-300 hover:rotate-3">
              <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <defs>
                  <linearGradient id="clBotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="45%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                  <linearGradient id="clEyeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#1D4ED8" />
                  </linearGradient>
                </defs>

                <path
                  d="M 32 6 C 17.64 6 6 17.64 6 32 C 6 38.6 8.4 44.5 12.3 49.1 L 8 58 L 18.3 54.4 C 22.4 56.7 27 58 32 58 C 46.36 58 58 46.36 58 32 C 58 17.64 46.36 6 32 6 Z"
                  fill="url(#clBotGrad)"
                />

                <circle cx="32" cy="30" r="15.5" fill="white" />
                <circle cx="25.5" cy="30" r="3.3" fill="url(#clEyeGrad)" />
                <circle cx="38.5" cy="30" r="3.3" fill="url(#clEyeGrad)" />

                <circle cx="48" cy="48" r="8" fill="white" />
                <circle cx="48" cy="48" r="5.8" fill="#22C55E" />
              </svg>
            </div>
          )}
        </button>
      </div>

      {/* Chat Modal Window */}
      <div
        className={`fixed bottom-24 right-6 z-[9999] flex w-[90vw] sm:w-[380px] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-2xl transition-all duration-300 origin-bottom-right ${isOpen ? "scale-100 opacity-100 pointer-events-auto" : "scale-90 opacity-0 pointer-events-none"}`}
        style={{ height: 530, maxHeight: "85vh" }}
      >
        {/* Gradient Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 px-4 py-3 text-white shadow-md select-none">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30">
              <Bot className="h-5 w-5 text-white" />
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 border border-white" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-wide flex items-center gap-1.5">
                College Launcher AI <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              </h3>
              <p className="text-[10px] text-purple-100 font-medium">Online • Instant College Assistance</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={restartChat}
              className="p-1.5 text-white/80 hover:bg-white/20 hover:text-white rounded-full transition-colors"
              title="Restart Chat"
              aria-label="Restart chat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setStep(step === "lead" ? "chat" : "lead")}
              className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                step === "lead" 
                  ? "bg-white text-purple-700 border-white shadow-sm" 
                  : "bg-white/20 hover:bg-white/30 text-white border-white/30"
              }`}
              title="Open Admission Form"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>{step === "lead" ? "Chat" : "Form"}</span>
            </button>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Minimize chatbot"
              className="rounded-full p-1.5 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4 custom-scrollbar">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex w-full ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed break-words whitespace-pre-line ${
                  msg.sender === "user"
                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-br-sm shadow-sm font-medium"
                    : "bg-white text-slate-800 border border-slate-200 shadow-sm rounded-bl-sm"
                }`}
              >
                {msg.sender === "bot" ? renderFormattedMessage(msg.text) : msg.text}

                {msg.options && msg.sender === "bot" && (
                  <div className="mt-3 flex flex-col gap-1.5 pt-1 border-t border-slate-100">
                    {msg.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(opt)}
                        className={`text-left text-[11px] font-semibold rounded-lg px-3 py-2 transition-all flex items-center justify-between group active:scale-[0.98] ${
                          opt === FORM_OPTION_TEXT
                            ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-95 shadow-sm font-bold"
                            : "text-purple-700 bg-purple-50/80 hover:bg-purple-100 border border-purple-100 hover:border-purple-200"
                        }`}
                      >
                        <span className="truncate pr-2">{opt}</span>
                        <span className="group-hover:translate-x-0.5 transition-transform text-purple-500 font-bold shrink-0">→</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex w-full justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-4 py-3 border border-slate-200 shadow-sm">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-500" style={{ animationDelay: "0ms" }} />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-500" style={{ animationDelay: "150ms" }} />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-500" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          {/* Dedicated Lead Guidance Form */}
          {step === "lead" && !isTyping && (
            <div className="w-full bg-white p-4 rounded-xl border border-purple-200 shadow-md mt-2 space-y-3 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-purple-100 pb-2">
                <p className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-600" /> Free Admission Guidance Form
                </p>
                <button
                  type="button"
                  onClick={() => setStep("chat")}
                  className="text-[10px] text-purple-600 hover:underline font-semibold"
                >
                  Back to chat
                </button>
              </div>

              {leadSuccess ? (
                <div className="py-4 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto animate-in zoom-in" />
                  <p className="text-xs font-bold text-slate-800">Enquiry Submitted Successfully!</p>
                  <p className="text-[11px] text-slate-500">Our senior counselor will contact you soon.</p>
                  <button
                    type="button"
                    onClick={() => setStep("chat")}
                    className="mt-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 px-4 py-1.5 rounded-full"
                  >
                    Continue Chat
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-2.5">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Full Name *</label>
                    <input
                      required
                      type="text"
                      placeholder="Enter your full name"
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500 bg-slate-50 text-slate-800"
                      value={leadForm.name}
                      onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Email Address *</label>
                    <input
                      required
                      type="email"
                      placeholder="name@example.com"
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500 bg-slate-50 text-slate-800"
                      value={leadForm.email}
                      onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Mobile Number *</label>
                    <input
                      required
                      type="tel"
                      pattern="[0-9]{10}"
                      placeholder="10-digit mobile number"
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500 bg-slate-50 text-slate-800"
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Interested Course *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. B.Tech / MBA / MBBS / BCA"
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500 bg-slate-50 text-slate-800"
                      value={leadForm.course}
                      onChange={(e) => setLeadForm({ ...leadForm, course: e.target.value })}
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={isTyping} 
                    className="w-full bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs py-2.5 rounded-lg shadow-sm transition-all active:scale-95"
                  >
                    Submit & Connect With Counselor
                  </button>
                </form>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center gap-2 border-t border-purple-100 bg-white p-3"
        >
          <input
            type="text"
            placeholder="Ask College Launcher AI..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-full bg-slate-100 px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 border border-transparent text-slate-800"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-700 to-indigo-600 text-white disabled:opacity-40 transition-transform active:scale-95 shadow-sm shrink-0"
            aria-label="Send message"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </>
  );
}
