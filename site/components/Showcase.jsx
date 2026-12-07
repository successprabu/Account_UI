'use client';

import { useState } from 'react';
import Icon from './Icon';
import SmartLink from './SmartLink';
import { Crown } from './Ornaments';
import { useT } from './i18n';
import { PRODUCTS } from '../lib/products';

/* ---------------------------------------------------------------- live demos (pure CSS animation) */

function MahalDemo() {
  const t = useT();
  const booked = [3, 6, 7, 13, 14, 20, 27, 28];
  return (
    <>
      <div className="demo-card">
        <div className="demo-title">
          {t('Booking calendar')}
          <small>Nov 2027</small>
        </div>
        <div className="cal" aria-hidden="true">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <b key={i}>{d}</b>
          ))}
          {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
            <span key={d} className={d === 21 ? 'new' : booked.includes(d) ? 'booked' : undefined}>
              {d}
            </span>
          ))}
        </div>
      </div>
      <div className="toast-card">
        <span className="medallion">
          <Icon name="calendar" />
        </span>
        <span>
          {t('New booking request')} · {t('Wedding')}
          <small>21 Nov · {t('Advance')} ₹25,000</small>
        </span>
      </div>
    </>
  );
}

function SchoolDemo() {
  const t = useT();
  return (
    <>
      <div className="demo-card">
        <div className="demo-title">
          {t('Attendance')}
          <small>Class 8 B</small>
        </div>
        <div className="school-row" style={{ marginTop: 12 }}>
          <div className="ring" aria-hidden="true">
            <svg viewBox="0 0 112 112">
              <defs>
                <linearGradient id="ring-gold" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#f3d27a" />
                  <stop offset="1" stopColor="#a6782a" />
                </linearGradient>
              </defs>
              <circle className="track" cx="56" cy="56" r="46" />
              <circle className="value" cx="56" cy="56" r="46" />
            </svg>
            <b>92%</b>
          </div>
          <div className="mini-stat">
            <div>
              <span>{t('Present')}</span>
              <b>37</b>
            </div>
            <div>
              <span>{t('Absent')}</span>
              <b>3</b>
            </div>
            <div>
              <span>{t('Fee paid')}</span>
              <b>₹12,500</b>
            </div>
          </div>
        </div>
      </div>
      <div className="toast-card">
        <span className="medallion">
          <Icon name="school" />
        </span>
        <span>
          {t('Exam results published')}
          <small>{t('Portal for teachers, students and parents')}</small>
        </span>
      </div>
    </>
  );
}

function MoiDemo() {
  const t = useT();
  const rows = [
    ['ரா', 'ராஜேஷ் குமார்', 'மதுரை', '₹1,001'],
    ['மீ', 'மீனா சுந்தரம்', 'திருச்சி', '₹2,001'],
    ['செ', 'செந்தில் முருகன்', 'சேலம்', '₹501'],
  ];
  return (
    <>
      <div className="demo-card">
        <div className="demo-title">
          {t('Moi entries')}
          <small>{t('Wedding')}</small>
        </div>
        <div className="moi-list">
          {rows.map(([i, n, v, a], k) => (
            <div className="moi-row" key={n} style={{ animationDelay: `${k * 0.9}s` }}>
              <i>{i}</i>
              <span>
                {n}
                <small>{v}</small>
              </span>
              <b>{a}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="moi-total">
        <span>{t('Total')}</span>
        <b>₹1,24,503</b>
      </div>
    </>
  );
}

function ConstructionDemo() {
  const t = useT();
  const team = ['Murugan', 'Lakshmi', 'Rafiq', 'Suresh'];
  return (
    <div className="phone">
      <div className="demo-card">
        <div className="demo-title">
          {t('Attendance')}
          <small>Site A</small>
        </div>
        <div style={{ marginTop: 8 }}>
          {team.map((n, k) => (
            <div className="att-row" key={n}>
              <span>{n}</span>
              <span className="att-pills" aria-hidden="true">
                <span className={k !== 2 ? 'on' : undefined} style={{ animationDelay: `${k * 0.5}s` }}>
                  P
                </span>
                <span>H</span>
                <span className={k === 2 ? 'on' : undefined} style={{ animationDelay: `${k * 0.5}s` }}>
                  A
                </span>
              </span>
            </div>
          ))}
        </div>
        <div className="toast-card" style={{ background: '#0a1128', color: '#fbf7ee', marginTop: 10 }}>
          <span className="medallion">
            <Icon name="report" />
          </span>
          <span>
            {t('Daily report')}
            <small>{t('Sent for approval')}</small>
          </span>
        </div>
      </div>
    </div>
  );
}

const DEMOS = { mahal: MahalDemo, school: SchoolDemo, moitech: MoiDemo, construction: ConstructionDemo };
const SHOWN = PRODUCTS.filter((p) => p.showcase);
const OTHERS = PRODUCTS.filter((p) => !p.showcase);

/** Product tabs: a looping demo inside a palace arch on one side, what the product does on the other. */
export default function Showcase() {
  const t = useT();
  const [active, setActive] = useState(SHOWN[0].id);
  const p = SHOWN.find((x) => x.id === active);
  const Demo = DEMOS[p.id];
  return (
    <>
      <div className="product-tabs" role="tablist" aria-label={t('Products')}>
        {SHOWN.map((x) => (
          <button key={x.id} type="button" role="tab" className="product-tab" aria-selected={x.id === active} onClick={() => setActive(x.id)}>
            <Icon name={x.icon} />
            {t(x.title)}
          </button>
        ))}
      </div>

      <div className="showcase" role="tabpanel">
        <div className="arch-wrap" key={`demo-${p.id}`}>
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
        </div>
        <div className="showcase-copy" key={`copy-${p.id}`}>
          <span className="medallion">
            <Icon name={p.icon} />
          </span>
          <h3>
            {t(p.title)} {p.mobileOnly && <span className="badge" style={{ color: 'var(--gold-deep)' }}>{t('Android app')}</span>}
          </h3>
          <p className="tagline">{t(p.tagline)}</p>
          <p className="summary">{t(p.summary)}</p>
          <ul className="checklist">
            {p.features.map((f) => (
              <li key={f}>
                <Icon name="checkCircle" />
                <span>{t(f)}</span>
              </li>
            ))}
          </ul>
          <div className="showcase-actions">
            <SmartLink href={p.demo.href} external={p.demo.external} className="btn btn-navy">
              {t(p.mobileOnly ? p.cta.label : 'Try demo')}
              <Icon name="arrowRight" />
            </SmartLink>
            {p.pricing && (
              <SmartLink href={p.pricing} external={/^https?:/.test(p.pricing)} className="btn btn-outline">
                {t('Pricing')}
              </SmartLink>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-2 more-products">
        {OTHERS.map((o, i) => (
          <div className="reveal" style={{ '--d': `${i * 0.1}s` }} key={o.id}>
            <div className="royal-card more-card">
              <span className="medallion">
                <Icon name={o.icon} />
              </span>
              <div>
                <h3>
                  {t(o.title)} {o.comingSoon && <span className="badge" style={{ color: 'var(--maroon)' }}>{t('Coming soon')}</span>}
                </h3>
                <p>{t(o.summary)}</p>
                <SmartLink href={o.cta.href} className="btn btn-text">
                  {t(o.cta.label)}
                  <Icon name="arrowRight" />
                </SmartLink>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
