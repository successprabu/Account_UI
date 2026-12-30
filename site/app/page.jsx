'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import SmartLink from '../components/SmartLink';
import PaperToAi from '../components/PaperToAi';
import Showcase from '../components/Showcase';
import { DemoMenu } from '../components/Header';
import { Rosette } from '../components/Ornaments';
import { KineticTitle, SectionHead } from '../components/Sections';
import { useT } from '../components/i18n';

const ASSURE = [
  { icon: 'handshake', title: 'Free consultation', text: 'Reach us by phone, email or WhatsApp' },
  { icon: 'sparkles', title: 'Free trial', text: 'Try any product free. No card needed.' },
  { icon: 'wallet', title: 'Plans from ₹149/month', text: 'Pay by UPI, card or net banking' },
  { icon: 'language', title: 'Your language', text: 'English, Tamil, Hindi, Telugu, Kannada and Malayalam.' },
];

const AUDIENCE = ['Marriage halls', 'Families & functions', 'Schools', 'Every business'];

const AIM = [
  { icon: 'flag', title: 'Our aim', text: 'Move every family, business and school from notebooks and spreadsheets to simple software they enjoy using.' },
  {
    icon: 'eye',
    title: 'Our vision',
    text: 'Grow into a trusted software product and services company that solves real business problems with practical, reliable technology and AI.',
  },
  { icon: 'handshake', title: 'Our promise', text: 'Software that is simple, secure and in your language, with training and support from our team.' },
];
const VALUES = ['Business value', 'Simplicity', 'Reliability', 'Security', 'Continuous improvement'];

const SERVICES = [
  {
    icon: 'rocket',
    title: 'Modernize',
    text: 'Websites, web apps and mobile-friendly tools that give your business a professional face and a faster way to work.',
    points: ['Business websites', 'Custom web apps', 'Online booking and payments'],
  },
  {
    icon: 'cloud',
    title: 'Digitize',
    text: 'Move notebooks, spreadsheets and paper files into secure cloud software your whole team can use from anywhere.',
    points: ['Records, billing and accounts', 'Reports in PDF and Excel', 'Access for your whole team'],
  },
  {
    icon: 'brain',
    title: 'Improve with AI',
    text: 'Put your data to work: spot trends, automate routine tasks and get suggestions that help you decide faster.',
    points: ['Insights from your data', 'Automated routine work', 'Smart reading of documents'],
  },
];

const STEPS = [
  { n: '1', title: 'Tell us about your business', text: 'A free call to understand how you work today and where time and money are lost.' },
  { n: '2', title: 'We digitize and set it up', text: 'We build or configure the right tools, move your data in and train your team.' },
  { n: '3', title: 'Grow with AI insights', text: 'Use reports and AI suggestions to cut manual work and make better decisions.' },
];

const FEATURES = [
  { icon: 'language', title: 'Your language', text: 'English, Tamil, Hindi, Telugu, Kannada and Malayalam.' },
  { icon: 'device', title: 'Works on any device', text: 'Phone, tablet or computer, in the office or on the move.' },
  { icon: 'report', title: 'Ready-made reports', text: 'Download clear reports as PDF or Excel whenever you need them.' },
  { icon: 'team', title: 'Roles for your team', text: 'Give owners, managers and staff the access each one needs.' },
  { icon: 'lock', title: 'Secure in the cloud', text: 'Your data is stored online with secure sign-in, not on one computer.' },
  { icon: 'wallet', title: 'Simple pricing', text: 'Start free, then plans from ₹149 a month. Pay by UPI, card or net banking.' },
];

/** "Made for …" with the words taking turns. */
function RotatingWord({ words, playing }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setI((x) => (x + 1) % words.length), 2400);
    return () => clearInterval(id);
  }, [words.length, playing]);
  return (
    <span className="rotating">
      {words.map((w, n) => (
        <span key={w} className={n === i ? 'on' : undefined} aria-hidden={n !== i}>
          {w}
        </span>
      ))}
    </span>
  );
}

export default function HomePage() {
  const t = useT();
  const hero = useRef(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (observer) observer.observe(hero.current);
    else setVisible(true);
    return () => {
      media.removeEventListener('change', sync);
      observer?.disconnect();
    };
  }, []);
  const playing = visible && !paused && !reduced;
  return (
    <>
      {/* Hero */}
      <section ref={hero} className="hero home-hero on-dark" data-paused={paused}>
        <Rosette className="hero-rosette" />
        <Rosette className="hero-rosette left" />
        <div className="container">
          <div className="hero-grid">
            <div>
              <span className="eyebrow" style={{ textTransform: 'none', letterSpacing: '0.08em', maxWidth: '100%' }}>
                <span style={{ textWrap: 'balance' }}>{t('Modernize • Digitize • AI-Automation')}</span>
              </span>
              <h1>
                <KineticTitle text={t('Take your business digital and')} />{' '}
                <KineticTitle text={t('grow it with AI')} gold />
              </h1>
              <p className="hero-made-for">
                {t('Made for')} <RotatingWord playing={playing} words={AUDIENCE.map((w) => t(w))} />
              </p>
              <p className="lead">
                {t('MySuccess replaces paperwork with simple cloud software, automates daily tasks and uses AI to help you make better decisions.')}
              </p>
              <div className="hero-actions">
                <DemoMenu className="btn btn-gold" />
                <SmartLink href="/contactus" className="btn btn-ghost">
                  {t('Talk to us')}
                </SmartLink>
                <SmartLink href="/download-app" className="btn btn-text">
                  <Icon name="android" />
                  {t('Get the app')}
                </SmartLink>
              </div>
            </div>
            <PaperToAi playing={playing} paused={paused} onPause={setPaused} />
          </div>
        </div>
      </section>

      {/* Promise strip, rising over the hero's lower edge */}
      <div className="container lift">
        <ul className="lift-panel assure">
          {ASSURE.map((a) => (
            <li key={a.title}>
              <span className="medallion sm">
                <Icon name={a.icon} />
              </span>
              <span>
                <b>{t(a.title)}</b>
                <small>{t(a.text)}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Aim, vision, promise */}
      <section className="section section-ivory">
        <div className="container">
          <SectionHead
            eyebrow={t('Why MySuccess')}
            title={t('Our aim: no business left on paper')}
            intro={t('We build practical, reliable software that solves real problems for families, businesses and schools, and we keep improving it with modern technology and AI.')}
          />
          <div className="grid grid-3">
            {AIM.map((a, i) => (
              <div key={a.title} className="reveal" style={{ '--d': `${i * 0.12}s` }}>
                <article className="royal-card">
                  <span className="medallion">
                    <Icon name={a.icon} />
                  </span>
                  <h3>{t(a.title)}</h3>
                  <p>{t(a.text)}</p>
                </article>
              </div>
            ))}
          </div>
          <div className="values reveal" style={{ '--d': '0.2s' }}>
            {VALUES.map((v) => (
              <span key={v} className="pill">
                <Icon name="sparkles" className="pill-icon" />
                {t(v)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Products with live demos */}
      <section className="section section-cream">
        <div className="container">
          <SectionHead eyebrow={t('See it in action')} title={t('Our products, working live')} intro={t('Pick a product and watch it do the job. Then try it free.')} />
          <Showcase />
        </div>
      </section>

      {/* Services */}
      <section className="section section-navy on-dark">
        <div className="container">
          <SectionHead
            eyebrow={t('What we do')}
            title={t('Modernize, digitize and improve with AI')}
            intro={t('Whatever your size or industry, we help you move from manual work to smart, connected software.')}
          />
          <div className="grid grid-3">
            {SERVICES.map((s, i) => (
              <div key={s.title} className="reveal" style={{ '--d': `${i * 0.12}s` }}>
                <article className="royal-card">
                  <span className="medallion">
                    <Icon name={s.icon} />
                  </span>
                  <h3>{t(s.title)}</h3>
                  <p>{t(s.text)}</p>
                  <ul className="checklist">
                    {s.points.map((pt) => (
                      <li key={pt}>
                        <Icon name="checkCircle" />
                        <span>{t(pt)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section-ivory">
        <div className="container">
          <SectionHead eyebrow={t('How it works')} title={t('From paperwork to smart software in three steps')} />
          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s.n} className="step reveal" style={{ '--d': `${0.2 + i * 0.3}s` }}>
                <div className="step-num">{s.n}</div>
                <h3>{t(s.title)}</h3>
                <p>{t(s.text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Included with every product */}
      <section className="section section-cream">
        <div className="container">
          <SectionHead eyebrow={t('Included with every product')} title={t('Built for the way you work')} />
          <div className="feature-bento">
            {FEATURES.map((f, i) => (
              <div key={f.title} className={`feature reveal tile-${f.icon}`} style={{ '--d': `${(i % 3) * 0.1}s` }}>
                <span className="medallion sm">
                  <Icon name={f.icon} />
                </span>
                <div>
                  <h3>{t(f.title)}</h3>
                  <p>{t(f.text)}</p>
                </div>
                {f.icon === 'language' && (
                  <div className="language-art" aria-hidden="true">
                    {['A', 'அ', 'अ', 'అ', 'ಕ', 'മ'].map(letter => <span key={letter}>{letter}</span>)}
                  </div>
                )}
                {f.icon === 'wallet' && (
                  <div className="price-art" aria-hidden="true"><i /><i /><i>₹</i></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="section section-cream" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta reveal">
            <div className="cta-art" aria-hidden="true">
              <Rosette className="cta-rosette" />
              <Rosette className="cta-rosette right" />
            </div>
            <span className="eyebrow">{t('Free consultation')}</span>
            <h2 style={{ marginTop: 16 }}>{t('Ready to modernize your business?')}</h2>
            <p>{t('Tell us how you work today. We will show you what to digitize first and where AI can save you time.')}</p>
            <div className="hero-actions">
              <SmartLink href="/contactus" className="btn btn-gold">
                {t('Book a free consultation')}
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
