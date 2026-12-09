'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Loader from '@/components/Loader';

const ADMIN_PIN = '0000';
const EXPENSES_CSV_URL = 'https://docs.google.com/spreadsheets/d/1g0RHelPy7pBIOncuU7UAOcXz9llWjiRoBZBybMblxg4/export?format=csv';
const EXPENSES_EDIT_URL = 'https://docs.google.com/spreadsheets/d/1g0RHelPy7pBIOncuU7UAOcXz9llWjiRoBZBybMblxg4/edit?usp=sharing';
const PRONAMI_CSV_URL = 'https://docs.google.com/spreadsheets/d/1JRNTuGcVo940s1-qNtI4lWwS8VzZ3XxpNtzPF1IBX2A/export?format=csv';
const UPCOMING_CSV_URL = 'https://docs.google.com/spreadsheets/d/1MfcYYDbAsRddIz5zszFvcT9EzIX-8QZ8KTs8doOyW1Q/export?format=csv';
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzEWaVXLZQwBLZNgwlAomR67WB4kDUn86RrKN9C4kWgneDJIuzFwlW_lthOCxYdbBojzA/exec';

const defaultPujas = ['কার্তিক পূজা', 'সরস্বতী পূজা', 'বাসন্তী পূজা', 'কীর্তন', 'শীতলা পূজা'];
const categoryPresets = ['প্রতিমা', 'পূজা সামগ্রী', 'প্রসাদ', 'বাদ্য', 'পুরোহিত', 'ডেকোরেশন', 'আলোকসজ্জা', 'বিবিধ'];
const years = Array.from({ length: 26 }, (_, i) => 2025 + i);

const toNumber = (str) => {
  if (!str) return 0;
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const en = String(str)
    .replace(/[০-৯]/g, (d) => bn.indexOf(d))
    .replace(/,/g, '')
    .trim();
  return Number(en) || 0;
};

const normalizeBn = (str) =>
  String(str || '').normalize('NFC').toLowerCase().trim();

const normalizePuja = (str) =>
  String(str || '')
    .normalize('NFC')
    .replace(/শ্রী\s*শ্রী/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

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
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows;
};

export default function ExpensesPage() {
  const [selectedPuja, setSelectedPuja] = useState('কার্তিক পূজা');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');

  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // অ্যাডমিন ফর্ম স্টেট
  const [showAddModal, setShowAddModal] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('পূজা সামগ্রী');
  const [costInput, setCostInput] = useState('');
  const [pujaInput, setPujaInput] = useState('কার্তিক পূজা');
  const [yearInput, setYearInput] = useState(new Date().getFullYear());
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const [expenses, setExpenses] = useState([]);
  const [pronamiRecords, setPronamiRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetchData = async (syncUpcoming = false) => {
    setIsLoading(true);
    setIsError(false);
    try {
      const requests = [
        fetch(`${EXPENSES_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' }),
        fetch(`${PRONAMI_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' }),
      ];
      if (syncUpcoming) {
        requests.push(fetch(`${UPCOMING_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' }).catch(() => null));
      }

      const [expRes, proRes, upcomingRes] = await Promise.all(requests);
      if (!expRes.ok || !proRes.ok) {
        throw new Error('Sheet fetch failed');
      }

      let targetPujaName = '';
      if (syncUpcoming && upcomingRes && upcomingRes.ok) {
        const upText = await upcomingRes.text();
        const upRows = parseCSV(upText);
        if (upRows.length >= 2) {
          const upCols = upRows[1];
          // Column G (index 6) = ডিফল্ট পূজা, Column H (index 7) = ডিফল্ট বছর
          targetPujaName = upCols[6] || upCols[0] || '';
          const yearSource = upCols[7] || upCols[2] || upCols[1] || '';
          const yearMatch = yearSource.match(/[০-৯\d]{4}/)?.[0];
          const convertedYear = toNumber(yearMatch);
          if (convertedYear) setSelectedYear(convertedYear);
        }
      }

      const expText = await expRes.text();
      const expRows = parseCSV(expText);
      const parsedExpenses = [];

      for (let i = 1; i < expRows.length; i++) {
        const cols = expRows[i];
        if (cols.length >= 5 && cols[0]) {
          parsedExpenses.push({
            id: i,
            rowIndex: i + 1,
            title: cols[0],
            category: cols[1] || 'বিবিধ',
            cost: toNumber(cols[2]),
            puja: cols[3] || 'কার্তিক পূজা',
            year: toNumber(cols[4]) || new Date().getFullYear(),
          });
        }
      }
      setExpenses(parsedExpenses);

      const proText = await proRes.text();
      const proRows = parseCSV(proText);
      const parsedPronami = [];

      for (let i = 1; i < proRows.length; i++) {
        const cols = proRows[i];
        if (cols.length >= 5 && cols[0]) {
          parsedPronami.push({
            puja: cols[1] || 'কার্তিক পূজা',
            year: toNumber(cols[2]) || new Date().getFullYear(),
            paid: toNumber(cols[4]),
          });
        }
      }
      setPronamiRecords(parsedPronami);

      if (syncUpcoming && targetPujaName) {
        const allPujas = Array.from(
          new Set([...defaultPujas, ...parsedExpenses.map((e) => e.puja).filter(Boolean)])
        );
        const normTarget = normalizePuja(targetPujaName);
        const matchedPuja =
          allPujas.find((p) => normalizePuja(p) === normTarget) ||
          allPujas.find((p) => normTarget.includes(normalizePuja(p)) || normalizePuja(p).includes(normTarget));
        if (matchedPuja) setSelectedPuja(matchedPuja);
      }
    } catch (error) {
      console.error('ডাটা লোড করতে সমস্যা হয়েছে:', error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem('nmp_is_admin') === 'true') {
      setIsAdmin(true);
    }
    fetchData(true);
  }, []);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setIsAdmin(true);
      sessionStorage.setItem('nmp_is_admin', 'true');
      setShowPinModal(false);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('ভুল পিন কোড!');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setShowAddModal(false);
    sessionStorage.removeItem('nmp_is_admin');
  };

  const openAddModal = () => {
    setTitleInput('');
    setCategoryInput('পূজা সামগ্রী');
    setCostInput('');
    setPujaInput(selectedPuja);
    setYearInput(selectedYear);
    setSubmitMessage('');
    setShowAddModal(true);
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    const cleanTitle = titleInput.trim();
    const cleanCategory = categoryInput.trim() || 'বিবিধ';
    const cleanCost = toNumber(costInput);

    if (!cleanTitle || cleanCost <= 0) {
      setSubmitMessage('সঠিক বিবরণ ও টাকার পরিমাণ লিখুন।');
      return;
    }

    setSubmitting(true);
    setSubmitMessage('');

    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'add',
          description: cleanTitle,
          category: cleanCategory,
          amount: cleanCost,
          puja: pujaInput,
          year: String(yearInput),
        }),
      });

      setSubmitMessage('সফলভাবে সংরক্ষণ হয়েছে!');
      setTimeout(() => {
        setShowAddModal(false);
        setSelectedPuja(pujaInput);
        setSelectedYear(Number(yearInput));
        fetchData(false);
      }, 1200);
    } catch (error) {
      console.error('খরচ যোগ করতে সমস্যা হয়েছে:', error);
      setSubmitMessage('সংরক্ষণ করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (item) => {
    if (!isAdmin) return;
    const confirmed = window.confirm(
      `"${item.title}" (${item.cost} টাকা) — এই খরচটি কি মুছে ফেলতে চান?`
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'delete',
          rowIndex: item.rowIndex,
          description: item.title,
          puja: item.puja,
          year: String(item.year),
        }),
      });

      setTimeout(() => {
        setDeletingId(null);
        fetchData(false);
      }, 1200);
    } catch (error) {
      console.error('খরচ মুছতে সমস্যা হয়েছে:', error);
      setDeletingId(null);
      alert('মুছে ফেলতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    }
  };

  const pujas = Array.from(
    new Set([...defaultPujas, ...expenses.map((e) => e.puja).filter(Boolean)])
  );

  const currentExpenses = expenses.filter(
    (e) =>
      normalizePuja(e.puja) === normalizePuja(selectedPuja) &&
      Number(e.year) === Number(selectedYear)
  );
  const totalExpense = currentExpenses.reduce((sum, item) => sum + item.cost, 0);

  const currentIncomeRecords = pronamiRecords.filter(
    (r) =>
      normalizePuja(r.puja) === normalizePuja(selectedPuja) &&
      Number(r.year) === Number(selectedYear)
  );
  const totalIncome = currentIncomeRecords.reduce((sum, item) => sum + item.paid, 0);

  const netBalance = totalIncome - totalExpense;

  const filteredExpenses = currentExpenses.filter(
    (item) =>
      normalizeBn(item.title).includes(normalizeBn(searchQuery)) ||
      normalizeBn(item.category).includes(normalizeBn(searchQuery))
  );

  const pujaHeading = selectedPuja === 'কীর্তন' ? 'কীর্তন-এর' : `${selectedPuja}র`;

  return (
    <main className="min-h-screen bg-gray-50 print:bg-transparent text-gray-800 relative">
      <div className="print:hidden">
        <Navbar />
      </div>

      {/* 🖨️ শুধুমাত্র প্রিন্ট / PDF করার সময় ব্যাকগ্রাউন্ডে আবছা লোগো দেখাবে */}
      <div className="hidden print:flex fixed inset-0 items-center justify-center pointer-events-none z-0">
        <img
          src="/logo.png"
          alt="Watermark"
          className="w-80 h-80 object-contain opacity-15"
        />
      </div>

      <div className="max-w-4xl mx-auto py-3 sm:py-6 md:py-8 px-2.5 sm:px-4 relative z-10">
        
        {/* টপ বার */}
        <div className="flex flex-wrap justify-between items-center gap-1.5 sm:gap-2 mb-3 sm:mb-5 print:hidden">
          <Link href="/" className="inline-flex items-center text-purple-700 hover:text-purple-900 font-medium text-xs sm:text-sm">
            ← হোমে ফিরে যান
          </Link>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => window.print()}
              title="তালিকাটি প্রিন্ট বা PDF হিসেবে সেভ করুন"
              className="text-[11px] sm:text-xs bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer"
            >
              <span>🖨️</span> প্রিন্ট / PDF
            </button>

            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={openAddModal}
                  className="text-[11px] sm:text-xs bg-purple-700 hover:bg-purple-800 text-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full font-bold transition flex items-center gap-1 shadow-sm cursor-pointer"
                >
                  <span>+</span> নতুন খরচ
                </button>
                <a
                  href={EXPENSES_EDIT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] sm:text-xs bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full font-bold transition flex items-center gap-1 shadow-sm"
                >
                  <span>📊</span> শিট এডিট
                </a>
                <button
                  onClick={handleAdminLogout}
                  className="text-[11px] sm:text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2.5 py-1 sm:py-1.5 rounded-full cursor-pointer"
                >
                  লগআউট
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowPinModal(true)}
                className="text-[11px] sm:text-xs text-purple-700 hover:text-purple-900 bg-purple-50 border border-purple-200 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full font-semibold transition cursor-pointer"
              >
                🔒 অ্যাডমিন
              </button>
            )}

            <button
              onClick={() => fetchData(false)}
              disabled={isLoading}
              title="নতুন ডাটা লোড করতে ক্লিক করুন"
              className="text-[11px] sm:text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full font-semibold transition flex items-center gap-1 cursor-pointer"
            >
              <span className={isLoading ? 'animate-spin' : ''}>🔄</span> {isLoading ? '...' : 'রিফ্রেশ'}
            </button>
          </div>
        </div>

        {/* হেডার ব্যানার (মোবাইলে কম্প্যাক্ট) */}
        <div className="bg-gradient-to-r from-purple-700 to-indigo-600 print:bg-none print:bg-transparent print:border-2 print:border-purple-700 print:shadow-none text-white print:text-gray-900 p-3.5 sm:p-5 md:p-8 rounded-2xl sm:rounded-3xl shadow-md mb-4 sm:mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 sm:gap-2 print:hidden">
              <span className="bg-white/20 text-purple-200 text-[10px] sm:text-[11px] px-2 py-0.5 sm:px-2.5 rounded font-bold">ব্যয়-বিবরণ</span>
              <span className="bg-green-500/80 text-white text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span> লাইভ হিসাব
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-purple-200 print:text-gray-700 font-semibold">
              নবজাগরণ একতা সংঘ
            </span>
          </div>

          <h1 className="text-lg sm:text-2xl md:text-3xl font-extrabold mt-1 sm:mt-2 leading-tight print:text-purple-800">
            নবীন মহাজন পাড়া — {selectedPuja} ({selectedYear})
          </h1>
          <p className="text-purple-100 print:text-gray-700 text-[11px] sm:text-xs md:text-sm mt-0.5 sm:mt-1 leading-snug">
            ব্যয়ের পূর্ণাঙ্গ বিবরণী ও অবশিষ্ট তহবিলের হিসাব খাতা
          </p>
        </div>

        {/* মূল বক্স */}
        <div className="bg-white/95 print:bg-transparent rounded-2xl shadow print:shadow-none border border-gray-100 p-3 sm:p-5 md:p-6">
          
          {/* ফিল্টার */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2.5 sm:gap-3 mb-4 sm:mb-5 pb-3 sm:pb-4 border-b print:hidden">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-800">📋 {pujaHeading} হিসাব</h2>
              <p className="text-[11px] sm:text-xs text-gray-500">
                পূজা ও বছর পরিবর্তন করে আর্থিক বিবরণী দেখুন।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="flex items-center gap-1 flex-1 sm:flex-initial">
                <span className="text-xs font-semibold text-gray-600">পূজা:</span>
                <select
                  value={selectedPuja}
                  onChange={(e) => setSelectedPuja(e.target.value)}
                  className="w-full bg-gray-100 border border-gray-300 text-xs sm:text-sm rounded-lg p-1.5 sm:p-2 font-medium outline-none"
                >
                  {pujas.map((p, idx) => (
                    <option key={idx} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-gray-600">বছর:</span>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="bg-gray-100 border border-gray-300 text-xs sm:text-sm rounded-lg p-1.5 sm:p-2 font-medium outline-none"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ৩টি কার্ড */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-5">
            
            <div className="bg-blue-50/90 border border-blue-200 rounded-xl p-2 sm:p-4 text-center">
              <span className="text-[10px] sm:text-xs text-blue-700 font-bold uppercase block">মোট আদায়</span>
              <div className="text-sm sm:text-2xl font-black text-blue-900 mt-0.5">
                {totalIncome} ৳
              </div>
            </div>

            <div className="bg-red-50/90 border border-red-200 rounded-xl p-2 sm:p-4 text-center">
              <span className="text-[10px] sm:text-xs text-red-700 font-bold uppercase block">মোট খরচ</span>
              <div className="text-sm sm:text-2xl font-black text-red-900 mt-0.5">
                {totalExpense} ৳
              </div>
            </div>

            <div className={`rounded-xl p-2 sm:p-4 text-center border ${
              netBalance >= 0 
                ? 'bg-green-50/90 border-green-200' 
                : 'bg-amber-50/90 border-amber-300'
            }`}>
              <span className={`text-[10px] sm:text-xs font-bold uppercase block ${
                netBalance >= 0 ? 'text-green-700' : 'text-amber-800'
              }`}>
                {netBalance >= 0 ? 'অবশিষ্ট জমা' : 'ঘাটতি'}
              </span>
              <div className={`text-sm sm:text-2xl font-black mt-0.5 ${
                netBalance >= 0 ? 'text-green-800' : 'text-red-700'
              }`}>
                {netBalance >= 0 ? `${netBalance} ৳` : `- ${Math.abs(netBalance)} ৳`}
              </div>
            </div>

          </div>

          {/* 🔍 সার্চ বার */}
          <div className="relative mb-4 print:hidden">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 text-sm">
              🔍
            </span>
            <input
              type="text"
              placeholder="খরচের বিবরণ বা ক্যাটাগরি দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl outline-none focus:border-purple-600 bg-gray-50 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            )}
          </div>

          {/* টেবিল */}
          <div className="w-full overflow-x-auto">
            {isLoading ? (
              <div className="py-12 text-center text-gray-500 text-sm flex flex-col items-center gap-2">
                <Loader text="হিসাব লোড হচ্ছে..." />
              </div>
            ) : isError ? (
              <div className="py-8 text-center text-red-600 text-sm">
                গুগল শিট লোড করতে সমস্যা হয়েছে।
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-100/90 text-gray-700 text-[11px] sm:text-xs uppercase">
                  <tr>
                    <th className="py-2.5 px-1 sm:px-3 w-7 sm:w-10 text-center">#</th>
                    <th className="py-2.5 px-1.5 sm:px-3">খরচের বিবরণ / খাত</th>
                    <th className="py-2.5 px-1 sm:px-3 text-center">ক্যাটাগরি</th>
                    <th className="py-2.5 px-1.5 sm:px-3 text-right">খরচ</th>
                    {isAdmin && (
                      <th className="py-2.5 px-1 sm:px-2 text-center print:hidden w-10">মুছুন</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={isAdmin ? 5 : 4} className="py-8 text-center text-gray-400 text-sm">
                        {searchQuery
                          ? `"${searchQuery}" এর সাথে কোনো খরচের রেকর্ড মিলছে না।`
                          : `${selectedPuja} (${selectedYear}) তে গুগল শিটে কোনো খরচের এন্ট্রি নেই।`}
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((item, index) => (
                      <tr key={item.id} className="even:bg-orange-100/50 hover:bg-orange-100 transition-colors">
                        <td className="py-2.5 px-1 sm:px-3 text-center text-gray-400 text-[11px] sm:text-xs">
                          {index + 1}
                        </td>
                        <td className="py-2.5 px-1.5 sm:px-3 font-semibold text-gray-800 leading-tight">
                          {item.title}
                        </td>
                        <td className="py-2.5 px-1 sm:px-3 text-center whitespace-nowrap">
                          <span className="text-[10px] sm:text-xs bg-purple-50 text-purple-700 font-medium px-2 py-0.5 rounded-full border border-purple-200">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-1.5 sm:px-3 text-right font-bold text-red-600 whitespace-nowrap">
                          {item.cost}
                        </td>
                        {isAdmin && (
                          <td className="py-2.5 px-1 sm:px-2 text-center print:hidden">
                            <button
                              onClick={() => handleDeleteExpense(item)}
                              disabled={deletingId === item.id}
                              title="খরচটি মুছে ফেলুন"
                              className="p-1 rounded-lg text-red-600 hover:bg-red-100 transition cursor-pointer disabled:opacity-40"
                            >
                              {deletingId === item.id ? '⏳' : '🗑️'}
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>

      {/* অ্যাডমিন পিন মডাল */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-800 mb-1">অ্যাডমিন প্রবেশ</h3>
            <p className="text-xs text-gray-500 mb-4">গুগল শিট খুলতে ৪ ডিজিটের পিন লিখুন।</p>
            
            <form onSubmit={handleAdminLogin}>
              <input
                type="password"
                inputMode="numeric"
                placeholder="••••"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg text-center tracking-widest text-2xl font-bold outline-none focus:border-purple-600 mb-2"
                autoFocus
              />
              {pinError && <p className="text-xs text-red-600 mb-3">{pinError}</p>}
              
              <div className="flex gap-2 justify-end mt-4">
                <button
                  type="button"
                  onClick={() => { setShowPinModal(false); setPinError(''); setPinInput(''); }}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-purple-700 hover:bg-purple-800 text-white font-medium rounded-lg cursor-pointer"
                >
                  প্রবেশ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* নতুন খরচ যোগ করার মডাল (শুধুমাত্র অ্যাডমিন) */}
      {isAdmin && showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 print:hidden">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-purple-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-purple-900">নতুন পূজার খরচ যোগ করুন</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">পূজা</label>
                  <select
                    value={pujaInput}
                    onChange={(e) => setPujaInput(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-gray-50 outline-none focus:border-purple-600"
                  >
                    {pujas.map((p, idx) => (
                      <option key={idx} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">বছর</label>
                  <select
                    value={yearInput}
                    onChange={(e) => setYearInput(Number(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-gray-50 outline-none focus:border-purple-600"
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">খরচের বিবরণ / খাত</label>
                <input
                  type="text"
                  required
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="যেমন: সাউন্ড, প্রতিমা, বাজার..."
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">ক্যাটাগরি</label>
                <input
                  type="text"
                  list="puja-expense-categories"
                  required
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  placeholder="ক্যাটাগরি লিখুন বা বাছাই করুন..."
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-purple-600"
                />
                <datalist id="puja-expense-categories">
                  {categoryPresets.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">খরচ (টাকা)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={costInput}
                  onChange={(e) => setCostInput(e.target.value)}
                  placeholder="যেমন: 1500"
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-purple-600"
                />
              </div>

              {submitMessage && (
                <p className={`text-xs font-semibold ${submitMessage.includes('সফল') ? 'text-green-600' : 'text-red-600'}`}>
                  {submitMessage}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  disabled={submitting}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm bg-purple-700 hover:bg-purple-800 text-white font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}