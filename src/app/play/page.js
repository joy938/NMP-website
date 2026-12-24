'use client';
import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Loader from '@/components/Loader';

const BubbleShooterGame = dynamic(() => import('@/components/games/BubbleShooterGame'), {
  ssr: false,
  loading: () => <Loader text="গেম লোড হচ্ছে..." />,
});
const TicTacToeGame = dynamic(() => import('@/components/games/TicTacToeGame'), {
  ssr: false,
  loading: () => <Loader text="গেম লোড হচ্ছে..." />,
});
const StackGame = dynamic(() => import('@/components/games/StackGame'), {
  ssr: false,
  loading: () => <Loader text="গেম লোড হচ্ছে..." />,
});

export default function PlayHubPage() {
  const [activeGame, setActiveGame] = useState('bubble');

  const games = [
    { id: 'bubble', name: '🫧 বাবল শ্যুটার' },
    { id: 'tictactoe', name: '🪔 কাটাকুটি' },
    { id: 'stack', name: '🧱 মিনার সাজাও' },
  ];

  return (
    <main className="min-h-screen pb-28 text-gray-800">
      <Navbar />

      <div className="max-w-2xl mx-auto py-6 px-4">
        <div className="flex items-center justify-between mb-4">
          <Link href="/" className="inline-flex items-center text-red-700 hover:text-red-900 font-semibold text-sm">
            ← হোমে ফিরে যান
          </Link>
        </div>

        {/* হেডার */}
        <div className="bg-gradient-to-r from-red-700 to-amber-600 text-white rounded-2xl p-4 sm:p-5 shadow-md text-center mb-5">
          <h1 className="text-xl sm:text-2xl font-extrabold">🎮 পাড়ার খেলার আসর</h1>
          <p className="text-xs sm:text-sm text-amber-100 mt-1">
            পছন্দমতো যেকোনো একটি খেলা বেছে নিয়ে খেলুন!
          </p>
        </div>

        {/* ৩টি গেম বাছাইয়ের ট্যাব */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 bg-white p-1.5 rounded-2xl border border-amber-200 mb-5 shadow-2xs">
          {games.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className={`py-2 px-1.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeGame === g.id
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-amber-50'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>

        {/* সিলেক্ট করা গেম */}
        {activeGame === 'bubble' && <BubbleShooterGame />}
        {activeGame === 'tictactoe' && <TicTacToeGame />}
        {activeGame === 'stack' && <StackGame />}
      </div>
    </main>
  );
}