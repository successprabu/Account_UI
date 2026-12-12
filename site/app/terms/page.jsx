'use client';

import { PageHero } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { CONTACT } from '../../lib/products';
import { ACCESS_TERMS, PASS_TERMS } from '../../../src/components/billing/moiPlans';

const UPDATED = '13 December 2026';

/** Terms for using MySuccess products, including each product's free trial. The trial limits here match the API (PlanService). */
const SECTIONS = [
  {
    id: 'digimoi',
    title: 'DigiMoi free trial',
    points: [
      'The free trial lasts 7 days from the day you register.',
      'It is for the admin only: one login (1 user). Helper users for counters and family members need a pass or a paid plan.',
      'It covers one function. You can create another function, but it takes entries only after you buy the ₹299 pass for it or choose a plan.',
      'You can save up to 300 moi entries (receipts) during the trial. Entries typed in from old notebooks are not counted.',
      'When a limit is reached during the trial, new entries are paused. When the 7 days end, DigiMoi is locked on web and mobile until you buy a pass or a plan.',
    ],
  },
  {
    id: 'digimoi-access',
    title: 'How long DigiMoi stays open, and your data',
    points: [
      ...ACCESS_TERMS,
      'While DigiMoi is locked you can still sign in to pay, see your plan and invoices, and ask for help.',
      'Accounts that registered before 13 December 2026 count the 97 days from 13 December 2026. No account is locked before 20 December 2026.',
    ],
  },
  {
    id: 'digimoi-pass',
    title: 'DigiMoi Function Pass (₹299)',
    points: PASS_TERMS,
  },
  {
    id: 'digimoi-plans',
    title: 'DigiMoi Standard and Premium',
    points: [
      'Standard costs ₹999 a year: unlimited functions and entries, up to 5 helper users, moi to return with reminders, and old notebooks typed in by hand.',
      'Premium costs ₹1,999 a year: everything in Standard, unlimited helper users, AI reading of old notebook photos (up to 300 pages a year) and voice entry, your own name on slips, the moi book and thank-you cards, moi given vs received by village and by year, and priority WhatsApp support.',
      'Standard is also sold month by month at ₹149 a month, once your trial, pass or plan has ended (or ends within 7 days). Premium is sold yearly; customers already on a monthly Premium plan can renew it.',
      'Standard plans bought before 13 December 2026 keep the AI features until that plan period ends.',
      'When a plan ends, DigiMoi is locked on web and mobile until you renew. Renew within 3 months of the end date, otherwise your data will not be kept.',
    ],
  },
  {
    id: 'mahal',
    title: 'Mahal Management free trial',
    points: [
      'Every feature is free for the first month after you register your mahal.',
      'After that, choose the monthly (₹4,999) or yearly (₹49,999) plan to keep taking bookings.',
      'Booking terms you write for your hall are shown to your customers, who must accept them when they book online.',
    ],
  },
  {
    id: 'construction',
    title: 'Construction App free trial',
    points: ['Every feature is free for one month after you sign up in the Android app.', 'After that, choose the monthly (₹399) or yearly (₹3,990) plan.'],
  },
  {
    id: 'payments',
    title: 'Payments and refunds',
    points: [
      'Payments are handled by Razorpay. You can pay by UPI, card, net banking or wallet.',
      'Plans start as soon as the payment is confirmed. AutoPay renews a plan by itself until you cancel it.',
      'Annual plans have a 30-day money-back guarantee if you are not satisfied. Monthly plans are not refunded.',
      'A function pass is refunded in full if it does not switch on after payment. It cannot be refunded once entries have been added under it.',
      'There is no setup fee.',
    ],
  },
  {
    id: 'data',
    title: 'Your data',
    points: [
      'Your entries, bookings and reports belong to you. We store them securely in the cloud and do not sell them.',
      'Keep your password private. You are responsible for what is done with your login and the helper logins you create.',
      'See the privacy policy for how we collect and use information.',
    ],
  },
  {
    id: 'use',
    title: 'Fair use and changes',
    points: [
      'Use the products only for lawful purposes and do not try to break, copy or overload them.',
      'We may update features, prices and these terms. Changes to a plan you have already paid for apply from your next renewal.',
    ],
  },
];

export default function TermsPage() {
  const t = useT();
  return (
    <>
      <PageHero eyebrow={t('MySuccess Technologies')} title={t('Terms and conditions')} intro={`${t('Last updated')}: ${UPDATED}`} />
      <section className="section section-ivory section-lifted">
        <div className="container lift">
          <article className="lift-panel terms">
            <nav className="terms-toc" aria-label="Sections">
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {s.title}
                </a>
              ))}
            </nav>
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="terms-section">
                <h2>{s.title}</h2>
                <ul>
                  {s.points.map((p) => (
                    <li key={p}>
                      {p}
                      {p.startsWith('See the privacy policy') && (
                        <>
                          {' '}
                          <a href="/privacy">Privacy policy</a>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <p className="terms-contact">
              Questions about these terms: <a href={`mailto:${CONTACT.supportEmail}`}>{CONTACT.supportEmail}</a> or {CONTACT.phoneDisplay}.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
