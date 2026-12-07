'use client';

import Icon from '../../components/Icon';
import SmartLink from '../../components/SmartLink';
import { PageHero, SectionHead } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { CONTACT, PRODUCTS } from '../../lib/products';

const VALUES = [
  { icon: 'language', title: 'Your language first', text: 'Every screen works in English, Tamil, Hindi, Telugu, Kannada and Malayalam.' },
  { icon: 'sparkles', title: 'Simple to learn', text: 'Clear screens and plain words, made for people who are not computer experts.' },
  { icon: 'rupee', title: 'Fair pricing', text: 'Start free. Paid plans are priced for families, halls and small schools.' },
  { icon: 'phone', title: 'People you can call', text: 'Reach us by phone, email or WhatsApp when you need help.' },
];

export default function AboutPage() {
  const t = useT();
  return (
    <>
      <PageHero
        eyebrow={t('About')}
        title={t('We build simple software for real community work')}
        intro={t(
          'MySuccess Technologies is a software team based in {{city}}. We make tools that replace the notebook and calculator: moi collection at family functions, bookings at marriage halls and office work at schools.',
          { city: t(CONTACT.city.split(',')[0]) },
        )}
      />

      <section className="section section-ivory">
        <div className="container">
          <SectionHead eyebrow={t('What we build')} title={t('Our products')} />
          <div className="grid grid-3">
            {PRODUCTS.map((p, i) => (
              <div key={p.id} className="reveal" style={{ '--d': `${(i % 3) * 0.1}s` }}>
                <article className="royal-card">
                  <span className="medallion">
                    <Icon name={p.icon} />
                  </span>
                  <h3>
                    {t(p.title)} {p.comingSoon && <span className="badge" style={{ color: 'var(--maroon)' }}>{t('Coming soon')}</span>}
                  </h3>
                  <p>{t(p.tagline)}.</p>
                </article>
              </div>
            ))}
          </div>
          <div className="center reveal" style={{ marginTop: 40 }}>
            <SmartLink href="/services" className="btn btn-outline">
              {t('Explore the products')}
              <Icon name="arrowRight" />
            </SmartLink>
          </div>
        </div>
      </section>

      <section className="section section-navy on-dark">
        <div className="container">
          <SectionHead eyebrow={t('How we work')} title={t('What we care about')} />
          <div className="grid grid-2">
            {VALUES.map((v, i) => (
              <div key={v.title} className="reveal" style={{ '--d': `${(i % 2) * 0.1}s` }}>
                <article className="royal-card more-card">
                  <span className="medallion">
                    <Icon name={v.icon} />
                  </span>
                  <div>
                    <h3>{t(v.title)}</h3>
                    <p>{t(v.text)}</p>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <SectionHead eyebrow={t('Get in touch')} title={t('Talk to us')} />
          <div className="grid grid-3">
            {[
              { icon: 'mail', label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
              { icon: 'phone', label: 'Phone', value: CONTACT.phoneDisplay, href: `tel:${CONTACT.phoneTel}` },
              { icon: 'pin', label: 'Office', value: t(CONTACT.city) },
            ].map((c, i) => (
              <div key={c.label} className="reveal" style={{ '--d': `${i * 0.1}s` }}>
                <div className="royal-card contact-tile">
                  <span className="medallion sm">
                    <Icon name={c.icon} />
                  </span>
                  <span>
                    <small>{t(c.label)}</small>
                    {c.href ? <a href={c.href}>{c.value}</a> : <b>{c.value}</b>}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="center reveal" style={{ marginTop: 40 }}>
            <SmartLink href="/contactus" className="btn btn-navy">
              {t('Contact us')}
              <Icon name="arrowRight" />
            </SmartLink>
          </div>
        </div>
      </section>
    </>
  );
}
