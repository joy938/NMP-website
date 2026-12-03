'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const SMARANIKA_CSV_URL =
  'https://docs.google.com/spreadsheets/d/195i0GHHAcqHF4-ozdwHWMD9JFXad5XdZZUbHmzadeOM/gviz/tq?tqx=out:csv&gid=0';

const toEnglishDigits = (str) => {
  const bn = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  return String(str || '').replace(/[০-৯]/g, (d) => bn[d]);
};

const parseCSV = (text) => {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\r' || ch === '\n') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
};

const isTodayAnniversary = (dateStr, today) => {
  if (!dateStr || !today) return false;

  const clean = toEnglishDigits(dateStr).normalize('NFC').toLowerCase();
  const todayDay = today.getDate();
  const todayMonth = today.getMonth();

  const monthGroups = [
    ['জানুয়ারি', 'জানুয়ারী', 'january', 'jan'],
    ['ফেব্রুয়ারি', 'ফেব্রুয়ারী', 'february', 'feb'],
    ['মার্চ', 'march', 'mar'],
    ['এপ্রিল', 'april', 'apr'],
    ['মে', 'may'],
    ['জুন', 'june', 'jun'],
    ['জুলাই', 'july', 'jul'],
    ['আগস্ট', 'অগাস্ট', 'august', 'aug'],
    ['সেপ্টেম্বর', 'september', 'sep'],
    ['অক্টোবর', 'october', 'oct'],
    ['নভেম্বর', 'november', 'nov'],
    ['ডিসেম্বর', 'december', 'dec'],
  ];

  let matchedMonth = -1;
  for (let i = 0; i < monthGroups.length; i++) {
    if (monthGroups[i].some((m) => clean.includes(m.normalize('NFC')))) {
      matchedMonth = i;
      break;
    }
  }

  if (matchedMonth !== -1) {
    const nums = clean.match(/\b\d{1,2}\b/g);
    if (nums && nums.length > 0) {
      const day = parseInt(nums[0], 10);
      return day === todayDay && matchedMonth === todayMonth;
    }
  }

  const isoMatch = clean.match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (isoMatch) {
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    return day === todayDay && month === todayMonth;
  }

  const slashMatch = clean.match(/(\d{1,2})[\/\-](\d{1,2})/);
  if (slashMatch) {
    const day = parseInt(slashMatch[1], 10);
    const month = parseInt(slashMatch[2], 10) - 1;
    return day === todayDay && month === todayMonth;
  }

  return false;
};

export default function TodaySmaranikaCard() {
  const [todayNames, setTodayNames] = useState([]);

  useEffect(() => {
    const checkAnniversaries = async () => {
      try {
        const res = await fetch(`${SMARANIKA_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const text = await res.text();
        const rows = parseCSV(text);
        const today = new Date();
        const matched = [];

        for (let i = 1; i < rows.length; i++) {
          const cols = rows[i];
          if (cols.length >= 2 && cols[0] && isTodayAnniversary(cols[1], today)) {
            matched.push(cols[0]);
          }
        }

        setTodayNames(matched);
      } catch {
        // নীরবে স্কিপ করবে, হোমপেজে কোনো এরর দেখাবে না
      }
    };

    checkAnniversaries();
  }, []);

  if (todayNames.length === 0) return null;

  const namesText =
    todayNames.length === 1
      ? todayNames[0]
      : `${todayNames.slice(0, -1).join(', ')} ও ${todayNames[todayNames.length - 1]}`;

  return (
    <section className="max-w-4xl mx-auto px-4 pt-2">
      <Link
        href="/smaranika"
        className="block bg-gradient-to-r from-stone-800 via-stone-900 to-stone-800 border-2 border-amber-400/80 rounded-2xl p-4 sm:p-5 shadow-md hover:shadow-lg transition group"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl animate-pulse shrink-0">🕯️</span>
            <p className="text-xs sm:text-sm md:text-base font-bold text-amber-100">
              আজ <span className="text-amber-300">{namesText}</span>-এর পুণ্য স্মরণ দিবস
            </p>
          </div>
          <span className="text-xs font-bold text-stone-900 bg-amber-200 group-hover:bg-amber-100 px-3.5 py-1.5 rounded-full shrink-0 transition">
            স্মরণিকায় প্রদীপ জ্বালান →
          </span>
        </div>
      </Link>
    </section>
  );
}