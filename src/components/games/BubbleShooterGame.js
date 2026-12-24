'use client';
import { useState, useEffect } from 'react';

export default function BubbleShooterGame() {
  const [isFull, setIsFull] = useState(false);

  // ফুলস্ক্রিন চালু থাকলে পেছনের পেজ যেন স্ক্রল না হয়
  useEffect(() => {
    if (isFull) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFull]);

  return (
    <div
      className={
        isFull
          ? 'fixed inset-0 z-[9999] bg-[#070b14] w-screen h-[100dvh]'
          : 'relative w-full h-[64dvh] min-h-[430px] max-h-[640px] rounded-2xl overflow-hidden border border-amber-200 bg-[#070b14] shadow-md'
      }
    >
      {/* ফুলস্ক্রিন টগল বাটন */}
      <button
        type="button"
        onClick={() => setIsFull(!isFull)}
        className="absolute right-2.5 bottom-2.5 z-50 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900/90 text-amber-300 border border-amber-400/50 shadow-lg backdrop-blur-xs active:scale-95 transition cursor-pointer"
      >
        {isFull ? '✕ ছোট করুন' : '⛶ ফুলস্ক্রিন'}
      </button>

      <iframe
        src="/offline-game.html?embed=1"
        title="Neon Bubble Shooter"
        className="w-full h-full border-0"
        allow="autoplay"
      />
    </div>
  );
}