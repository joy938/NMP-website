'use client';
import { useState, useEffect, useRef } from 'react';

const BLOCK_COLORS = [
  'from-amber-400 to-amber-500',
  'from-red-500 to-red-600',
  'from-orange-400 to-orange-500',
  'from-yellow-400 to-amber-500',
  'from-rose-500 to-red-600',
];

const toBangla = (num) => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bn[d]);
};

export default function StackGame() {
  const [gameState, setGameState] = useState('idle');
  const [stack, setStack] = useState([{ left: 25, width: 50, color: BLOCK_COLORS[0] }]);
  const [activeX, setActiveX] = useState(0);
  const [activeWidth, setActiveWidth] = useState(50);
  const [highScore, setHighScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [perfectNote, setPerfectNote] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeXRef = useRef(0);
  const dirRef = useRef(1);
  const stackRef = useRef([{ left: 25, width: 50, color: BLOCK_COLORS[0] }]);
  const highScoreRef = useRef(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('nmp_stack_highscore')) || 0;
      setHighScore(saved);
      highScoreRef.current = saved;
    } catch {}
  }, []);

  const score = Math.max(0, stack.length - 1);

  const startGame = () => {
    const initial = [{ left: 25, width: 50, color: BLOCK_COLORS[0] }];
    stackRef.current = initial;
    activeXRef.current = 0;
    dirRef.current = 1;

    setStack(initial);
    setActiveX(0);
    setActiveWidth(50);
    setIsNewRecord(false);
    setPerfectNote(false);
    setCopied(false);
    setGameState('playing');
  };

  useEffect(() => {
    if (gameState !== 'playing') return;
    let animId;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const prev = stackRef.current[stackRef.current.length - 1];
      const maxX = 100 - prev.width;
      const speed = 44 + Math.min((stackRef.current.length - 1) * 3, 55);

      let nextX = activeXRef.current + dirRef.current * speed * dt;
      if (nextX >= maxX) {
        nextX = maxX;
        dirRef.current = -1;
      } else if (nextX <= 0) {
        nextX = 0;
        dirRef.current = 1;
      }

      activeXRef.current = nextX;
      setActiveX(nextX);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [gameState]);

  const handleDrop = () => {
    if (gameState !== 'playing') return;

    const currentStack = stackRef.current;
    const prev = currentStack[currentStack.length - 1];
    const currX = activeXRef.current;

    const overlapLeft = Math.max(currX, prev.left);
    const overlapRight = Math.min(currX + prev.width, prev.left + prev.width);
    const overlapWidth = overlapRight - overlapLeft;

    if (overlapWidth <= 2) {
      setGameState('over');
      const finalScore = currentStack.length - 1;
      if (finalScore > highScoreRef.current) {
        highScoreRef.current = finalScore;
        setHighScore(finalScore);
        setIsNewRecord(true);
        try {
          localStorage.setItem('nmp_stack_highscore', String(finalScore));
        } catch {}
      }
      return;
    }

    const isPerfect = Math.abs(currX - prev.left) <= 2.5;
    const finalLeft = isPerfect ? prev.left : overlapLeft;
    const finalWidth = isPerfect ? prev.width : overlapWidth;

    if (isPerfect) {
      setPerfectNote(true);
      setTimeout(() => setPerfectNote(false), 600);
    }

    const nextBlock = {
      left: finalLeft,
      width: finalWidth,
      color: BLOCK_COLORS[currentStack.length % BLOCK_COLORS.length],
    };

    const nextStack = [...currentStack, nextBlock];
    stackRef.current = nextStack;
    setStack(nextStack);
    setActiveWidth(finalWidth);
    activeXRef.current = 0;
    dirRef.current = 1;
    setActiveX(0);
  };

  const handleCopyScore = async () => {
    const text =
      `🧱 *নবীন মহাজন পাড়া — মিনার সাজাও!*\n` +
      `আমি *${toBangla(score)}* তলা উঁচু মিনার বানিয়েছি! 🏆\n` +
      `তুমি কি এর চেয়ে উঁচু করতে পারবে?\n` +
      `খেলুন: https://nmp-website.netlify.app/play`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const visibleBaseOffset = Math.max(0, stack.length - 9);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white rounded-2xl p-2.5 border border-amber-200 border-t-4 border-t-red-600 text-center shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 block">উচ্চতা (তলা)</span>
          <span className="text-2xl font-black text-red-700 tabular-nums">{toBangla(score)}</span>
        </div>
        <div className="bg-white rounded-2xl p-2.5 border border-amber-200 border-t-4 border-t-emerald-600 text-center shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 block">সেরা রেকর্ড</span>
          <span className="text-2xl font-black text-emerald-700 tabular-nums">{toBangla(highScore)}</span>
        </div>
      </div>

      <div
        onPointerDown={handleDrop}
        className="relative h-80 sm:h-96 rounded-3xl bg-gradient-to-b from-stone-900 to-red-950 border-2 border-amber-400/70 shadow-xl overflow-hidden select-none touch-none cursor-pointer"
      >
        {gameState === 'idle' && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white z-20"
          >
            <span className="text-5xl mb-3">🧱</span>
            <h2 className="text-lg font-bold text-amber-200 mb-1.5">এক ট্যাপে মিনার সাজাও</h2>
            <p className="text-xs text-stone-300 max-w-xs mb-5">
              চলমান ব্লকটি ঠিক আগের ব্লকের ওপরে এলে স্ক্রিনে ১টা ট্যাপ করুন!
            </p>
            <button
              onClick={startGame}
              className="bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-sm px-7 py-3 rounded-full shadow-lg transition active:scale-95 cursor-pointer"
            >
              ▶ খেলা শুরু করুন
            </button>
          </div>
        )}

        {perfectNote && gameState === 'playing' && (
          <span className="absolute top-4 left-1/2 -translate-x-1/2 bg-amber-400 text-stone-950 text-xs font-extrabold px-3 py-1 rounded-full z-20 animate-bounce">
            ✨ নিখুঁত!
          </span>
        )}

        {gameState !== 'idle' && (
          <div className="absolute inset-x-4 bottom-4 top-8">
            {stack.slice(visibleBaseOffset).map((b, idx) => {
              const level = idx;
              return (
                <div
                  key={visibleBaseOffset + idx}
                  style={{
                    left: `${b.left}%`,
                    width: `${b.width}%`,
                    bottom: `${level * 26}px`,
                  }}
                  className={`absolute h-6 rounded-md bg-gradient-to-r ${b.color} border border-white/25 shadow-sm`}
                />
              );
            })}

            {gameState === 'playing' && (
              <div
                style={{
                  left: `${activeX}%`,
                  width: `${activeWidth}%`,
                  bottom: `${(stack.length - visibleBaseOffset) * 26}px`,
                }}
                className={`absolute h-6 rounded-md bg-gradient-to-r ${
                  BLOCK_COLORS[stack.length % BLOCK_COLORS.length]
                } border border-white/40 shadow-md`}
              />
            )}
          </div>
        )}

        {gameState === 'over' && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-black/55 z-20"
          >
            {isNewRecord && (
              <span className="bg-amber-400 text-stone-950 text-xs font-extrabold px-3 py-1 rounded-full mb-2 animate-bounce">
                🎉 নতুন রেকর্ড!
              </span>
            )}
            <h2 className="text-xl font-extrabold text-amber-200">মিনার ভেঙে গেছে!</h2>
            <p className="text-3xl font-black text-white my-2">
              {toBangla(score)} <span className="text-base font-bold text-amber-300">তলা</span>
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              <button
                onClick={startGame}
                className="bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-md transition active:scale-95 cursor-pointer"
              >
                🔄 আবার খেলুন
              </button>
              <button
                onClick={handleCopyScore}
                className="bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full transition active:scale-95 cursor-pointer"
              >
                {copied ? '✓ কপি হয়েছে!' : '📋 স্কোর শেয়ার'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}