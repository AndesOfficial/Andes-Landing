import React, { useEffect, useRef, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { signInAnonymously } from 'firebase/auth';
import { FaTimes, FaRedo, FaArrowUp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { auth, functions } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { fetchAppConfig } from '../services/appConfigService';
import { useNavigate } from 'react-router-dom';
import logoIcon from '../assets/logo.jpg';

const QUICK_SUGGESTIONS = [
  'What are your Pune prices?',
  'What areas do you serve?',
  'How does pickup work?',
  'What can you clean?',
];

const looksSensitive = (text) => /\d{12,}/.test(String(text || '').replace(/[\s-]/g, ''));
const asksForPersonalSupport = (text) =>
  /\b(my\s+(order|orders|account|wallet|subscription|complaint|pickup|booking)|track(?:ing)?|cancel|reschedule|order\s+(?:status|history|details)|account\s+details|wallet|subscription|refund\s+status|previous\s+order)\b/i.test(text);

/**
 * Native Andes AI Concierge — Shreya (Rezonna), mirroring
 * `andes_now_user/lib/screen/ai_chat/ai_chat_screen.dart` (Build 203).
 * Shown to all visitors when `store_settings/config.ai_chat.enabled === true`.
 * Signed-out visitors can ask general questions; personalized order support
 * requires a signed-in customer with a verified phone number.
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
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const historyLoadedRef = useRef(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchAppConfig()
      .then((cfg) => setEnabled(Boolean(cfg?.aiChatEnabled)))
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    if (!open || !currentUser?.uid || historyLoadedRef.current) return;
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
  }, [open, currentUser?.uid]);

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

    const signedInUser = currentUser?.uid && auth.currentUser && !auth.currentUser.isAnonymous;
    if (!signedInUser && asksForPersonalSupport(text)) {
      if (presetText === null) setInput('');
      setNeedsSignIn(true);
      setMessages((prev) => [
        ...prev,
        { fromUser: true, text },
        { fromUser: false, text: 'I can help with general questions here. Please sign in to get support for your orders or account.' },
      ]);
      return;
    }

    if (looksSensitive(text)) {
      toast.warn("Please don't share card, Aadhaar, or bank account numbers in chat.");
      return;
    }

    if (presetText === null) setInput('');
    setMessages((prev) => [...prev, { fromUser: true, text }]);
    setSending(true);

    try {
      let fn;
      if (signedInUser) {
        fn = httpsCallable(functions, 'aiChatSend');
      } else {
        const guest = auth.currentUser?.isAnonymous
          ? auth.currentUser
          : (await signInAnonymously(auth)).user;
        if (!guest?.isAnonymous) throw new Error('Could not start a guest chat session. Please try again.');
        fn = httpsCallable(functions, 'aiChatGuestSend');
      }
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
      if (reason === 'OFF') {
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
              Andes AI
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
                  {handoff ? 'Connected to Pune care team' : 'Andes Pune concierge · Online'}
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
                    {currentUser?.uid
                      ? 'Your Andes concierge for Pune. Ask about your orders, doorstep rates, or scheduling a pickup.'
                      : 'Your Andes concierge for Pune. Ask about services, prices, or how doorstep pickup works.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] px-1">
                    Quick questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_SUGGESTIONS.map((q) => (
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
                {!currentUser?.uid && (
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-xs font-semibold text-[#0A6FD8] hover:text-[#0859B0] px-1"
                  >
                    Sign in for order and account support <span aria-hidden="true">→</span>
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

            {needsSignIn && !currentUser?.uid && (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="ml-1 text-xs font-semibold text-[#0A6FD8] hover:text-[#0859B0]"
              >
                Sign in to continue <span aria-hidden="true">→</span>
              </button>
            )}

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
                {currentUser?.uid
                  ? 'Powered by Andes AI · Please don’t share card or bank numbers'
                  : 'General support only · Sign in for order or account help'}
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default AiChatWidget;
