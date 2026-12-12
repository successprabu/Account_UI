/**
 * DigiMoi plans, shared by the public pricing page (site/), the checkout in the app and the tests. Prices here are only
 * for showing: the server sets what Razorpay charges (Plans:PassPrice, AutoPayService.Prices).
 * Text is English; pages pass it through their translator (t / tx).
 */

export const MOI_PRICES = { pass: 299, standard: 999, premium: 1999 };
export const PASS_DAYS = 90;
export const PASS_HELPERS = 5;
export const AI_PAGES_PER_YEAR = 300;

/** The four DigiMoi plan cards, in order. cycle: trial | once | yearly. */
export const MOI_PLANS = [
  {
    id: 'free',
    name: 'Free trial',
    cycle: 'trial',
    price: 0,
    period: '7 days',
    description: 'Try DigiMoi before you pay',
    features: [
      [true, '1 function, up to 300 entries'],
      [true, 'Admin only (no helpers)'],
      [true, 'All function-day features'],
      [true, 'Moi to return, during the trial'],
      [false, 'AI notebook reading and voice entry'],
    ],
    buttonText: 'Start free trial',
  },
  {
    id: 'pass',
    name: 'Function Pass',
    cycle: 'once',
    price: MOI_PRICES.pass,
    period: 'once, for one function',
    description: 'For one wedding or function',
    features: [
      [true, 'Unlimited entries for that function'],
      [true, 'Up to 5 helper users'],
      [true, 'All function-day features'],
      [true, 'Open until 90 days after the function'],
      [true, 'Records and reports kept forever'],
      [false, 'Moi to return and reminders'],
    ],
    buttonText: 'Buy the pass',
    note: 'One-time payment. No AutoPay.',
  },
  {
    id: 'standard',
    name: 'Standard',
    cycle: 'yearly',
    price: MOI_PRICES.standard,
    period: '/year',
    popular: true,
    description: 'For families with several functions a year',
    features: [
      [true, 'Unlimited functions and entries'],
      [true, 'Up to 5 helper users'],
      [true, 'All function-day features'],
      [true, 'Moi to return with phone reminders'],
      [true, 'Old notebooks typed in by hand'],
      [false, 'AI notebook reading and voice entry'],
    ],
    buttonText: 'Choose Standard',
  },
  {
    id: 'premium',
    name: 'Premium',
    cycle: 'yearly',
    price: MOI_PRICES.premium,
    period: '/year',
    description: 'For organisers, printers, halls and big families',
    features: [
      [true, 'Everything in Standard'],
      [true, 'Unlimited helper users'],
      [true, 'AI: read old notebooks from photos (300 pages a year)'],
      [true, 'AI: say the whole entry by voice'],
      [true, 'Your name on slips, moi book and thank-you cards'],
      [true, 'Moi given vs received by village and by year'],
      [true, 'Priority WhatsApp support, also on the function day'],
    ],
    buttonText: 'Choose Premium',
  },
];

/** Compare table: label, then Free trial, Pass, Standard, Premium (true / false / text). */
export const MOI_COMPARE = [
  ['Price', 'Free, 7 days', '₹299 once', '₹999 a year', '₹1,999 a year'],
  ['Functions', '1', '1', 'Unlimited', 'Unlimited'],
  ['Entries', 'Up to 300', 'Unlimited', 'Unlimited', 'Unlimited'],
  ['Helper users', 'None', 'Up to 5', 'Up to 5', 'Unlimited'],
  ['Counter mode, receipt slips, QR guest entry', true, true, true, true],
  ['WhatsApp thank-you with receipt link', true, true, true, true],
  ['Moi book with front page, summary card', true, true, true, true],
  ['Live totals link, invitations with replies, gold value', true, true, true, true],
  ['Reports, PDF and Excel', true, true, true, true],
  ['Moi to return list and phone reminders', 'During the trial', false, true, true],
  ['Old notebooks typed in by hand', false, false, true, true],
  ['AI: read old notebooks from photos', false, false, false, '300 pages a year'],
  ['AI: say the whole entry by voice', false, false, false, true],
  ['Your name on slips, moi book and thank-you cards', false, false, false, true],
  ['Moi given vs received by village and by year', false, false, false, true],
  ['Support', 'Help & support', 'Help & support', 'Reply within 24 hours', 'Priority WhatsApp'],
];

/** How the Function Pass works: shown on the pricing page and ticked before paying. */
export const PASS_TERMS = [
  'The pass is for one function that you choose before paying. It cannot be moved to another function.',
  'After payment, that function takes unlimited entries straight away.',
  'Entries stay open until 90 days after the function date (or 90 days from today if the function date has passed). After that the function is closed for new entries.',
  'Your records, reports, PDF and Excel downloads and the moi book stay available forever.',
  'You can add up to 5 helper users while the pass is active.',
  'This is a one-time payment. There is no AutoPay and no renewal.',
  'Your other functions stay on the free trial limits. For more functions, choose Standard or Premium. Moi to return and AI features are not part of the pass.',
  'Refund: if the pass does not switch on after payment, we switch it on or refund you in full. A pass cannot be refunded once entries have been added under it.',
  'Help: WhatsApp +91 80503 86769, or Help & support in the app.',
];

/** Last day a pass keeps entries open for a function on this date (same rule as the server). */
export const passEndDate = (functionDate, now = new Date()) => {
  const d = new Date(functionDate);
  const from = Number.isNaN(d.getTime()) || d < now ? new Date(now) : d;
  const end = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  end.setDate(end.getDate() + PASS_DAYS);
  return end;
};
