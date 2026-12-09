'use client';
import { useState, useEffect, useRef } from 'react';

const toBangla = (num) => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bn[d]);
};

const FALLING_TYPES = [
  { emoji: '🪔', points: 1, isBomb: false, weight: 52 },
  { emoji: '🌺', points: 2, isBomb: false, weight: 23 },
  { emoji: '💣', points: 0, isBomb: true, weight: 25 },
];

const pickType = () => {
  const r = Math.random() * 100;
  let acc = 0;
  for (const t of FALLING_TYPES) {
    acc += t.weight;
    if (r <= acc) return t;
  }
  return FALLING_TYPES[0];
};

export default function CatcherGame() {
  const [gameState, setGameState] = useState('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [highScore, setHighScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [basketX, setBasketX] = useState(50);
  const [items, setItems] = useState([]);
  const [copied, setCopied] = useState(false);

  const arenaRef = useRef(null);
  const basketXRef = useRef(50);
  const itemsRef = useRef([]);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const highScoreRef = useRef(0);
  const lastSpawnRef = useRef(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('nmp_catcher_highscore')) || 0;
      setHighScore(saved);
      highScoreRef.current = saved;
    } catch {}
  }, []);

  const startGame = () => {
    scoreRef.current = 0;
    livesRef.current = 3;
    basketXRef.current = 50;
    itemsRef.current = [];
    lastSpawnRef.current = 0;

    setScore(0);
    setLives(3);
    setBasketX(50);
    setItems([]);
    setIsNewRecord(false);
    setCopied(false);
    setGameState('playing');
  };

  useEffect(() => {
    if (gameState !== 'playing') return;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        basketXRef.current = Math.max(10, basketXRef.current - 7);
        setBasketX(basketXRef.current);
      } else if (e.key === 'ArrowRight') {
        basketXRef.current = Math.min(90, basketXRef.current + 7);
        setBasketX(basketXRef.current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    let animId;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const speedMultiplier = 1 + Math.min(scoreRef.current * 0.02, 1.4);
      const spawnInterval = Math.max(420, 820 - scoreRef.current * 10);

      if (now - lastSpawnRef.current >= spawnInterval) {
        lastSpawnRef.current = now;
        const type = pickType();
        itemsRef.current.push({
          id: now + Math.random(),
          ...type,
          x: 10 + Math.random() * 80,
          y: -6,
          speed: (36 + Math.random() * 18) * speedMultiplier,
        });
      }

      const nextItems = [];
      let scoreChanged = false;
      let livesChanged = false;

      for (const item of itemsRef.current) {
        const nextY = item.y + item.speed * dt;
        const hitBasket =
          nextY >= 80 && nextY <= 92 && Math.abs(item.x - basketXRef.current) <= 12;

        if (hitBasket) {
          if (item.isBomb) {
            livesRef.current -= 1;
            livesChanged = true;
          } else {
            scoreRef.current += item.points;
            scoreChanged = true;
          }
          continue;
        }

        if (nextY < 104) nextItems.push({ ...item, y: nextY });
      }

      itemsRef.current = nextItems;
      setItems(nextItems);

      if (scoreChanged) setScore(scoreRef.current);
      if (livesChanged) {
        setLives(livesRef.current);
        if (livesRef.current <= 0) {
          setGameState('over');
          if (scoreRef.current > highScoreRef.current) {
            highScoreRef.current = scoreRef.current;
            setHighScore(scoreRef.current);
            setIsNewRecord(true);
            try {
              localStorage.setItem('nmp_catcher_highscore', String(scoreRef.current));
            } catch {}
          }
          return;
        }
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [gameState]);

  const moveBasketToClientX = (clientX) => {
    if (gameState !== 'playing' || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(10, Math.min(90, pct));
    basketXRef.current = clamped;
    setBasketX(clamped);
  };

  const handleCopyScore = async () => {
    const text =
      `🧺 *নবীন মহাজন পাড়া — প্রদীপ ধরো খেলা!*\n` +
      `আমার স্কোর: *${toBangla(score)}* পয়েন্ট 🏆\n` +
      `তুমি কি আমার চেয়ে বেশি ধরতে পারবে?\n` +
      `খেলুন: https://nmp-website.netlify.app/play`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="bg-white rounded-2xl p-2.5 border border-amber-200 border-t-4 border-t-red-600 text-center shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 block">স্কোর</span>
          <span className="text-xl font-black text-red-700 tabular-nums">{toBangla(score)}</span>
        </div>
        <div className="bg-white rounded-2xl p-2.5 border border-amber-200 border-t-4 border-t-amber-500 text-center shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 block">প্রাণ</span>
          <span className="text-base sm:text-lg font-black mt-0.5 block">
            {'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(Math.max(0, 3 - lives))}
          </span>
        </div>
        <div className="bg-white rounded-2xl p-2.5 border border-amber-200 border-t-4 border-t-emerald-600 text-center shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 block">সেরা</span>
          <span className="text-xl font-black text-emerald-700 tabular-nums">{toBangla(highScore)}</span>
        </div>
      </div>

      <div
        ref={arenaRef}
        onPointerMove={(e) => moveBasketToClientX(e.clientX)}
        onPointerDown={(e) => moveBasketToClientX(e.clientX)}
        className="relative h-80 sm:h-96 rounded-3xl bg-gradient-to-b from-stone-900 to-red-950 border-2 border-amber-400/70 shadow-xl overflow-hidden select-none touch-none cursor-ew-resize"
      >
        {gameState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
            <span className="text-5xl mb-3">🧺</span>
            <h2 className="text-lg font-bold text-amber-200 mb-1.5">আকাশ থেকে পড়া প্রদীপ ধরো</h2>
            <p className="text-xs text-stone-300 max-w-xs mb-5">
              থালা সরিয়ে 🪔 (+১) ও 🌺 (+২) ধরুন — 💣 পটকা এড়িয়ে চলুন!
            </p>
            <button
              onClick={startGame}
              className="bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-sm px-7 py-3 rounded-full shadow-lg transition active:scale-95 cursor-pointer"
            >
              ▶ খেলা শুরু করুন
            </button>
          </div>
        )}

        {gameState === 'playing' && (
          <>
            {items.map((item) => (
              <span
                key={item.id}
                style={{ top: `${item.y}%`, left: `${item.x}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-4xl pointer-events-none"
              >
                {item.emoji}
              </span>
            ))}
            <div
              style={{ left: `${basketX}%` }}
              className="absolute bottom-3 -translate-x-1/2 w-20 h-11 rounded-2xl bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center text-3xl shadow-lg pointer-events-none"
            >
              🧺
            </div>
          </>
        )}

        {gameState === 'over' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-black/50">
            {isNewRecord && (
              <span className="bg-amber-400 text-stone-950 text-xs font-extrabold px-3 py-1 rounded-full mb-2 animate-bounce">
                🎉 নতুন রেকর্ড!
              </span>
            )}
            <h2 className="text-xl font-extrabold text-amber-200">খেলা শেষ!</h2>
            <p className="text-3xl font-black text-white my-2">
              {toBangla(score)} <span className="text-base font-bold text-amber-300">পয়েন্ট</span>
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