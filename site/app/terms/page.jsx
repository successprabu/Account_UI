'use client';

import { PageHero } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { CONTACT } from '../../lib/products';

const UPDATED = '11 December 2026';

/** Terms for using MySuccess products, including each product's free trial. The trial limits here match the API (PlanService). */
const SECTIONS = [
  {
    id: 'digimoi',
    title: 'DigiMoi free trial',
    points: [
      'The free trial lasts 7 days from the day you register.',
      'It is for the admin only: one login (1 user). Helper users for counters and family members need a paid plan.',
      'It covers one function. To add a second function, choose a paid plan or buy a one-function pass.',
      'You can save up to 300 moi entries (receipts) during the trial. Entries typed in from old notebooks are not counted.',
      'When the trial ends or a limit is reached, new entries are paused. Your saved entries and reports stay as they are, and you can still view, edit and download them.',
      'Standard (₹99/month) and Premium (₹199/month) plans have unlimited functions, helper users and entries while the plan is active. Yearly plans cost less.',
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
      'Annual plans have a 30-day money-back guarantee if you are not satisfied. Monthly plans and one-function passes are not refunded.',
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
