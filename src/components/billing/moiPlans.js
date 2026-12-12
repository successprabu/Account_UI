/**
 * DigiMoi plans, shared by the public pricing page (site/), the checkout in the app and the tests. Prices here are only
 * for showing: the server sets what Razorpay charges (Plans:PassPrice, AutoPayService.Prices).
 * Text is English; pages pass it through their translator (t / tx).
 */

export const MOI_PRICES = { pass: 299, standard: 999, premium: 1999, monthly: 149 };
export const PASS_DAYS = 90;
/** Free trial days; the pass covers TRIAL_DAYS + PASS_DAYS (97) from registration. */
export const TRIAL_DAYS = 7;
export const PASS_TOTAL_DAYS = TRIAL_DAYS + PASS_DAYS;
/** What customers are told: renew within this many months of the end date, or the data is not kept. */
export const KEEP_MONTHS = 3;
/** Accounts registered before this date count the 97 days from it (same as Plans:ValidityFrom on the server). */
export const VALIDITY_FROM = new Date(2026, 11, 13);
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
    note: 'After 7 days DigiMoi is locked until you buy a pass or a plan.',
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
      [true, '97 days from registration (7-day trial + 90 days)'],
      [true, 'Then ₹149 a month or a yearly plan'],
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
    note: 'Also ₹149 a month, once your trial, pass or plan has ended.',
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
  ['Price', 'Free, 7 days', '₹299 once', '₹999 a year (or ₹149 a month)', '₹1,999 a year'],
  ['How long DigiMoi stays open', '7 days from registration', '97 days from registration', '1 year (or 1 month)', '1 year'],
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
  ['After it ends', 'Locked until you renew', 'Locked until you renew', 'Locked until you renew', 'Locked until you renew'],
];

/**
 * DigiMoi access and data terms: shown when registering, when buying a pass or plan, on the pricing and terms pages,
 * and on the renew screen.
 */
export const ACCESS_TERMS = [
  'Free trial: 7 days from the day you register.',
  'Function Pass (₹299): DigiMoi stays open for 97 days in total from the day you register (the 7-day trial + 90 days).',
  'When your trial, pass or plan ends, DigiMoi is locked on web and mobile until you renew: ₹149 a month, or a yearly plan (Standard ₹999, Premium ₹1,999).',
  'Renew within 3 months of the end date, otherwise your data will not be kept.',
];

/** How the Function Pass works: shown on the pricing page and ticked before paying. */
export const PASS_TERMS = [
  'The pass is for one function that you choose before paying. It cannot be moved to another function.',
  'After payment, that function takes unlimited entries straight away.',
  'The pass is valid for 97 days in total from the day you registered: the 7-day free trial plus 90 days. Buying the pass later does not move this date.',
  'After the 97 days, DigiMoi cannot be used on web or mobile. To continue, pay ₹149 a month or choose a yearly plan (Standard ₹999 or Premium ₹1,999).',
  'Renew within 3 months of the end date, otherwise your data will not be kept. Download your PDF and Excel reports and the moi book before the pass ends.',
  'You can add up to 5 helper users while the pass is active.',
  'This is a one-time payment. There is no AutoPay and no renewal.',
  'Your other functions stay on the free trial limits. For more functions, choose Standard or Premium. Moi to return and AI features are not part of the pass.',
  'Refund: if the pass does not switch on after payment, we switch it on or refund you in full. A pass cannot be refunded once entries have been added under it.',
  'Help: WhatsApp +91 80503 86769, or Help & support in the app.',
];

/** Last day of the pass for an account registered on this date: 97 days later (same rule as the server). */
export const passEndDate = (registered) => {
  const d = new Date(registered);
  const from = Number.isNaN(d.getTime()) || d < VALIDITY_FROM ? new Date(VALIDITY_FROM) : d;
  const end = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  end.setDate(end.getDate() + PASS_TOTAL_DAYS);
  return end;
};

/** The date customers are told to renew by: KEEP_MONTHS after the end date. */
export const keepDataUntil = (end) => {
  const d = new Date(end);
  d.setMonth(d.getMonth() + KEEP_MONTHS);
  return d;
};
