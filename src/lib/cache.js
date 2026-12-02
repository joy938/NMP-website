// ব্রাউজারে ডাটা জমিয়ে রাখার ছোট সহায়ক। ব্যর্থ হলে চুপচাপ এড়িয়ে যায়।
export const readCache = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const writeCache = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};