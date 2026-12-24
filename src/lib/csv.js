const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

// ঘরের ভেতরে Enter বা কমা থাকলেও সারি ঠিক রাখে
export const parseCSV = (text) => {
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
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
};

export const normalizeBn = (str) =>
  String(str || '').normalize('NFC').toLowerCase().trim();

export const toEnglishDigits = (str) =>
  String(str || '').replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

export const toNumber = (str) => {
  if (str === null || str === undefined || str === '') return 0;
  const cleaned = toEnglishDigits(str).replace(/,/g, '').trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const toBanglaNumber = (num) => {
  if (num === null || num === undefined || num === '') return '০';
  const value = Number(num);
  if (!Number.isFinite(value)) return '০';
  const formatted = value.toLocaleString('en-IN');
  return formatted.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
};