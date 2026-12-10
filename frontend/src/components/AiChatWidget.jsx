import React, { useEffect, useRef, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { FaTimes, FaRedo, FaArrowUp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { functions } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { fetchAppConfig } from '../services/appConfigService';
import { useNavigate } from 'react-router-dom';
import logoIcon from '../assets/logo.jpg';

const GUEST_QUICK_SUGGESTIONS = [
  'What are your Pune prices?',
  'What areas do you serve?',
  'How does pickup work?',
  'What can you clean?',
];

const SIGNED_IN_QUICK_SUGGESTIONS = [
  'Where is my order?',
  'What are your Pune prices?',
  'Book a doorstep pickup',
  'I need help with an order',
];

const looksSensitive = (text) => /\d{12,}/.test(String(text || '').replace(/[\s-]/g, ''));

const asksForPersonalSupport = (text) =>
  /\b(my\s+(order|orders|account|wallet|subscription|complaint|pickup|booking)|track(?:ing)?|cancel|reschedule|order\s+(?:status|history|details)|account\s+details|wallet|subscription|refund\s+status|previous\s+order)\b/i.test(
    text
  );

/**
 * Instant, zero-cost guest responder for logged-out visitors.
 * Rezonna's live AI session API requires a verified customer phone number, so
 * logged-out visitors get immediate Pune answers here without creating
 * anonymous Firebase Auth sessions or triggering billable Cloud Functions.
 */
const buildGuestReply = (rawText) => {
  const q = String(rawText || '').toLowerCase();

  if (asksForPersonalSupport(q)) {
    return {
      text: 'I can help with general Pune laundry questions here. Sign in with your mobile number to track your live orders, view OTPs, or chat with full Andes AI support.',
      action: { label: 'Sign in for order help →', to: '/login' },
    };
  }

  if (/\b(price|prices|rate|rates|cost|charge|charges|kg|kilo|how much|tariff)\b/.test(q)) {
    return {
      text: 'Live Pune store rates:\n• Wash & Fold: ₹59/kg\n• Wash & Iron: ₹89/kg\n• Steam Iron: ₹10/piece\n• Dry Cleaning: from ₹49/piece (Blazers ₹249, Sarees ₹149)\n• Shoe Care: from ₹199/pair\n\nMinimum order & free pickup/drop is ₹149+.',
      action: { label: 'View full rate card →', to: '/services' },
    };
  }

  if (/\b(area|areas|pune|pincode|pin code|location|serve|kothrud|karve|warje|chandani|erandwane|deccan|shivaji|model colony|gokhale|sb road|fc road|jm road|university|bavdhan|wakad|baner|viman|hinjewadi)\b/.test(q)) {
    return {
      text: 'We currently serve Kothrud, Karve Nagar, Warje, Chandani Chowk, Erandwane, Deccan, Shivajinagar, Model Colony, Gokhale Nagar, SB Road, FC Road, JM Road, Pune University Area, and Bavdhan. If your area isn’t listed yet, feel free to explore our services or try a nearby location.',
      action: { label: 'Browse services →', to: '/services' },
    };
  }

  if (/\b(pickup|pick up|how|work|works|otp|slot|time|turnaround|instant|4\s*h|24\s*h|deliver|delivery)\b/.test(q)) {
    return {
      text: 'How Andes works:\n1. Book a 3-hour slot (Standard 24h or 4h Andes Instant).\n2. Hand over your bag at the door with your private 6-digit pickup OTP.\n3. Every order is washed separately in RO water and returned folded or steam-pressed with a delivery OTP.',
      action: { label: 'Schedule a pickup →', to: '/services' },
    };
  }

  if (/\b(clean|service|services|dry\s*clean|shoe|sneaker|curtain|blanket|blazer|saree|lehenga|iron|steam|wash)\b/.test(q)) {
    return {
      text: 'We handle Wash & Fold, Wash & Iron, Steam Press, Dry Cleaning (blazers, sarees, lehengas, suits, everyday wear), Shoe & Bag Care, and Home & Curtains (bedsheets, quilts, curtains). Every order is washed in its own separate drum.',
      action: { label: 'Explore all services →', to: '/services' },
    };
  }

  if (/\b(damage|assured|guarantee|safe|stain|rewash|re-wash|mix|separate)\b/.test(q)) {
    return {
      text: 'Every order is covered by Andes Assured: 100% separate RO-water drums (never mixed), 5-point store inspection, free 24-hour re-wash on missed stains, and up to 10× garment damage cover.',
      action: { label: 'Read Andes Assured →', to: '/andes-assured' },
    };
  }

  if (/\b(call|phone|contact|whatsapp|support|number|talk|human|agent|hour|hours|open|timing|time)\b/.test(q)) {
    return {
      text: 'Shreya AI is available 24/7 on chat and voice (+91 86260 76578). Our Pune operations team is active daily from 8:00 AM to 10:00 PM for live pickups, deliveries, and order support.',
      action: { label: 'Call +91 86260 76578', href: 'tel:+918626076578' },
    };
  }

  return {
    text: 'I can help with Pune prices, serviceable areas, 24h Standard vs 4h Instant pickup, dry cleaning, and Andes Assured care. For personalized live AI chat or order help, sign in with your mobile number.',
    action: { label: 'Sign in for live AI chat →', to: '/login' },
  };
};

/**
 * Native Andes AI Concierge — Shreya (Rezonna), mirroring
 * `andes_now_user/lib/screen/ai_chat/ai_chat_screen.dart` (Build 203).
 * Shown to all visitors when `store_settings/config.ai_chat.enabled === true`.
 * Signed-out visitors get instant zero-cost general Pune support; signed-in
 * customers get live Rezonna AI chat with order and account context.
 */
const AiChatWidget = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [handoff, setHandoff] = useState(false);
  const [blockedMsg, setBlockedMsg] = useState('');
  const historyLoadedRef = useRef(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const isSignedIn = Boolean(currentUser?.uid && !currentUser?.isAnonymous);
  const quickSuggestions = isSignedIn ? SIGNED_IN_QUICK_SUGGESTIONS : GUEST_QUICK_SUGGESTIONS;

  useEffect(() => {
    fetchAppConfig()
      .then((cfg) => setEnabled(Boolean(cfg?.aiChatEnabled)))
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    if (!open || !isSignedIn || historyLoadedRef.current) return;
    historyLoadedRef.current = true;
    setLoadingHistory(true);
    const fn = httpsCallable(functions, 'aiChatHistory');
    fn()
      .then((res) => {
        const data = res?.data || {};
        setHandoff(data.handoff === true);
        const list = Array.isArray(data.messages) ? data.messages : [];
        setMessages(
          list
            .filter((m) => m && String(m.text || '').trim())
            .map((m) => ({ fromUser: m.role === 'user', text: String(m.text).trim() }))
        );
      })
      .catch(() => {
        // Chat still works without prior history
      })
      .finally(() => setLoadingHistory(false));
  }, [open, isSignedIn]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      const t = window.setTimeout(() => inputRef.current?.focus(), 180);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [messages, open, sending]);

  // Close with Escape key for native desktop feel
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!enabled) return null;

  const sendMessage = async (presetText = null) => {
    const text = String(presetText ?? input).trim();
    if (!text || sending) return;

    if (looksSensitive(text)) {
      toast.warn("Please don't share card, Aadhaar, or bank account numbers in chat.");
      return;
    }

    if (presetText === null) setInput('');

    // Logged-out visitors: instant zero-cost Pune concierge (no anonymous auth, no Cloud Function cost)
    if (!isSignedIn) {
      const reply = buildGuestReply(text);
      setMessages((prev) => [
        ...prev,
        { fromUser: true, text },
        { fromUser: false, text: reply.text, action: reply.action },
      ]);
      return;
    }

    // Signed-in customers: live Rezonna AI session with verified phone identity
    setMessages((prev) => [...prev, { fromUser: true, text }]);
    setSending(true);

    try {
      const fn = httpsCallable(functions, 'aiChatSend');
      const res = await fn({ text });
      const data = res?.data || {};
      const bubbles = (Array.isArray(data.bubbles) ? data.bubbles : [])
        .map((b) => String(b || '').trim())
        .filter(Boolean);

      setMessages((prev) => [
        ...prev,
        ...bubbles.map((b) => ({ fromUser: false, text: b })),
      ]);
      if (data.handoff === true) setHandoff(true);
    } catch (err) {
      const reason = err?.details?.reason || '';
      const msg = err?.message || "Couldn't get a reply right now. Please try again.";
      if (reason === 'NO_PHONE' || reason === 'OFF') {
        setMessages((prev) => prev.slice(0, -1));
        setBlockedMsg(msg);
      } else {
        setMessages((prev) => {
          const next = [...prev];
          if (next.length > 0) next[next.length - 1] = { ...next[next.length - 1], failed: true };
          return next;
        });
      }
    } finally {
      setSending(false);
    }
  };

  const handleRetry = (idx) => {
    const failed = messages[idx];
    if (!failed) return;
    setMessages((prev) => prev.filter((_, i) => i !== idx));
    sendMessage(failed.text);
  };

  return (
    <>
      {/* Native Editorial Floating Pill Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Chat with Shreya, Andes AI concierge"
          className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-[105] group inline-flex items-center gap-2.5 h-12 pl-2 pr-4 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white ring-1 ring-white/15 shadow-[0_14px_36px_rgba(8,27,51,0.32)] transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
        >
          <span className="relative w-8 h-8 rounded-full bg-white flex items-center justify-center p-1 shrink-0 shadow-xs">
            <img src={logoIcon} alt="" className="w-full h-full object-contain rounded-full" />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#081B33] group-hover:ring-[#0A6FD8] transition-colors" />
          </span>
          <span className="flex flex-col items-start leading-none">
            <span className="font-display font-bold text-[13px] tracking-[-0.01em]">Ask Shreya</span>
            <span className="text-[10px] text-slate-300 group-hover:text-blue-100 mt-0.5 font-medium">
              24/7 AI
            </span>
          </span>
        </button>
      )}

      {/* Native Editorial Concierge Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Chat with Shreya"
          className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 sm:w-[392px] h-[560px] max-h-[82dvh] z-[125] bg-white rounded-[1.75rem] border border-[#E5E1D8] shadow-[0_28px_70px_-14px_rgba(8,27,51,0.34)] flex flex-col overflow-hidden font-sans"
        >
          {/* Deep Ink Editorial Header */}
          <div className="relative bg-[#07172C] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0 overflow-hidden">
            <div
              className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-35 blur-2xl"
              style={{ background: 'radial-gradient(circle, #0A6FD8 0%, transparent 70%)' }}
            />
            <div className="relative z-10 flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-2xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow-sm">
                <img src={logoIcon} alt="Andes" className="w-full h-full object-contain" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#07172C]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-display font-bold text-[15px] tracking-[-0.02em] leading-tight truncate">
                    Shreya
                  </p>
                  <span className="px-1.5 py-0.5 rounded-md bg-white/10 border border-white/15 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#7CC4FF]">
                    AI
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate mt-0.5">
                  {handoff ? 'Pune ops team (8 AM – 10 PM)' : '24/7 AI · Pune ops 8 AM – 10 PM'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Shreya chat"
              className="relative z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/90 hover:text-white flex items-center justify-center transition-colors shrink-0"
            >
              <FaTimes size={12} />
            </button>
          </div>

          {/* Warm Alabaster Conversation Surface */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F6F4EF] catalog-scroll">
            {loadingHistory && (
              <div className="flex items-center justify-center gap-2 py-6 text-xs font-medium text-[#526071]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8] animate-pulse" />
                <span>Loading your conversation...</span>
              </div>
            )}

            {!loadingHistory && messages.length === 0 && !blockedMsg && (
              <div className="space-y-3.5 pt-1">
                <div className="bg-white rounded-2xl rounded-tl-md border border-[#E5E1D8] px-4 py-3.5 shadow-[0_2px_10px_rgba(8,27,51,0.03)]">
                  <p className="font-display text-xs font-bold text-[#0A6FD8] mb-1">
                    Hi, I&apos;m Shreya
                  </p>
                  <p className="text-[13.5px] text-[#081B33] leading-relaxed">
                    {isSignedIn
                      ? 'Your Andes concierge for Pune. Ask about your orders, doorstep rates, or scheduling a pickup.'
                      : 'Your Andes concierge for Pune. Ask about services, prices, or how doorstep pickup works.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] px-1">
                    Quick questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickSuggestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="px-3 py-1.5 rounded-full bg-white hover:bg-[#081B33] border border-[#E5E1D8] hover:border-[#081B33] text-xs font-semibold text-[#081B33] hover:text-white transition-colors shadow-2xs"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                {!isSignedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate('/login');
                    }}
                    className="text-xs font-semibold text-[#0A6FD8] hover:text-[#0859B0] px-1"
                  >
                    Sign in for live order &amp; account support <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            )}

            {blockedMsg && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200/90 p-4 text-xs text-amber-950 leading-relaxed">
                {blockedMsg}
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.fromUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                    m.fromUser
                      ? 'bg-[#081B33] text-white rounded-br-md shadow-xs'
                      : 'bg-white text-[#081B33] border border-[#E5E1D8] rounded-bl-md shadow-[0_2px_8px_rgba(8,27,51,0.03)]'
                  }`}
                >
                  {m.text}
                </div>

                {m.action && (
                  m.action.href ? (
                    <a
                      href={m.action.href}
                      className="mt-1.5 ml-1 inline-flex items-center px-3 py-1.5 rounded-full bg-white border border-[#E5E1D8] hover:border-[#0A6FD8] text-xs font-semibold text-[#0A6FD8] transition-colors shadow-2xs"
                    >
                      {m.action.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(m.action.to);
                      }}
                      className="mt-1.5 ml-1 inline-flex items-center px-3 py-1.5 rounded-full bg-white border border-[#E5E1D8] hover:border-[#0A6FD8] text-xs font-semibold text-[#0A6FD8] transition-colors shadow-2xs"
                    >
                      {m.action.label}
                    </button>
                  )
                )}

                {m.failed && (
                  <button
                    type="button"
                    onClick={() => handleRetry(idx)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline px-1"
                  >
                    <FaRedo size={9} /> Retry sending
                  </button>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="bg-white border border-[#E5E1D8] rounded-2xl rounded-bl-md px-4 py-3 inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(8,27,51,0.03)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8]/70 animate-bounce [animation-delay:-0.25s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8]/70 animate-bounce [animation-delay:-0.12s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8]/70 animate-bounce" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Native Pill Composer */}
          {!blockedMsg && (
            <div className="p-3 bg-white border-t border-[#E5E1D8] shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex items-center gap-2 bg-[#F6F4EF] border border-[#E5E1D8] focus-within:bg-white focus-within:border-[#0A6FD8] focus-within:ring-4 focus-within:ring-[#0A6FD8]/10 rounded-full pl-4 pr-1.5 py-1.5 transition-all"
              >
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={1000}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Shreya anything..."
                  className="flex-1 bg-transparent text-[16px] sm:text-sm text-[#081B33] placeholder:text-slate-400 outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="w-8 h-8 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition-colors"
                >
                  <FaArrowUp size={11} />
                </button>
              </form>
              <p className="text-[10px] text-center text-slate-400 mt-1.5">
                {isSignedIn
                  ? 'Powered by Andes AI · Please don’t share card or bank numbers'
                  : 'General Pune support · Sign in for live order & account help'}
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default AiChatWidget;
