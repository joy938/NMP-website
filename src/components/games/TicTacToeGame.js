'use client';
import { useState, useEffect } from 'react';

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const toBangla = (num) => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bn[d]);
};

const checkWinner = (board) => {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every((cell) => cell !== null)) return { winner: 'draw', line: [] };
  return null;
};

const pickBotMove = (board) => {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = '🌺';
    if (checkWinner(copy)?.winner === '🌺') return idx;
  }
  if (Math.random() < 0.75) {
    for (const idx of empty) {
      const copy = [...board];
      copy[idx] = '🪔';
      if (checkWinner(copy)?.winner === '🪔') return idx;
    }
  }
  if (board[4] === null && Math.random() < 0.7) return 4;
  return empty[Math.floor(Math.random() * empty.length)];
};

export default function TicTacToeGame() {
  const [mode, setMode] = useState('bot');
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isDiyaTurn, setIsDiyaTurn] = useState(true);
  const [scores, setScores] = useState({ diya: 0, draw: 0, flower: 0 });
  const [botThinking, setBotThinking] = useState(false);

  const result = checkWinner(board);

  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setIsDiyaTurn(true);
    setBotThinking(false);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setScores({ diya: 0, draw: 0, flower: 0 });
    resetBoard();
  };

  useEffect(() => {
    if (!result) return;
    if (result.winner === '🪔') setScores((s) => ({ ...s, diya: s.diya + 1 }));
    else if (result.winner === '🌺') setScores((s) => ({ ...s, flower: s.flower + 1 }));
    else if (result.winner === 'draw') setScores((s) => ({ ...s, draw: s.draw + 1 }));
  }, [board]);

  useEffect(() => {
    if (mode !== 'bot' || isDiyaTurn || result) return;
    setBotThinking(true);
    const timer = setTimeout(() => {
      const move = pickBotMove(board);
      if (move !== -1) {
        setBoard((prev) => {
          if (prev[move] !== null) return prev;
          const next = [...prev];
          next[move] = '🌺';
          return next;
        });
        setIsDiyaTurn(true);
      }
      setBotThinking(false);
    }, 420);
    return () => clearTimeout(timer);
  }, [mode, isDiyaTurn, result, board]);

  const handleCellClick = (idx) => {
    if (board[idx] !== null || result || botThinking) return;
    if (mode === 'bot' && !isDiyaTurn) return;
    const next = [...board];
    next[idx] = isDiyaTurn ? '🪔' : '🌺';
    setBoard(next);
    setIsDiyaTurn(!isDiyaTurn);
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-amber-200 mb-4 shadow-2xs">
        <button
          type="button"
          onClick={() => handleModeChange('bot')}
          className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            mode === 'bot' ? 'bg-red-700 text-white shadow-sm' : 'text-gray-600 hover:bg-amber-50'
          }`}
        >
          🤖 কম্পিউটারের সাথে
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('pvp')}
          className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            mode === 'pvp' ? 'bg-red-700 text-white shadow-sm' : 'text-gray-600 hover:bg-amber-50'
          }`}
        >
          👥 ২ জন মিলে
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="bg-white rounded-xl p-2.5 border border-amber-200 border-t-4 border-t-amber-500 text-center">
          <span className="text-[11px] font-bold text-gray-500 block">
            🪔 {mode === 'bot' ? 'আপনি' : 'খেলোয়াড় ১'}
          </span>
          <span className="text-xl font-black text-amber-700">{toBangla(scores.diya)}</span>
        </div>
        <div className="bg-white rounded-xl p-2.5 border border-gray-200 border-t-4 border-t-gray-400 text-center">
          <span className="text-[11px] font-bold text-gray-500 block">ড্র</span>
          <span className="text-xl font-black text-gray-700">{toBangla(scores.draw)}</span>
        </div>
        <div className="bg-white rounded-xl p-2.5 border border-red-200 border-t-4 border-t-red-600 text-center">
          <span className="text-[11px] font-bold text-gray-500 block">
            🌺 {mode === 'bot' ? 'কম্পিউটার' : 'খেলোয়াড় ২'}
          </span>
          <span className="text-xl font-black text-red-700">{toBangla(scores.flower)}</span>
        </div>
      </div>

      <div className="text-center mb-4">
        {result ? (
          <div className="inline-block bg-stone-900 text-amber-300 text-sm font-extrabold px-5 py-2 rounded-full border border-amber-400 shadow-md">
            {result.winner === 'draw'
              ? '🤝 খেলা ড্র হয়েছে!'
              : result.winner === '🪔'
              ? `🎉 ${mode === 'bot' ? 'আপনি জিতেছেন!' : '🪔 খেলোয়াড় ১ জিতেছে!'}`
              : `🌺 ${mode === 'bot' ? 'কম্পিউটার জিতেছে!' : 'খেলোয়াড় ২ জিতেছে!'}`}
          </div>
        ) : (
          <span className="inline-block bg-white text-gray-700 text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full border border-amber-200 shadow-2xs">
            {botThinking
              ? '🤖 কম্পিউটার ভাবছে...'
              : isDiyaTurn
              ? `এখন চাল: 🪔 (${mode === 'bot' ? 'আপনি' : 'খেলোয়াড় ১'})`
              : 'এখন চাল: 🌺 (খেলোয়াড় ২)'}
          </span>
        )}
      </div>

      <div className="bg-gradient-to-b from-stone-900 to-red-950 p-4 rounded-3xl border-2 border-amber-400/70 shadow-xl">
        <div className="grid grid-cols-3 gap-3">
          {board.map((cell, idx) => {
            const isWinCell = result?.line?.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellClick(idx)}
                className={`h-24 rounded-2xl border-2 flex items-center justify-center text-4xl sm:text-5xl transition-all duration-150 cursor-pointer select-none active:scale-95 ${
                  isWinCell
                    ? 'bg-emerald-500/25 border-emerald-400 scale-[1.03] shadow-lg'
                    : cell
                    ? 'bg-white/10 border-amber-400/40'
                    : 'bg-white/5 border-white/15 hover:bg-white/15'
                }`}
              >
                {cell}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={resetBoard}
          className="bg-red-700 hover:bg-red-800 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition active:scale-95 cursor-pointer"
        >
          🔄 নতুন খেলা শুরু করুন
        </button>
      </div>
    </div>
  );
}