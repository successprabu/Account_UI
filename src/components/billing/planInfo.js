import { useCallback, useEffect, useState } from 'react';
import { myAutoPay, reconcilePayments } from '../../api/autoPay';

const DAY = 24 * 60 * 60 * 1000;

/** Owners who pay for a plan: AU = Moitech owner, MU = Mahal owner. */
export const PLAN_OWNER_ROLES = ['AU', 'MU'];
export const productFor = (userType) => (userType === 'MU' ? 'mahal' : 'moitech');

const NAMES = {
  free: 'Free trial',
  standard: 'Standard',
  premium: 'Premium',
  'mahal-free': 'Free trial',
  'mahal-monthly': 'Mahal Management',
  'mahal-yearly': 'Mahal Management',
};
export const planName = (id) => NAMES[id] || id || '';

/** Whole days from now until end (negative once it has passed); null without a date. */
export const daysLeft = (end, now = Date.now()) => {
  if (!end) return null;
  const t = new Date(end).getTime();
  return Number.isNaN(t) ? null : Math.ceil((t - now) / DAY);
};

export const autoPayIsOn = (a) => !!a && ['created', 'authenticated', 'active', 'pending'].includes(a.status);

/** Link that opens payment for this plan on the Pricing page (works signed in or out). */
export const renewLink = (product, sub, way = 'once') => {
  let plan = sub?.plan;
  let cycle = sub?.billingCycle === 'yearly' ? 'yearly' : 'monthly';
  // DigiMoi is sold yearly; monthly only renews an existing monthly Standard/Premium plan.
  if (product === 'moitech' && !(sub?.billingCycle === 'monthly' && ['standard', 'premium'].includes(String(sub?.plan).toLowerCase()))) cycle = 'yearly';
  if (product === 'mahal') {
    plan = cycle === 'yearly' ? 'mahal-yearly' : 'mahal-monthly';
  } else if (plan !== 'standard' && plan !== 'premium') {
    plan = 'standard';
  }
  // The app's checkout (Razorpay); the public /pricing page only shows the plans.
  return `/checkout?product=${product}&plan=${plan}&cycle=${cycle}&way=${way}`;
};

/** The signed-in owner's plan: { loading, sub, autoPay, days, reload }. */
// A paid plan that did not switch on (browser closed after paying) is found here; checked at most every 10 minutes.
const RECONCILE_KEY = 'ms-reconcile-at';
const reconcileOnce = async (force = false) => {
  try {
    const last = Number(sessionStorage.getItem(RECONCILE_KEY)) || 0;
    if (!force && Date.now() - last < 10 * 60 * 1000) return null;
    sessionStorage.setItem(RECONCILE_KEY, String(Date.now()));
  } catch (e) {
    /* private mode: check anyway */
  }
  const r = await reconcilePayments();
  return r.ok ? r.data : null;
};

/** force: check for missed payments every time (the My plan page). payIssue: a payment found but not switched on. */
export const usePlanInfo = ({ force = false } = {}) => {
  const [state, setState] = useState({ loading: true, sub: null, autoPay: null, payIssue: null });
  const reload = useCallback(async () => {
    const rec = await reconcileOnce(force);
    // Plans are kept per product: a Mahal owner sees the Mahal plan, a DigiMoi owner the DigiMoi plan.
    let userType;
    try {
      userType = JSON.parse(localStorage.getItem('user'))?.userType;
    } catch (e) {
      userType = undefined;
    }
    const r = await myAutoPay(productFor(userType));
    setState({
      loading: false,
      sub: r.ok ? r.data?.subscription || null : null,
      autoPay: r.ok ? r.data?.autoPay || null : null,
      payIssue: rec?.errors?.length ? rec.errors[0] : null,
    });
  }, [force]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, days: daysLeft(state.sub?.endDate), reload };
};
