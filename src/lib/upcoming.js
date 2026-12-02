import { parseCSV } from './csv';

const UPCOMING_CSV_URL =
  'https://docs.google.com/spreadsheets/d/1MfcYYDbAsRddIz5zszFvcT9EzIX-8QZ8KTs8doOyW1Q/gviz/tq?tqx=out:csv';
const CACHE_KEY = 'nmp_cache_upcoming';

let pending = null;

// শেষবার জমানো সারি (পেজ খুলতেই দেখানোর জন্য)
export const readUpcomingCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

// Banner ও UpcomingPuja দুজনে ডাকলেও শিটের অনুরোধ একটাই যায়
export const fetchUpcomingRow = () => {
  if (pending) return pending;

  pending = (async () => {
    try {
      const res = await fetch(`${UPCOMING_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const rows = parseCSV(await res.text());
      const cols = rows[1] || null;
      if (cols) {
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(cols));
        } catch {}
      }
      return cols;
    } catch (err) {
      console.error('আসন্ন পূজার তথ্য লোড ব্যর্থ:', err);
      return null;
    }
  })();

  // কয়েক সেকেন্ড পরে আবার নতুন অনুরোধ যেতে দেওয়া
  setTimeout(() => {
    pending = null;
  }, 5000);

  return pending;
};