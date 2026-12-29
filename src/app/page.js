'use client';
import { useState } from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import UpcomingPuja from '../components/UpcomingPuja';
import TodaySmaranikaCard from '../components/TodaySmaranikaCard';
import NewYearPopup from '../components/NewYearPopup';
import FeedbackModal from '../components/FeedbackModal';

export default function Home() {
  const FACEBOOK_GROUP_LINK = 'https://www.facebook.com/share/g/18qkaaH1Nw/';
  const MESSENGER_GROUP_LINK = 'https://m.me/j/YEaDiAW7fWW_VYHH';
  const WHATSAPP_GROUP_LINK = 'https://chat.whatsapp.com/BvN5tcgY2rW2Xl2kmem1Tl';

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  return (
    <div className="min-h-screen pb-24 md:pb-10 overflow-x-hidden">
      <Navbar />
      <Banner />

      {/* কাউন্টডাউন সেকশন */}
      <UpcomingPuja />

      {/* ৬টি কার্ড: বামে ৩টা (সংগঠন, প্রণামী, খরচ) ও ডানে ৩টা (গ্যালারি, স্মরণিকা, খেলা) */}
      <section className="max-w-4xl mx-auto px-3 sm:px-4 pb-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 text-left">
          {/* বাম ১: নবজাগরণ একতা সংঘ */}
          <Link
            href="/sangha"
            className="bg-white text-gray-800 p-3.5 sm:p-5 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1.5 active:scale-95 transition-all duration-300 border-t-4 border-red-600 flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-xs bg-red-100 text-red-700 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
                  সংগঠন
                </span>
                <img
                  src="/logo.png"
                  alt="নবজাগরণ একতা সংঘ লোগো"
                  className="w-8 h-8 sm:w-11 sm:h-11 rounded-full object-contain bg-white p-0.5 ring-2 ring-amber-400/75 shadow-[0_0_16px_rgba(245,158,11,0.4)] group-hover:scale-105 transition-transform duration-300 shrink-0"
                />
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-red-700 mt-2 group-hover:text-red-800 transition leading-snug">
                নবজাগরণ একতা সংঘ
              </h3>
              <p className="text-[11px] sm:text-xs text-gray-600 mt-1 leading-snug line-clamp-2">
                পাড়ার সংগঠন — পূজা ও অনুষ্ঠান পরিচালনা।
              </p>
            </div>
            <div className="mt-3 text-red-600 font-bold text-[11px] sm:text-xs flex items-center group-hover:translate-x-1 transition duration-200">
              বিস্তারিত →
            </div>
          </Link>

          {/* ডান ১: ফটো গ্যালারি */}
          <Link
            href="/gallery"
            className="bg-white text-gray-800 p-3.5 sm:p-5 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1.5 active:scale-95 transition-all duration-300 border-t-4 border-rose-500 flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-xs bg-rose-100 text-rose-700 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
                  গ্যালারি
                </span>
                <span className="text-lg sm:text-2xl">📸</span>
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-rose-700 mt-2 group-hover:text-rose-800 transition leading-snug">
                ফটো গ্যালারি
              </h3>
              <p className="text-[11px] sm:text-xs text-gray-600 mt-1 leading-snug line-clamp-2">
                পূজা ও উৎসবের মুহূর্তের অ্যালবাম।
              </p>
            </div>
            <div className="mt-3 text-rose-600 font-bold text-[11px] sm:text-xs flex items-center group-hover:translate-x-1 transition duration-200">
              ছবি দেখুন →
            </div>
          </Link>

          {/* বাম ২: পূজার প্রণামী */}
          <Link
            href="/pronami"
            className="bg-white text-gray-800 p-3.5 sm:p-5 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1.5 active:scale-95 transition-all duration-300 border-t-4 border-amber-500 flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
                  আদায় / চাঁদা
                </span>
                <span className="text-lg sm:text-2xl">💳</span>
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-amber-700 mt-2 group-hover:text-amber-800 transition leading-snug">
                পূজার প্রণামী
              </h3>
              <p className="text-[11px] sm:text-xs text-gray-600 mt-1 leading-snug line-clamp-2">
                চাঁদা ও বকেয়ার স্বচ্ছ তালিকা।
              </p>
            </div>
            <div className="mt-3 text-amber-600 font-bold text-[11px] sm:text-xs flex items-center group-hover:translate-x-1 transition duration-200">
              হিসাব দেখুন →
            </div>
          </Link>

          {/* ডান ২: স্মরণিকা */}
          <Link
            href="/smaranika"
            className="bg-white text-gray-800 p-3.5 sm:p-5 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1.5 active:scale-95 transition-all duration-300 border-t-4 border-stone-700 flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-xs bg-stone-200 text-stone-800 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
                  স্মরণিকা
                </span>
                <span className="text-lg sm:text-2xl">🪔</span>
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-stone-800 mt-2 group-hover:text-stone-950 transition leading-snug">
                স্মরণিকা
              </h3>
              <p className="text-[11px] sm:text-xs text-gray-600 mt-1 leading-snug line-clamp-2">
                পরলোকগতদের স্মৃতি ও শ্রদ্ধাঞ্জলি।
              </p>
            </div>
            <div className="mt-3 text-stone-700 font-bold text-[11px] sm:text-xs flex items-center group-hover:translate-x-1 transition duration-200">
              স্মরণিকা দেখুন →
            </div>
          </Link>

          {/* বাম ৩: পূজার খরচের বিস্তারিত */}
          <Link
            href="/expenses"
            className="bg-white text-gray-800 p-3.5 sm:p-5 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1.5 active:scale-95 transition-all duration-300 border-t-4 border-purple-600 flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-xs bg-purple-100 text-purple-700 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
                  ব্যয়-বিবরণ
                </span>
                <span className="text-lg sm:text-2xl">🧾</span>
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-purple-700 mt-2 group-hover:text-purple-800 transition leading-snug">
                পূজার খরচের বিস্তারিত
              </h3>
              <p className="text-[11px] sm:text-xs text-gray-600 mt-1 leading-snug line-clamp-2">
                প্রতিমা, প্রসাদ ও বিবিধ খরচ।
              </p>
            </div>
            <div className="mt-3 text-purple-600 font-bold text-[11px] sm:text-xs flex items-center group-hover:translate-x-1 transition duration-200">
              খরচ দেখুন →
            </div>
          </Link>

          {/* ডান ৩: খেলা */}
          <Link
            href="/play"
            className="bg-white text-gray-800 p-3.5 sm:p-5 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1.5 active:scale-95 transition-all duration-300 border-t-4 border-emerald-600 flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] sm:text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
                  বিনোদন
                </span>
                <span className="text-lg sm:text-2xl">🎮</span>
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-emerald-700 mt-2 group-hover:text-emerald-800 transition leading-snug">
                খেলা
              </h3>
              <p className="text-[11px] sm:text-xs text-gray-600 mt-1 leading-snug line-clamp-2">
                অবসরে বাবল শ্যুটার ও মিনি গেম।
              </p>
            </div>
            <div className="mt-3 text-emerald-600 font-bold text-[11px] sm:text-xs flex items-center group-hover:translate-x-1 transition duration-200">
              খেলুন →
            </div>
          </Link>
        </div>
      </section>

      <TodaySmaranikaCard />

      {/* পাড়ার সামাজিক যোগাযোগ সেকশন */}
      <section className="max-w-4xl mx-auto px-4 pt-8 pb-4">
        <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-sm text-center">
          <span className="text-2xl block mb-2">🤝</span>
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">
            নবীন মহাজন পাড়ার সাথে যুক্ত থাকুন
          </h3>
          <p className="text-xs md:text-sm text-gray-500 mt-1 max-w-md mx-auto">
            পাড়ার যেকোনো অনুষ্ঠান, জরুরি তথ্য ও সমাজকল্যাণমূলক আলোচনার জন্য আমাদের অফিশিয়াল গ্রুপগুলোতে যুক্ত হোন।
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <a
              href={FACEBOOK_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              <span>👥</span> ফেসবুক গ্রুপ
            </a>

            <a
              href={MESSENGER_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0084FF] hover:bg-[#0073e6] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-sky-500/30 hover:shadow-lg hover:shadow-sky-500/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              <span>⚡</span> মেসেঞ্জার গ্রুপ
            </a>

            <a
              href={WHATSAPP_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-green-500/30 hover:shadow-lg hover:shadow-green-500/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              <span>💬</span> হোয়াটসঅ্যাপ গ্রুপ
            </a>
          </div>
        </div>
      </section>

      {/* তথ্য সংশোধন ও পরামর্শ বক্স */}
      <section className="max-w-4xl mx-auto px-4 py-4">
        <div className="bg-amber-50/90 border border-amber-200 rounded-3xl p-5 md:p-7 shadow-sm text-center">
          <span className="text-2xl block mb-1.5">💬</span>
          <h3 className="text-lg md:text-xl font-bold text-red-800">
            তথ্য সংশোধন ও পরামর্শ
          </h3>
          <p className="text-xs md:text-sm text-amber-900/80 mt-1 max-w-lg mx-auto">
            প্রণামী বা চাঁদার হিসাবে কোনো ভুল চোখে পড়লে, নামের বানান ঠিক করতে চাইলে কিংবা পূজা ও পাড়ার উন্নয়ন নিয়ে কোনো পরামর্শ থাকলে সরাসরি আমাদের জানান।
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowFeedbackModal(true)}
              className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white text-xs md:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-red-700/25 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <span>✍️</span> বার্তা / মতামত পাঠান
            </button>
          </div>
        </div>
      </section>

      <NewYearPopup />
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        initialCategory="পরামর্শ"
      />
    </div>
  );
}