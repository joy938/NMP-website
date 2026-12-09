import { NextResponse } from 'next/server';

const SHEETS = {
  upcoming: 'https://docs.google.com/spreadsheets/d/1MfcYYDbAsRddIz5zszFvcT9EzIX-8QZ8KTs8doOyW1Q/export?format=csv',
  scheduleMain: 'https://docs.google.com/spreadsheets/d/1SjJ-aX9FCOVaydDqCyOzZSK9OR5TbWpsAmKfjQ-ptxg/export?format=csv&gid=0',
  scheduleYearly: 'https://docs.google.com/spreadsheets/d/1SjJ-aX9FCOVaydDqCyOzZSK9OR5TbWpsAmKfjQ-ptxg/export?format=csv&gid=303533417',
  pronami: 'https://docs.google.com/spreadsheets/d/1JRNTuGcVo940s1-qNtI4lWwS8VzZ3XxpNtzPF1IBX2A/export?format=csv',
  sanghaChanda: 'https://docs.google.com/spreadsheets/d/1FkY0Kq9EI7Xbepcjq9zlZGC2vqhANNAGFiz1MBxy0-4/export?format=csv',
  sanghaExpenses: 'https://docs.google.com/spreadsheets/d/1tilHw5ch_Br3JS_Y8e0pRGrD5selpwlIIbVLyS2CN7Q/export?format=csv',
  pujaExpenses: 'https://docs.google.com/spreadsheets/d/1g0RHelPy7pBIOncuU7UAOcXz9llWjiRoBZBybMblxg4/export?format=csv',
  smaranika: 'https://docs.google.com/spreadsheets/d/195i0GHHAcqHF4-ozdwHWMD9JFXad5XdZZUbHmzadeOM/export?format=csv&gid=0',
  gallery: 'https://docs.google.com/spreadsheets/d/1oqiuDanj6k0jTiqPYzIdWe7nAVWuS1KPgOUNKjwOFiY/export?format=csv&gid=0',
  faq: 'https://docs.google.com/spreadsheets/d/1pipuhZv5NLZ6YHg_E1eYpZ_NPW-rnMWM_sPkD-R8sAQ/export?format=csv',
};

const UNANSWERED_LOG_URL =
  'https://script.google.com/macros/s/AKfycbweQSVrBfEPINbO8d9IqIsOdL5Tz_djE6_BIxXx4zcfF0TCGYDql8Oi5fS4w_wc3pXr/exec';

let contextCache = { text: '', fetchedAt: 0 };

const normalizeBn = (str) => String(str || '').normalize('NFC').toLowerCase().trim();

const toNum = (str) => {
  if (!str) return 0;
  const bn = '০১২৩৪৫৬৭৮৯';
  const en = String(str).replace(/[০-৯]/g, (d) => bn.indexOf(d)).replace(/,/g, '').trim();
  return Number(en) || 0;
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

async function fetchCSV(url) {
  try {
    const res = await fetch(`${url}&t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return [];
    return parseCSV(await res.text());
  } catch {
    return [];
  }
}

async function logUnansweredQuestion(question) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    await fetch(UNANSWERED_LOG_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      signal: controller.signal,
    });
  } catch {
    // অজানা প্রশ্ন সেভ করতে ব্যর্থ হলেও ইউজারকে স্বাভাবিক উত্তর দেখাবে
  } finally {
    clearTimeout(timer);
  }
}

async function getLiveSiteContext() {
  const now = Date.now();
  if (contextCache.text && now - contextCache.fetchedAt < 60 * 1000) {
    return contextCache.text;
  }

  const [
    upRows,
    schedMainRows,
    schedYearlyRows,
    proRows,
    chandaRows,
    sExpRows,
    pExpRows,
    smaranikaRows,
    galleryRows,
    faqRows,
  ] = await Promise.all([
    fetchCSV(SHEETS.upcoming),
    fetchCSV(SHEETS.scheduleMain),
    fetchCSV(SHEETS.scheduleYearly),
    fetchCSV(SHEETS.pronami),
    fetchCSV(SHEETS.sanghaChanda),
    fetchCSV(SHEETS.sanghaExpenses),
    fetchCSV(SHEETS.pujaExpenses),
    fetchCSV(SHEETS.smaranika),
    fetchCSV(SHEETS.gallery),
    fetchCSV(SHEETS.faq),
  ]);

  const currentYear = new Date().getFullYear();

  // ১. আসন্ন পূজা
  let upcomingText = 'তথ্য নেই';
  if (upRows.length >= 2) {
    const c = upRows[1];
    upcomingText = `নাম: ${c[0] || ''}, বাংলা তারিখ: ${c[1] || ''}, কাউন্টডাউন তারিখ: ${c[2] || ''}, স্থান: ${c[3] || ''}, বার্তা: ${c[4] || ''}, বিশেষ ঘোষণা: ${c[5] || 'নেই'}`;
  }

  // ২. মূল ও দৈনিক পূজার সময়সূচি (gid=0)
  const mainScheduleList = schedMainRows
    .slice(1)
    .filter((r) => r.some((cell) => cell))
    .map((r) => `- ${r.filter(Boolean).join(' | ')}`)
    .join('\n');

  // ৩. বাৎসরিক সূচি ও মন্ত্র (gid=303533417)
  const yearlyList = schedYearlyRows
    .slice(1)
    .filter((r) => r[0])
    .map((r) => `- ${r[0]}: ${r[1] || ''} (${r[2] || ''}) | পুষ্পাঞ্জলি মন্ত্র: ${r[3] || 'নেই'} | প্রণাম মন্ত্র: ${r[4] || 'নেই'}`)
    .join('\n');

  // ৪. সংঘের ফান্ড ও সব বছরের সদস্যদের চাঁদার হিসাব
  let sanghaIncome = 0;
  const memberByYear = {};
  for (let i = 1; i < chandaRows.length; i++) {
    const r = chandaRows[i];
    if (!r[0]) continue;
    const yr = toNum(r[2]) || currentYear;
    const s = normalizeBn(r[3]);
    const paid = s === 'প' || s.includes('পরিশোধ') || s === '50' || s === '৫০';
    if (paid) sanghaIncome += 50;

    if (!memberByYear[yr]) memberByYear[yr] = {};
    if (!memberByYear[yr][r[0]]) memberByYear[yr][r[0]] = { paid: 0, dueMonths: [] };
    if (paid) memberByYear[yr][r[0]].paid += 1;
    else if (r[1]) memberByYear[yr][r[0]].dueMonths.push(r[1]);
  }

  let sanghaExpTotal = 0;
  const sanghaExpItems = [];
  for (let i = 1; i < sExpRows.length; i++) {
    const r = sExpRows[i];
    if (!r[0] && !r[1]) continue;
    const amt = toNum(r[1]);
    sanghaExpTotal += amt;
    sanghaExpItems.push(`${r[0]} (${amt} টাকা, ${r[2] || ''})`);
  }

  const memberSummaryAllYears = Object.keys(memberByYear)
    .sort((a, b) => Number(b) - Number(a))
    .map((yr) => {
      const lines = Object.entries(memberByYear[yr]).map(
        ([name, info]) =>
          `  * ${name}: ${info.paid} মাস পরিশোধ (${info.paid * 50} টাকা)${
            info.dueMonths.length ? `, বাকি মাস: ${info.dueMonths.join(', ')}` : ', কোনো বকেয়া নেই'
          }`
      );
      return `[${yr} সাল]\n${lines.join('\n')}`;
    })
    .join('\n');

  // ৫. প্রণামী (সকল বছর + পূজা + সকল দাতার সম্পূর্ণ তালিকা)
  const pronamiSummaryMap = {};
  const donorList = [];
  for (let i = 1; i < proRows.length; i++) {
    const r = proRows[i];
    if (!r[0]) continue;
    const puja = r[1] || 'কার্তিক পূজা';
    const yr = toNum(r[2]) || currentYear;
    const pledged = toNum(r[3]);
    const paid = toNum(r[4]);
    const due = Math.max(0, pledged - paid);
    const key = `${puja} (${yr})`;
    if (!pronamiSummaryMap[key]) pronamiSummaryMap[key] = { pledged: 0, paid: 0, due: 0 };
    pronamiSummaryMap[key].pledged += pledged;
    pronamiSummaryMap[key].paid += paid;
    pronamiSummaryMap[key].due += due;

    donorList.push(`${r[0]} [${puja}, ${yr}]: ধার্য ${pledged}, দিয়েছে ${paid}, বকেয়া ${due}`);
  }

  // ৬. পূজার খরচ (মোট + খাতওয়ারি বিস্তারিত)
  const pujaExpSummaryMap = {};
  const pujaExpItems = [];
  for (let i = 1; i < pExpRows.length; i++) {
    const r = pExpRows[i];
    if (!r[0]) continue;
    const cost = toNum(r[2]);
    const puja = r[3] || 'কার্তিক পূজা';
    const yr = toNum(r[4]) || currentYear;
    const key = `${puja} (${yr})`;
    pujaExpSummaryMap[key] = (pujaExpSummaryMap[key] || 0) + cost;
    pujaExpItems.push(`${r[0]} (${r[1] || 'সাধারণ'}): ${cost} টাকা [${puja}, ${yr}]`);
  }

  // ৭. স্মরণিকা
  const smaranikaList = smaranikaRows
    .slice(1)
    .filter((r) => r[0])
    .map((r) => `- ${r.filter(Boolean).join(' | ')}`)
    .join('\n');

  // ৮. গ্যালারি
  const galleryItems = galleryRows.slice(1).filter((r) => r.some((cell) => cell));
  const gallerySummary = galleryItems
    .map((r) => `- ${r.slice(0, 4).filter(Boolean).join(' | ')}`)
    .join('\n');

  // ৯. পাড়ার সাধারণ তথ্য ও প্রশ্নোত্তর (FAQ শিট)
  const faqList = faqRows
    .slice(1)
    .filter((r) => r[0] || r[1])
    .map((r) => `- ${r[0] ? `${r[0]}: ` : ''}${r[1] || ''}`)
    .join('\n');

  const contextText = `
আজকের তারিখ: ${new Date().toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka' })}
ওয়েবসাইট: নবীন মহাজন পাড়া ও নবজাগরণ একতা সংঘ (প্রতিষ্ঠা: ২০২৪)

ওয়েবসাইটের পেজসমূহ:
- হোম (/), পূজার সময়সূচী (/schedule), সংঘের বিবরণ ও চাঁদা (/sangha), সংঘের খরচ (/sangha/expenses), পূজার প্রণামী (/pronami), পূজার খরচ (/expenses), গ্যালারি (/gallery), স্মরণিকা (/smaranika), খেলার আসর (/play - প্রদীপ ধরো, কাটাকুটি ও মিনার সাজাও)।

আসন্ন পূজা:
${upcomingText}

পূজার মূল/দৈনিক সময়সূচি:
${mainScheduleList || 'তথ্য নেই'}

বাৎসরিক পূজার সূচি ও মন্ত্র:
${yearlyList || 'তথ্য নেই'}

নবজাগরণ একতা সংঘ ফান্ড সারসংক্ষেপ (মাসিক চাঁদা ৫০ টাকা):
- মোট চাঁদা আদায়: ${sanghaIncome} টাকা, মোট সংঘের খরচ: ${sanghaExpTotal} টাকা
- অবশিষ্ট ফান্ড: ${sanghaIncome - sanghaExpTotal} টাকা
- সংঘের খরচ তালিকা: ${sanghaExpItems.join('; ') || 'নেই'}

সংঘ সদস্যদের চাঁদার হিসাব (সকল বছর):
${memberSummaryAllYears || 'তথ্য নেই'}

পূজা ভিত্তিক মোট প্রণামী সারসংক্ষেপ:
${Object.entries(pronamiSummaryMap).map(([k, v]) => `- ${k}: ধার্য ${v.pledged} টাকা, আদায় ${v.paid} টাকা, বকেয়া ${v.due} টাকা`).join('\n') || 'তথ্য নেই'}

প্রণামী দাতাদের সম্পূর্ণ তালিকা (সকল বছর):
${donorList.join('\n') || 'তথ্য নেই'}

পূজা ভিত্তিক মোট খরচ:
${Object.entries(pujaExpSummaryMap).map(([k, v]) => `- ${k}: মোট খরচ ${v} টাকা`).join('\n') || 'তথ্য নেই'}

পূজার খরচের খাতওয়ারি তালিকা:
${pujaExpItems.join('\n') || 'তথ্য নেই'}

স্মরণিকা (প্রয়াত স্বজনদের তথ্য):
${smaranikaList || 'তথ্য নেই'}

গ্যালারি (মোট ${galleryItems.length}টি এন্ট্রি):
${gallerySummary || 'তথ্য নেই'}

পাড়ার সাধারণ তথ্য ও প্রশ্নোত্তর (FAQ):
${faqList || 'তথ্য নেই'}

গুরুত্বপূর্ণ তথ্য ও ফর্ম:
- অ্যাপ ইনস্টল: Chrome মেনু (⋮) -> Install app / Add to Home screen -> Install।
- ছবি আপলোড: গ্যালারি পেজ (/gallery) থেকে বা https://forms.gle/9uzx4Vxryax699wVA।
- স্মরণিকা তথ্য যোগ: স্মরণিকা পেজ (/smaranika) থেকে বা https://forms.gle/EB5DWj56avu6H58r5 (অ্যাডমিন যাচাইয়ের পর যুক্ত হয়)।
- অভিযোগ/পরামর্শ: https://forms.gle/ecekat2Lqb7kVv3ZA।`.trim();

  contextCache = { text: contextText, fetchedAt: now };
  return contextText;
}

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'সার্ভারে GEMINI_API_KEY সেট করা নেই।' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const message = String(body?.message || '').trim();
    const history = Array.isArray(body?.history) ? body.history.slice(-4) : [];

    if (!message) {
      return NextResponse.json({ error: 'প্রশ্ন লিখুন।' }, { status: 400 });
    }

    const siteContext = await getLiveSiteContext();

    const systemInstruction = `তুমি "নবীন মহাজন পাড়া" ও "নবজাগরণ একতা সংঘ" ওয়েবসাইটের অফিসিয়াল বাংলা সহায়ক AI বট।
নিয়মাবলী:
১. ব্যবহারকারী বাংলা, Banglish (যেমন: "puja kobe", "chanda koto baki") বা ইংরেজি যে ভাষাতেই লিখুক না কেন, তুমি সবসময় ভদ্র, স্পষ্ট ও সংক্ষিপ্ত **বাংলায়** উত্তর দেবে।
২. নিচে দেওয়া লাইভ ডেটা থেকেই কেবল তথ্য ও হিসাব বলবে। কোনো সংখ্যা, তারিখ বা নাম কখনোই নিজে থেকে বানিয়ে বলবে না।
৩. যদি প্রশ্নের উত্তর নিচের লাইভ ডেটাতে একেবারেই না থাকে, তাহলে কোনো বাড়তি কথা না লিখে হুবহু শুধু এই কোডটি লিখবে: [[UNANSWERED]]
৪. নাম Banglish-এ লিখলে (যেমন "roni sen" -> "রনি সেন") বাংলা নামের সাথে মিলিয়ে সঠিক ব্যক্তির হিসাব বের করবে।
৫. উত্তর ২–৫ লাইনের মধ্যে সংক্ষিপ্ত ও সম্পূর্ণ রাখবে।

লাইভ ওয়েবসাইট ডেটা:
${siteContext}`;

    const contents = [
      ...history.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: String(m.text || '') }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 2048,
            thinkingConfig: {
              thinkingLevel: 'minimal',
            },
          },
        }),
      }
    );

    if (geminiRes.status === 429) {
      return NextResponse.json(
        { reply: 'এখন অনেক মানুষ একসাথে প্রশ্ন করছেন, অনুগ্রহ করে ১০–১৫ সেকেন্ড পর আবার চেষ্টা করুন।' },
        { status: 200 }
      );
    }

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', errText);
      return NextResponse.json(
        { reply: 'দুঃখিত, এই মুহূর্তে উত্তর তৈরি করতে সমস্যা হচ্ছে। একটু পর চেষ্টা করুন।' },
        { status: 200 }
      );
    }

    const data = await geminiRes.json();
    const rawReply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

    const isUnanswered =
      !rawReply ||
      rawReply.includes('[[UNANSWERED]]') ||
      rawReply.includes('বর্তমানে এই তথ্যটি নেই') ||
      rawReply.includes('তথ্যটি বর্তমানে শিটে নেই');

    if (isUnanswered) {
      await logUnansweredQuestion(message);
      return NextResponse.json({
        reply: 'দুঃখিত, আমার কাছে বর্তমানে এই তথ্যটি নেই।',
      });
    }

    return NextResponse.json({ reply: rawReply });
  } catch (err) {
    console.error('Chat route error:', err);
    return NextResponse.json(
      { reply: 'সার্ভারে সাময়িক সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}