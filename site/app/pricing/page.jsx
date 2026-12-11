'use client';

import { useEffect, useState } from 'react';
import Icon, { WhatsAppIcon } from '../../components/Icon';
import SmartLink from '../../components/SmartLink';
import { PageHero, SectionHead } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { SCHOOL_PRICING_URL } from '../../lib/products';

const inr = (v) => Number(v).toLocaleString('en-IN');

const TABS = [
  { id: 'moitech', label: 'DigiMoi', icon: 'moi' },
  { id: 'mahal', label: 'Mahal Management', icon: 'mahal' },
  { id: 'school', label: 'School ERP', icon: 'school', href: SCHOOL_PRICING_URL },
  { id: 'construction', label: 'Construction App', icon: 'construction' },
];

const moitechPlans = (cycle) => [
  {
    id: 'free',
    name: 'Free',
    cycle: 'trial',
    price: 0,
    period: cycle === 'monthly' ? '7 days free trial' : 'year free',
    description: 'Perfect for getting started',
    features: [
      [true, 'Admin only (1 user)'],
      [true, '1 function'],
      [true, 'Up to 300 entries'],
      [true, 'Standard support'],
      [false, 'Helper users'],
      [false, 'Advanced analytics'],
    ],
    buttonText: 'Start Free Trial',
  },
  {
    id: 'standard',
    name: 'Standard',
    cycle,
    price: cycle === 'monthly' ? 99 : 999,
    period: cycle === 'monthly' ? '/month' : '/year',
    popular: true,
    description: 'Most popular for growing businesses',
    features: [
      [true, 'Unlimited functions and helper users'],
      [true, 'Unlimited transactions'],
      [true, 'Advanced analytics'],
      [true, 'Email support'],
      [false, 'Priority support'],
      [false, 'Custom integrations'],
    ],
    buttonText: 'Choose Standard',
  },
  {
    id: 'premium',
    name: 'Premium',
    cycle,
    price: cycle === 'monthly' ? 199 : 1999,
    period: cycle === 'monthly' ? '/month' : '/year',
    description: 'For businesses that need the best',
    features: [
      [true, 'All Standard features'],
      [true, 'Priority 24/7 support'],
      [true, 'Custom integrations'],
      [true, 'Advanced security'],
      [true, 'Dedicated account manager'],
      [true, 'API access'],
    ],
    buttonText: 'Choose Premium',
  },
];

const MAHAL_FEATURES = [
  'Your hall on the online booking site',
  'Customers check free dates and send requests',
  'Unlimited bookings for marriages, birthdays and more',
  'Booking calendar with no double bookings',
  'Advance, balance and payment records',
  'Dashboard and monthly booking reports',
];
const mahalPlans = (t) => [
  {
    id: 'mahal-free',
    name: 'Free trial',
    cycle: 'trial',
    price: 0,
    period: 'for 1 month',
    description: 'Every feature free for your first month',
    features: [...MAHAL_FEATURES.map((x) => [true, x]), [false, 'Priority support']],
    buttonText: 'Start 1 month free',
  },
  {
    id: 'mahal-monthly',
    name: 'Monthly',
    cycle: 'monthly',
    price: 4999,
    period: '/month',
    description: 'Pay month by month, stop anytime',
    features: [...MAHAL_FEATURES.map((x) => [true, x]), [true, 'Phone and WhatsApp support']],
    buttonText: 'Choose Monthly',
  },
  {
    id: 'mahal-yearly',
    name: 'Yearly',
    cycle: 'yearly',
    price: 49999,
    period: '/year',
    popular: true,
    saving: t('Save ₹{{amount}} a year', { amount: inr(4999 * 12 - 49999) }),
    description: 'Best value: about 2 months free',
    features: [...MAHAL_FEATURES.map((x) => [true, x]), [true, 'Priority support and free setup']],
    buttonText: 'Choose Yearly',
  },
];

const CONSTRUCTION_FEATURES = [
  'Sites with their own site team',
  'Daily attendance with overtime',
  'Daily reports with site photos, PDF and WhatsApp',
  'Materials, tasks and site issues',
  'Workers, wages, advances and payments',
  'Works offline at the site',
];
const constructionPlans = (t) => [
  {
    id: 'construction-free',
    name: 'Free trial',
    cycle: 'trial',
    price: 0,
    period: 'for 1 month',
    description: 'Every feature free for your first month',
    features: CONSTRUCTION_FEATURES.map((x) => [true, x]),
    buttonText: 'Get the app, 1 month free',
  },
  {
    id: 'construction-monthly',
    name: 'Monthly',
    cycle: 'monthly',
    price: 399,
    period: '/month',
    description: 'Pay month by month, stop anytime',
    features: [...CONSTRUCTION_FEATURES.map((x) => [true, x]), [true, 'Phone and WhatsApp support']],
    buttonText: 'Choose Monthly',
    whatsapp: true,
  },
  {
    id: 'construction-yearly',
    name: 'Yearly',
    cycle: 'yearly',
    price: 3990,
    period: '/year',
    popular: true,
    saving: t('Save ₹{{amount}} a year', { amount: inr(399 * 12 - 3990) }),
    description: 'Best value: 2 months free',
    features: [...CONSTRUCTION_FEATURES.map((x) => [true, x]), [true, 'Priority support and free setup']],
    buttonText: 'Choose Yearly',
    whatsapp: true,
  },
];

const TRIAL_LINK = { moitech: '/purchase', mahal: '/mahal-reg', construction: '/download-app?app=construction' };

const BENEFITS = [
  { icon: 'lock', title: 'Secure payments', description: 'Payments are handled by Razorpay over an encrypted connection' },
  { icon: 'wallet', title: 'UPI, cards and net banking', description: 'Pay the way you prefer, including UPI apps and wallets' },
  { icon: 'rocket', title: 'Instant Activation', description: 'Get started immediately after payment' },
  { icon: 'phone', title: 'Help when you need it', description: 'Reach us by phone, email or WhatsApp' },
];

const faqs = (product) => [
  {
    q: 'How does the free trial work?',
    a:
      product === 'mahal'
        ? 'Register your mahal and use every feature free for one month. No card needed. Choose monthly or yearly when you are ready.'
        : product === 'construction'
        ? 'Install the app, pick Construction and tap Sign up. Every feature is free for one month. No card needed. Then choose monthly or yearly.'
        : 'Use DigiMoi free for 7 days: the admin login only, one function and up to 300 entries. No card needed. Choose a plan anytime for more functions, helper users and unlimited entries.',
  },
  { q: 'Can I change plans later?', a: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.' },
  { q: 'What payment methods do you accept?', a: 'We accept all major credit/debit cards, UPI, Net Banking, and mobile wallets through Razorpay.' },
  { q: 'Is there a setup fee?', a: 'No setup fees. Only pay the monthly subscription fee for the plan you choose.' },
  { q: 'Do you offer refunds?', a: "We offer a 30-day money-back guarantee on annual plans if you're not satisfied." },
];

const signedIn = () => {
  try {
    return !!JSON.parse(localStorage.getItem('user') || 'null')?.primary_phone;
  } catch {
    return false;
  }
};

export default function PricingPage() {
  const t = useT();
  const [product, setProduct] = useState('moitech');
  const [cycle, setCycle] = useState('monthly');
  const [way, setWay] = useState('once');
  const [me, setMe] = useState(false);

  // ?product=mahal|construction from links, and whether someone is signed in (payment needs a login).
  useEffect(() => {
    // Older links that open payment for a plan (/pricing?plan=…) now belong to the app's checkout.
    if (new URLSearchParams(window.location.search).get('plan')) {
      window.location.replace(`/checkout${window.location.search}`);
      return;
    }
    const wanted = new URLSearchParams(window.location.search).get('product');
    if (wanted === 'mahal' || wanted === 'construction') setProduct(wanted);
    setMe(signedIn());
  }, []);

  const pick = (id) => {
    setProduct(id);
    const url = id === 'moitech' ? '/pricing' : `/pricing?product=${id}`;
    window.history.replaceState(null, '', url);
  };

  const plans = product === 'mahal' ? mahalPlans(t) : product === 'construction' ? constructionPlans(t) : moitechPlans(cycle);

  // Paying happens in the app's checkout (Razorpay), which opens this plan straight away once signed in.
  const payHref = (plan) => {
    const checkout = `/checkout?product=${product}&plan=${plan.id}&cycle=${plan.cycle}&way=${way}`;
    return me ? checkout : `/login?next=${encodeURIComponent(checkout)}`;
  };
  const whatsappHref = (plan) =>
    `https://wa.me/918050386769?text=${encodeURIComponent(`Hi MySuccess, I want the Construction App ${plan.name} plan (₹${inr(plan.price)}${plan.period}).`)}`;

  return (
    <>
      <PageHero eyebrow={t('Simple Pricing')} title={t('Plans that grow with you')} intro={t('Start free. Pay by UPI, card or net banking when you are ready.')} />

      <section className="section section-ivory section-lifted pricing-section">
        <div className="container lift">
          <div className="product-tabs" role="tablist" aria-label={t('Products')}>
            {TABS.map((x) =>
              x.href ? (
                <a key={x.id} className="product-tab" href={x.href} target="_blank" rel="noopener noreferrer">
                  <Icon name={x.icon} />
                  {t(x.label)}
                </a>
              ) : (
                <button key={x.id} type="button" role="tab" className="product-tab" aria-selected={product === x.id} onClick={() => pick(x.id)}>
                  <Icon name={x.icon} />
                  {t(x.label)}
                </button>
              ),
            )}
          </div>

          {product === 'moitech' && (
            <div className="toggles">
              <div className="segmented" role="group" aria-label={t('Billing')}>
                {['monthly', 'yearly'].map((c) => (
                  <button key={c} type="button" aria-pressed={cycle === c} onClick={() => setCycle(c)}>
                    {t(c === 'monthly' ? 'Monthly' : 'Yearly')}
                  </button>
                ))}
              </div>
              <span className="pill save">{t('Save 16%')}</span>
            </div>
          )}
          {product !== 'construction' && (
            <div className="toggles">
              <div className="segmented" role="group" aria-label={t('Pay once')}>
                <button type="button" aria-pressed={way === 'once'} onClick={() => setWay('once')}>
                  {t('Pay once')}
                </button>
                <button type="button" aria-pressed={way === 'auto'} onClick={() => setWay('auto')}>
                  {t('AutoPay (renews by itself)')}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-3 plans">
            {plans.map((plan) => (
              <article key={plan.id} className={`royal-card plan${plan.popular ? ' popular' : ''}`}>
                {plan.popular && <span className="plan-flag">{t(product === 'moitech' ? 'Most popular' : 'Best value')}</span>}
                <h3>{t(plan.name)}</h3>
                <p className="plan-desc">{t(plan.description)}</p>
                <p className="price">
                  <b>₹{inr(plan.price)}</b>
                  <span>{t(plan.period)}</span>
                </p>
                {plan.saving && <span className="pill save">{plan.saving}</span>}
                <ul className="plan-features">
                  {plan.features.map(([ok, text]) => (
                    <li key={text} className={ok ? undefined : 'off'}>
                      <Icon name={ok ? 'checkCircle' : 'close'} />
                      <span>{t(text)}</span>
                    </li>
                  ))}
                </ul>
                <div className="plan-action">
                  {plan.cycle === 'trial' ? (
                    <a className="btn btn-outline" href={TRIAL_LINK[product]}>
                      {t(plan.buttonText)}
                    </a>
                  ) : plan.whatsapp ? (
                    <>
                      <a className={`btn ${plan.popular ? 'btn-gold' : 'btn-navy'}`} href={whatsappHref(plan)} target="_blank" rel="noopener noreferrer">
                        <WhatsAppIcon />
                        {t(plan.buttonText)}
                      </a>
                      <small>{t('We send you a UPI payment link on WhatsApp.')}</small>
                    </>
                  ) : (
                    <>
                      <a className={`btn ${plan.popular ? 'btn-gold' : 'btn-navy'}`} href={payHref(plan)}>
                        {t(plan.buttonText)}
                        {way === 'auto' ? ` · ${t('AutoPay')}` : ''}
                      </a>
                      <small>
                        <Icon name="lock" />
                        {t(' Secure payment powered by Razorpay')}
                      </small>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
          {product === 'moitech' && (
            <p className="center plan-terms">
              {t('Free trial: 7 days, admin only (1 user), 1 function and up to 300 entries.')}{' '}
              <SmartLink href="/terms#digimoi">{t('Terms and conditions')}</SmartLink>
            </p>
          )}
          {me && (
            <p className="center manage">
              <a className="btn btn-text" href="/checkout">
                {t('Manage AutoPay and your plan')}
                <Icon name="arrowRight" />
              </a>
            </p>
          )}
        </div>
      </section>

      <section className="section section-navy on-dark">
        <div className="container">
          <div className="grid grid-4">
            {BENEFITS.map((b, i) => (
              <div key={b.title} className="reveal" style={{ '--d': `${i * 0.08}s` }}>
                <div className="royal-card benefit">
                  <span className="medallion sm">
                    <Icon name={b.icon} />
                  </span>
                  <h3>{t(b.title)}</h3>
                  <p>{t(b.description)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container faq-wrap">
          <SectionHead eyebrow={t('Pricing')} title={t('Frequently Asked Questions')} />
          <div className="faq">
            {faqs(product).map((f) => (
              <details key={f.q} className="royal-card">
                <summary>
                  {t(f.q)}
                  <Icon name="chevronDown" />
                </summary>
                <p>{t(f.a)}</p>
              </details>
            ))}
          </div>
          <div className="center" style={{ marginTop: 36 }}>
            <SmartLink href="/contactus" className="btn btn-navy">
              {t('Talk to us')}
              <Icon name="arrowRight" />
            </SmartLink>
          </div>
        </div>
      </section>
    </>
  );
}
