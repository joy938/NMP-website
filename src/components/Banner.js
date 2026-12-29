'use client';

import { useState, useEffect } from 'react';
import { readUpcomingCache, fetchUpcomingRow } from '../lib/upcoming';

const getTimeGreeting = (date) => {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return '☀️ সুপ্রভাত';
  if (hour >= 12 && hour < 16) return '🙏 শুভ মধ্যাহ্ন';
  if (hour >= 16 && hour < 19) return '🌤️ শুভ অপরাহ্ণ';
  if (hour >= 19 && hour < 22) return '🪔 শুভ সন্ধ্যা';
  return '🌙 শুভরাত্রি';
};

const getBanglaAndEnglishDate = (date) => {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBn = (num) => String(num).replace(/\d/g, (d) => banglaDigits[d]);

  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  const isAfterPohelaBoishakh = month > 4 || (month === 4 && day >= 14);
  const bnYear = isAfterPohelaBoishakh ? year - 593 : year - 594;

  const boishakhStart = new Date(isAfterPohelaBoishakh ? year : year - 1, 3, 14);
  const current = new Date(year, month - 1, day);
  const diffDays = Math.floor((current - boishakhStart) / (1000 * 60 * 60 * 24));

  const falgunGregorianYear = isAfterPohelaBoishakh ? year + 1 : year;
  const isLeap =
    (falgunGregorianYear % 4 === 0 && falgunGregorianYear % 100 !== 0) ||
    falgunGregorianYear % 400 === 0;

  const bnMonths = [
    { name: 'বৈশাখ', days: 31 },
    { name: 'জ্যৈষ্ঠ', days: 31 },
    { name: 'আষাঢ়', days: 31 },
    { name: 'শ্রাবণ', days: 31 },
    { name: 'ভাদ্র', days: 31 },
    { name: 'আশ্বিন', days: 31 },
    { name: 'কার্তিক', days: 30 },
    { name: 'অগ্রহায়ণ', days: 30 },
    { name: 'পৌষ', days: 30 },
    { name: 'মাঘ', days: 30 },
    { name: 'ফাল্গুন', days: isLeap ? 30 : 29 },
    { name: 'চৈত্র', days: 30 },
  ];

  let remaining = diffDays;
  let bnMonthName = 'বৈশাখ';
  let bnDay = 1;

  for (const m of bnMonths) {
    if (remaining < m.days) {
      bnMonthName = m.name;
      bnDay = remaining + 1;
      break;
    }
    remaining -= m.days;
  }

  const engMonthsBn = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ];

  return `${toBn(bnDay)} ${bnMonthName}, ${toBn(bnYear)} • ${toBn(day)} ${engMonthsBn[month - 1]}, ${toBn(year)}`;
};

export default function Banner() {
  const [todayText, setTodayText] = useState('');
  const [greetingText, setGreetingText] = useState('');
  const [specialNotice, setSpecialNotice] = useState('');

  useEffect(() => {
    const now = new Date();
    setTodayText(getBanglaAndEnglishDate(now));
    setGreetingText(getTimeGreeting(now));

    const cached = readUpcomingCache();
    if (cached && cached[5]) {
      setSpecialNotice(cached[5]);
    }

    let active = true;
    fetchUpcomingRow().then((cols) => {
      if (active && cols && cols[5] !== undefined) {
        setSpecialNotice(cols[5] || '');
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {specialNotice && (
        <div className="bg-amber-300/95 backdrop-blur-xs text-red-950 border-b border-amber-400 py-1.5 px-2.5 overflow-hidden shadow-xs flex items-center gap-2">
          <span className="shrink-0 z-10 inline-flex items-center gap-1 bg-red-700 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
            <span className="w-1.5 h-1.5 bg-amber-300 rounded-full animate-ping"></span>
            লাইভ
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="whitespace-nowrap inline-block font-bold text-xs sm:text-sm animate-notice-scroll">
              📢 {specialNotice}
            </div>
          </div>
        </div>
      )}

      <div id="home" className="relative overflow-hidden bg-gradient-to-b from-red-600 to-amber-600 text-white py-12 px-4 text-center">
        {/* গভীরতা (Depth)-এর জন্য হালকা রেডিয়াল আলোর আভা */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 22%, rgba(254, 240, 138, 0.22) 0%, rgba(251, 191, 36, 0.08) 42%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto">
          {todayText && (
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
              {greetingText && (
                <span className="inline-flex items-center gap-1 bg-amber-300 border border-amber-200 text-red-950 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                  {greetingText}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 bg-white/95 border border-amber-200 text-red-700 text-xs font-bold px-3.5 py-1 rounded-full shadow-sm">
                📅 {todayText}
              </span>
            </div>
          )}

          <h1 className="text-3xl md:text-5xl font-extrabold mb-2.5">
            নবীন মহাজন পাড়া
          </h1>

          {/* সূক্ষ্ম সোনালি গ্রেডিয়েন্ট ডিভাইডার */}
          <div
            aria-hidden="true"
            className="h-0.5 w-28 sm:w-36 mx-auto mb-3 bg-gradient-to-r from-transparent via-amber-300 to-transparent opacity-90"
          />

          <p className="text-base md:text-lg text-amber-100 max-w-xl mx-auto">
            ঐক্য, ঐতিহ্য ও ভ্রাতৃত্বের মেলবন্ধন — আমাদের সকল পূজা ও সামাজিক আয়োজনের তথ্য একসাথে।
          </p>
        </div>
      </div>
    </>
  );
}