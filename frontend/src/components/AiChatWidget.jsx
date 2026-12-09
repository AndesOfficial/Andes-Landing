import React, { useEffect, useRef, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { FaTimes, FaPaperPlane, FaRedo, FaRobot } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { functions } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { fetchAppConfig } from '../services/appConfigService';

const QUICK_SUGGESTIONS = [
  'Where is my order?',
  'What are your prices?',
  'Book a pickup',
  'I have a complaint',
];

const looksSensitive = (text) => /\d{12,}/.test(String(text || '').replace(/[\s-]/g, ''));

/**
 * In-app chat with Shreya, Andes' AI assistant (Rezonna), mirroring
 * `andes_now_user/lib/screen/ai_chat/ai_chat_screen.dart` (Build 203).
 * Hidden until `store_settings/config.ai_chat.enabled === true` and user is signed in.
 */
const AiChatWidget = () => {
  const { currentUser } = useAuth();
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
    }
  }, [messages, open, sending]);

  if (!enabled || !currentUser?.uid) return null;

  const sendMessage = async (presetText = null) => {
    const text = String(presetText ?? input).trim();
    if (!text || sending) return;

    if (looksSensitive(text)) {
      toast.warn("Please don't share card, Aadhaar, or bank account numbers in chat.");
      return;
    }

    if (presetText === null) setInput('');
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
      {/* Floating Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Chat with Shreya AI"
          className="fixed bottom-24 right-4 lg:bottom-6 lg:right-20 z-[105] inline-flex items-center gap-2 h-12 px-4 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm shadow-[0_12px_32px_rgba(10,111,216,0.35)] transition-all active:scale-95"
        >
          <FaRobot size={15} />
          <span>Chat with Shreya</span>
        </button>
      )}

      {/* Slide-over Chat Drawer */}
      {open && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[380px] h-[540px] max-h-[80vh] z-[125] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#0A6FD8] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white text-[#0A6FD8] flex items-center justify-center shrink-0">
                <FaRobot size={16} />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm leading-tight truncate">Shreya · Andes AI</p>
                <p className="text-[11px] text-blue-100 truncate">
                  {handoff ? 'Connected to Pune care team' : 'Instant order & pickup help'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Shreya chat"
              className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <FaTimes size={13} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F4F7FB]">
            {loadingHistory && (
              <p className="text-xs text-center text-slate-400 py-4">Loading conversation...</p>
            )}

            {!loadingHistory && messages.length === 0 && !blockedMsg && (
              <div className="space-y-3 pt-2">
                <div className="bg-white rounded-2xl rounded-tl-sm border border-slate-200/80 px-4 py-3 text-sm text-[#081B33]">
                  Hi! I&apos;m Shreya, your Andes laundry assistant. Ask me about your order, Pune prices, or booking a pickup.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SUGGESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="px-3 py-1.5 rounded-full bg-white hover:bg-[#EDF5FD] border border-slate-200 text-xs font-semibold text-[#081B33] hover:text-[#0A6FD8] transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {blockedMsg && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
                {blockedMsg}
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.fromUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.fromUser
                      ? 'bg-[#081B33] text-white rounded-tr-sm'
                      : 'bg-white text-[#081B33] border border-slate-200/80 rounded-tl-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.failed && (
                  <button
                    type="button"
                    onClick={() => handleRetry(idx)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
                  >
                    <FaRedo size={9} /> Retry
                  </button>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-slate-400">
                  Shreya is typing...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          {!blockedMsg && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                maxLength={1000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Shreya anything..."
                className="flex-1 bg-[#F7F8FA] border border-slate-200 rounded-full px-4 py-2 text-sm text-[#081B33] outline-none focus:border-[#0A6FD8]"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white flex items-center justify-center shrink-0 disabled:opacity-50 transition-colors"
              >
                <FaPaperPlane size={12} />
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
};

export default AiChatWidget;
