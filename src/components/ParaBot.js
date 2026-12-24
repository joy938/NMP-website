'use client';
import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';

const QUICK_PROMPTS = [
  'আসন্ন পূজা কবে?',
  'অ্যাপ ইনস্টল নিয়ম',
  'তুমি কী কী জানো?',
  'অঞ্জলি মন্ত্র দাও',
];

const MAX_QUESTIONS_PER_MINUTE = 10;
const WINDOW_MS = 60 * 1000;
const STORAGE_KEY = 'nmp_bot_timestamps';
const POS_STORAGE_KEY = 'nmp_bot_pos';
const BUTTON_SIZE = 56;
const SIDE_MARGIN = 8;
const TOP_MARGIN = 72;
const BOTTOM_MARGIN = 96;

export default function ParaBot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'নমস্কার! আমি নবীন মহাজন পাড়া ও নবজাগরণ একতা সংঘের AI সহায়ক। বাংলা বা Banglish-এ পূজার সময়সূচি, মন্ত্র, প্রণামী, সংঘের চাঁদা, স্মরণিকা বা পাড়ার যেকোনো তথ্য জানতে পারেন।\n\n(বিঃদ্রঃ চূড়ান্ত হিসাব ও তথ্যের জন্য অনুগ্রহ করে ওয়েবসাইটের মূল পেজ দেখে নিশ্চিত হবেন।)',
    },
  ]);

  const [pos, setPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const bottomRef = useRef(null);
  const fallbackTimestampsRef = useRef([]);

  const clampPos = (x, y) => {
    if (typeof window === 'undefined') return { x, y };
    const maxX = Math.max(SIDE_MARGIN, window.innerWidth - BUTTON_SIZE - SIDE_MARGIN);
    const maxY = Math.max(TOP_MARGIN, window.innerHeight - BUTTON_SIZE - BOTTOM_MARGIN);
    return {
      x: Math.min(Math.max(SIDE_MARGIN, x), maxX),
      y: Math.min(Math.max(TOP_MARGIN, y), maxY),
    };
  };

  const resetBotPosition = () => {
    setPos(null);
    try {
      localStorage.removeItem(POS_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(POS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
          setPos(clampPos(parsed.x, parsed.y));
        }
      }
    } catch {
      // ignore storage errors
    }

    const handleResize = () => {
      setPos((prev) => (prev ? clampPos(prev.x, prev.y) : prev));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (pathname !== '/') return null;

  const handlePointerDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    if (!dragRef.current.moved && Math.hypot(dx, dy) > 6) {
      dragRef.current.moved = true;
    }

    if (dragRef.current.moved) {
      const next = clampPos(dragRef.current.originX + dx, dragRef.current.originY + dy);
      setPos(next);
    }
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current.active) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasMoved) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const finalPos = clampPos(dragRef.current.originX + dx, dragRef.current.originY + dy);
      setPos(finalPos);
      try {
        localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(finalPos));
      } catch {
        // ignore storage errors
      }
    } else {
      setIsOpen(true);
    }
  };

  const handlePointerCancel = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const getRecentTimestamps = (now) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        return parsed.filter((t) => typeof t === 'number' && now - t < WINDOW_MS);
      }
    } catch {
      // ignore storage errors
    }
    return fallbackTimestampsRef.current.filter((t) => now - t < WINDOW_MS);
  };

  const saveTimestamps = (list) => {
    fallbackTimestampsRef.current = list;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore storage errors
    }
  };

  const handleSend = async (customText) => {
    const query = (customText ?? input).trim();
    if (!query || isTyping) return;

    const now = Date.now();
    const recent = getRecentTimestamps(now);

    if (recent.length >= MAX_QUESTIONS_PER_MINUTE) {
      const waitSec = Math.max(1, Math.ceil((recent[0] + WINDOW_MS - now) / 1000));
      setMessages((prev) => [
        ...prev,
        {
          id: now,
          sender: 'bot',
          text: `এক মিনিটে সর্বোচ্চ ${MAX_QUESTIONS_PER_MINUTE}টি প্রশ্ন করা যায়। অনুগ্রহ করে ${waitSec} সেকেন্ড পর আবার চেষ্টা করুন।`,
        },
      ]);
      return;
    }

    saveTimestamps([...recent, now]);

    const userMsg = { id: now, sender: 'user', text: query };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!customText) setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages.slice(-4),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: data.reply || data.error || 'উত্তর পাওয়া যায়নি।',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="print:hidden">
      {!isOpen && (
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={pos ? { left: `${pos.x}px`, top: `${pos.y}px` } : undefined}
          aria-label="পাড়া AI সহায়ক খুলুন বা টেনে সরান"
          className={`fixed ${
            pos ? '' : 'bottom-24 right-4 md:bottom-6 md:right-6'
          } z-50 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-700 via-blue-700 to-indigo-800 hover:from-indigo-800 hover:to-blue-800 text-white shadow-[0_6px_20px_rgba(67,56,202,0.5)] border-2 border-amber-300 select-none touch-none ${
            isDragging ? 'cursor-grabbing scale-105 opacity-95' : 'cursor-grab transition active:scale-95'
          }`}
        >
          <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3 pointer-events-none">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400 border border-white"></span>
          </span>
          <span className="text-base sm:text-lg leading-none pointer-events-none">🤖</span>
          <span className="text-[9px] sm:text-[10px] font-extrabold leading-none mt-0.5 pointer-events-none">AI</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-20 right-3 left-3 sm:left-auto sm:w-96 md:bottom-6 md:right-6 z-[60] bg-white rounded-3xl border border-indigo-200 shadow-2xl overflow-hidden flex flex-col h-[76dvh] max-h-[560px] sm:h-[520px]">
          <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-800 text-white px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-lg">🤖</span>
              <div>
                <h3 className="text-sm font-extrabold leading-tight">পাড়া AI সহায়ক</h3>
                <p className="text-[10px] text-indigo-100">পাড়ার সব উত্তর এক জায়গায়</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {pos && (
                <button
                  type="button"
                  onClick={resetBotPosition}
                  className="px-2 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold cursor-pointer"
                >
                  রিসেট
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-slate-50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-indigo-700 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border border-indigo-100 rounded-bl-sm shadow-2xs'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="text-[11px] text-gray-500 font-medium px-2 animate-pulse">
                AI উত্তর লিখছে...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-indigo-100 flex items-center gap-1.5 overflow-x-auto shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="shrink-0 text-[11px] font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 px-2.5 py-1 rounded-full cursor-pointer transition"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-gray-100 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="বাংলা বা Banglish-এ লিখুন..."
              className="flex-1 px-3 py-2 text-xs bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 text-gray-800"
            />
            <button
              type="submit"
              disabled={isTyping || !input.trim()}
              className="bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer transition"
            >
              পাঠান
            </button>
          </form>
        </div>
      )}
    </div>
  );
}