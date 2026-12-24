'use client';
import { useState, useEffect, useRef } from 'react';

export default function BubbleShooterGame() {
  const [isFull, setIsFull] = useState(false);
  const iframeRef = useRef(null);

  const sendFullscreenState = (full) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'NMP_FULLSCREEN_STATE', isFull: full },
        '*'
      );
    } catch {}
  };

  useEffect(() => {
    document.body.style.overflow = isFull ? 'hidden' : '';
    sendFullscreenState(isFull);
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFull]);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.data?.type === 'NMP_TOGGLE_FULLSCREEN') {
        setIsFull((prev) => !prev);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div
      className={
        isFull
          ? 'fixed inset-0 z-[9999] bg-[#070b14] w-screen h-[100dvh]'
          : 'w-full h-[66dvh] min-h-[450px] max-h-[680px] rounded-2xl overflow-hidden border border-amber-200 bg-[#070b14] shadow-md'
      }
    >
      <iframe
        ref={iframeRef}
        src="/offline-game.html?embed=1"
        title="Neon Bubble Shooter"
        className="w-full h-full border-0"
        allow="autoplay"
        onLoad={() => sendFullscreenState(isFull)}
      />
    </div>
  );
}