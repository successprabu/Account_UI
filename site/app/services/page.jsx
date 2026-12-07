'use client';

import { useEffect, useState } from 'react';
import Icon from '../../components/Icon';
import SmartLink from '../../components/SmartLink';
import { DemoMenu } from '../../components/Header';
import { Crown, Rosette } from '../../components/Ornaments';
import { DEMOS } from '../../components/Demos';
import { PageHero, SectionHead } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { PRODUCTS } from '../../lib/products';

const INCLUDED = [
  { icon: 'language', text: 'Works in six languages' },
  { icon: 'device', text: 'Works on any device' },
  { icon: 'report', text: 'PDF and Excel reports' },
  { icon: 'cloud', text: 'Secure in the cloud' },
];

/** Which product section is on screen, for the sticky product bar. */
function useActive(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const IDS = PRODUCTS.map((p) => p.id);

function ProductSection({ p, index }) {
  const t = useT();
  const Demo = DEMOS[p.id];
  const dark = index % 2 === 1;
  return (
    <section id={p.id} className={`section product-section ${dark ? 'section-navy on-dark' : index % 4 === 0 ? 'section-ivory' : 'section-cream'}`} aria-labelledby={`${p.id}-title`}>
      <div className={`container showcase${index % 2 ? ' flip' : ''}`}>
        <div className="showcase-copy reveal">
          <span className="medallion">
            <Icon name={p.icon} />
          </span>
          <p className="who">{t(p.who)}</p>
          <h2 id={`${p.id}-title`}>
            {t(p.title)} {p.comingSoon && <span className="badge" style={{ color: dark ? 'var(--gold-light)' : 'var(--maroon)' }}>{t('Coming soon')}</span>}
            {p.mobileOnly && <span className="badge" style={{ color: dark ? 'var(--gold-light)' : 'var(--gold-deep)' }}>{t('Android app')}</span>}
          </h2>
          <p className="tagline">{t(p.tagline)}</p>
          <p className="summary">{t(p.summary)}</p>
          <div className="showcase-actions">
            {p.demo && !p.mobileOnly ? (
              <SmartLink href={p.demo.href} external={p.demo.external} className="btn btn-gold">
                {t('Try demo')}
                <Icon name="arrowRight" />
              </SmartLink>
            ) : (
              <SmartLink href={p.cta.href} external={p.cta.external} className="btn btn-gold">
                {t(p.cta.label)}
                <Icon name="arrowRight" />
              </SmartLink>
            )}
            {p.demo && !p.mobileOnly && p.cta.href !== p.demo.href && (
              <SmartLink href={p.cta.href} external={p.cta.external} className={`btn ${dark ? 'btn-ghost' : 'btn-outline'}`}>
                {t(p.cta.label)}
              </SmartLink>
            )}
            {p.pricing && (
              <SmartLink href={p.pricing} external={/^https?:/.test(p.pricing)} className="btn btn-text">
                {t('Pricing')}
              </SmartLink>
            )}
          </div>
        </div>

        <div className="reveal" style={{ '--d': '0.12s' }}>
          {Demo ? (
            <div className="arch">
              <span className="live-chip">
                <i />
                {t('Live demo')}
              </span>
              <div className="arch-inner">
                <Crown className="arch-crown" />
                <Demo />
              </div>
            </div>
          ) : (
            <div className="royal-card feature-panel">
              <span className="eyebrow">{t(p.comingSoon ? 'What it will do' : 'What it does')}</span>
              <ul className="checklist">
                {p.features.map((f) => (
                  <li key={f}>
                    <Icon name="checkCircle" />
                    <span>{t(f)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      {Demo && (
        <div className="container">
          <div className="feature-strip reveal">
            <span className="eyebrow">{t('What it does')}</span>
            <ul className="checklist">
              {p.features.map((f) => (
                <li key={f}>
                  <Icon name="checkCircle" />
                  <span>{t(f)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

export default function ServicesPage() {
  const t = useT();
  const active = useActive(IDS);

  // Links such as /services#mahal land on that product.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60);
  }, []);

  return (
    <>
      <PageHero
        eyebrow={t('Our products')}
        title={t('Software for the work you already do')}
        intro={t(
          'Moi accounting for functions, bookings for marriage halls, office tools for schools, custom software for any business, and healthcare software on the way. Each one works in your language, on any phone or computer.',
        )}
      >
        <ul className="included">
          {INCLUDED.map((i) => (
            <li key={i.text}>
              <Icon name={i.icon} />
              {t(i.text)}
            </li>
          ))}
        </ul>
      </PageHero>

      <nav className="product-bar" aria-label={t('Our products')}>
        <div className="container">
          {PRODUCTS.map((p) => (
            <a key={p.id} href={`#${p.id}`} aria-current={active === p.id ? 'true' : undefined}>
              <Icon name={p.icon} />
              {t(p.title)}
            </a>
          ))}
        </div>
      </nav>

      <section className="section section-ivory" style={{ paddingBottom: 40 }}>
        <div className="container">
          <SectionHead eyebrow={t('Which one is for you?')} title={t('Pick your product')} />
          <div className="grid grid-3 picker">
            {PRODUCTS.map((p, i) => (
              <a key={p.id} href={`#${p.id}`} className="royal-card picker-card reveal" style={{ '--d': `${(i % 3) * 0.08}s` }}>
                <span className="medallion sm">
                  <Icon name={p.icon} />
                </span>
                <span>
                  <b>{t(p.title)}</b>
                  <small>
                    {t(p.who)}
                    {p.comingSoon ? ` · ${t('Coming soon')}` : ''}
                  </small>
                </span>
                <Icon name="arrowRight" className="picker-arrow" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {PRODUCTS.map((p, i) => (
        <ProductSection key={p.id} p={p} index={i} />
      ))}

      <section className="section section-cream">
        <div className="container">
          <div className="cta reveal">
            <Rosette className="cta-rosette" />
            <Rosette className="cta-rosette right" />
            <h2>{t('Not sure which one fits?')}</h2>
            <p>{t('Call or message us and we will set it up with you, in Tamil or English.')}</p>
            <div className="hero-actions">
              <SmartLink href="/contactus" className="btn btn-gold">
                {t('Contact us')}
                <Icon name="arrowRight" />
              </SmartLink>
              <DemoMenu className="btn btn-ghost" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
