/** Moi calculator helpers (public site page /moi-calculator). */

/**
 * Moi is usually given in amounts ending in 1 (₹101, ₹501, ₹1,001). Rounds up to the next sensible
 * step (₹100 below ₹2,000, ₹500 below ₹10,000, then ₹1,000) and adds the 1.
 */
export const auspicious = (amount) => {
  const a = Math.max(0, Number(amount) || 0);
  if (a <= 0) return 0;
  const step = a < 2000 ? 100 : a < 10000 ? 500 : 1000;
  const base = Math.ceil(Math.max(a - 1, 1) / step) * step;
  return base + 1;
};

/** Amounts from any text: "500 1001, 2,001" → [500, 1001, 2001]. Commas inside numbers are kept. */
export const amountsIn = (text) =>
  (String(text).match(/\d{1,3}(?:,\d{2,3})+(?!\d)|\d+/g) || []).map((s) => Number(s.replace(/,/g, ''))).filter((n) => n > 0);
