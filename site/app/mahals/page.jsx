'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../components/Icon';
import { Rosette } from '../../components/Ornaments';
import { PageHero, SectionHead } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { API, call } from '../../lib/api';

const OCCASIONS = [
  { key: 'Marriage', emoji: '💍' },
  { key: 'Reception', emoji: '🎊' },
  { key: 'Engagement', emoji: '💐' },
  { key: 'Birthday', emoji: '🎂' },
  { key: 'Baby shower', emoji: '👶' },
  { key: 'Ear piercing', emoji: '🪔' },
  { key: 'House warming', emoji: '🏡' },
  { key: 'Corporate', emoji: '💼' },
];
const STEPS = [
  { icon: 'pin', title: 'Search halls', text: 'By area, event and number of guests' },
  { icon: 'calendar', title: 'Pick a free date', text: 'See which dates are open before you call' },
  { icon: 'arrowRight', title: 'Send a request', text: 'Just your name, phone and event details' },
  { icon: 'checkCircle', title: 'Owner confirms', text: 'Track it any time with your booking number' },
];

const rupees = (v) => `₹${Number(v).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const placeLine = (m) => [m?.landmark, m?.districtName, m?.stateName].filter(Boolean).join(', ');
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const photoUrl = (id) => `${API}MahalBooking/Public/Photo/${id}?size=thumb`;

function RotatingWord({ words }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % words.length), 2400);
    return () => clearInterval(id);
  }, [words.length]);
  return (
    <span className="rotating" aria-live="polite">
      {words.map((w, n) => (
        <span key={w} className={n === i ? 'on' : undefined} aria-hidden={n !== i}>
          {w}
        </span>
      ))}
    </span>
  );
}

function HallImage({ mahal }) {
  const [broken, setBroken] = useState(false);
  const src = mahal.coverPhotoId ? photoUrl(mahal.coverPhotoId) : /^https:\/\//.test(mahal.imageUrl || '') ? mahal.imageUrl : '';
  const initials = (mahal.mahalName || 'Mahal')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  return src && !broken ? (
    <img src={src} alt={mahal.mahalName} loading="lazy" onError={() => setBroken(true)} />
  ) : (
    <span className="hall-ph" aria-hidden="true">
      <Icon name="mahal" />
      <b>{initials}</b>
    </span>
  );
}

function HallCard({ m, date }) {
  const t = useT();
  const free = m.availableOnDate;
  return (
    <a className="hall-card" href={`/mahals/${m.id}${date ? `?date=${date}` : ''}`}>
      <span className="hall-photo">
        <HallImage mahal={m} />
        {free !== null && free !== undefined && <span className={`hall-free${free ? '' : ' booked'}`}>{t(free ? 'Available' : 'Booked')}</span>}
        {m.pricePerDay > 0 && (
          <span className="hall-price">
            <b>{rupees(m.pricePerDay)}</b> / {t('day')}
          </span>
        )}
      </span>
      <span className="hall-body">
        <b className="hall-name">{m.mahalName}</b>
        {placeLine(m) && (
          <span className="hall-line">
            <Icon name="pin" />
            {placeLine(m)}
          </span>
        )}
        {m.capacity > 0 && (
          <span className="hall-line">
            <Icon name="team" />
            {t('Up to {{n}} guests', { n: Number(m.capacity).toLocaleString('en-IN') })}
          </span>
        )}
        {(m.eventTypes || []).length > 0 && (
          <span className="hall-tags">
            {m.eventTypes.slice(0, 3).map((e) => (
              <span key={e}>{t(e)}</span>
            ))}
            {m.eventTypes.length > 3 && <span>+{m.eventTypes.length - 3}</span>}
          </span>
        )}
      </span>
    </a>
  );
}

/** Public: search halls that take online bookings by place, date, guests and occasion. */
export default function FindMahalPage() {
  const t = useT();
  const [q, setQ] = useState('');
  const [eventType, setEventType] = useState('');
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState('');
  const [district, setDistrict] = useState('');
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mahals, setMahals] = useState([]);
  const [places, setPlaces] = useState([]);
  const first = useRef(true);

  // Filters from the address (?q=&event=&date=&guests=&district=), so a shared link opens the same search.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ(p.get('q') || '');
    setEventType(p.get('event') || '');
    setDate(p.get('date') || '');
    setGuests(p.get('guests') || '');
    setDistrict(p.get('district') || '');
    setReady(true);
  }, []);

  const run = useCallback(async (f) => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (f.q) params.set('q', f.q);
    if (f.eventType) params.set('eventType', f.eventType);
    if (f.date) params.set('date', f.date);
    if (f.guests) params.set('guests', f.guests);
    if (f.district) params.set('district', f.district);
    const res = await call(`MahalBooking/Public/Search${params.toString() ? `?${params}` : ''}`);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      setMahals([]);
      return;
    }
    const list = res.data || [];
    if (f.date) list.sort((a, b) => Number(b.availableOnDate) - Number(a.availableOnDate));
    setMahals(list);
    if (!f.district) {
      const seen = new Map();
      list.forEach((m) => m.district && m.districtName && seen.set(String(m.district), m.districtName));
      setPlaces([...seen.entries()].sort((a, b) => a[1].localeCompare(b[1])));
    }
  }, []);

  const filters = useMemo(() => ({ q, eventType, date, guests, district }), [q, eventType, date, guests, district]);

  // Search as the visitor types or picks (short pause for typing), and keep the address in step.
  useEffect(() => {
    if (!ready) return undefined;
    const id = setTimeout(
      () => {
        run(filters);
        const p = new URLSearchParams();
        if (filters.q) p.set('q', filters.q);
        if (filters.eventType) p.set('event', filters.eventType);
        if (filters.date) p.set('date', filters.date);
        if (filters.guests) p.set('guests', filters.guests);
        if (filters.district) p.set('district', filters.district);
        window.history.replaceState(null, '', `/mahals${p.toString() ? `?${p}` : ''}`);
      },
      first.current ? 0 : 350,
    );
    first.current = false;
    return () => clearTimeout(id);
  }, [filters, run, ready]);

  const clear = () => {
    setQ('');
    setEventType('');
    setDate('');
    setGuests('');
    setDistrict('');
  };
  const hasFilters = q || eventType || date || guests || district;
  const available = date ? mahals.filter((m) => m.availableOnDate).length : null;

  return (
    <>
      <PageHero eyebrow={t('Online mahal booking')} title={t('Find the perfect hall for your celebration')}>
        <p className="hero-made-for center-row">
          {t('Perfect for')} <RotatingWord words={OCCASIONS.map((o) => t(o.key))} />
        </p>
        <ul className="included">
          {['See free dates', 'Compare price and capacity', 'Request in minutes'].map((x) => (
            <li key={x}>
              <Icon name="checkCircle" />
              {t(x)}
            </li>
          ))}
        </ul>
      </PageHero>

      {/* Search panel rising over the dark band */}
      <section className="section section-ivory section-lifted find-hall">
        <div className="container lift">
          <form
            className="lift-panel search-panel"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              run(filters);
            }}
          >
            <div className="search-fields">
              <label className="sf sf-q">
                <span>{t('Hall, area or pincode')}</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Madurai, 625001…" />
              </label>
              <label className="sf">
                <span>{t('Event date')}</span>
                <input type="date" value={date} min={today()} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label className="sf">
                <span>{t('Guests')}</span>
                <input inputMode="numeric" value={guests} onChange={(e) => setGuests(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="500" />
              </label>
              <button type="submit" className="btn btn-gold">
                {t('Search')}
              </button>
            </div>
            <p className="occasion-label">{t('What are you celebrating?')}</p>
            <div className="occasions" role="group" aria-label={t('Occasion')}>
              {OCCASIONS.map((o) => (
                <button key={o.key} type="button" aria-pressed={eventType === o.key} onClick={() => setEventType(eventType === o.key ? '' : o.key)}>
                  <span aria-hidden="true">{o.emoji}</span>
                  {t(o.key)}
                </button>
              ))}
            </div>
          </form>

          <div className="results-head">
            <h2>
              {loading ? t('Searching…') : t(mahals.length === 1 ? '{{n}} hall' : '{{n}} halls', { n: mahals.length })}
              {!loading && available !== null && (
                <small>
                  {' · '}
                  {t('{{n}} free on {{date}}', {
                    n: available,
                    date: new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
                  })}
                </small>
              )}
            </h2>
            <div className="results-actions">
              {hasFilters && (
                <button type="button" className="btn btn-text" onClick={clear}>
                  {t('Clear filters')}
                </button>
              )}
              <a className="btn btn-outline btn-sm" href="/mahals/status">
                <Icon name="report" />
                {t('Check my booking')}
              </a>
            </div>
          </div>

          {places.length > 1 && (
            <div className="place-chips" role="group" aria-label="District">
              <button type="button" aria-pressed={!district} onClick={() => setDistrict('')}>
                {t('All places')}
              </button>
              {places.map(([id, name]) => (
                <button key={id} type="button" aria-pressed={district === id} onClick={() => setDistrict(district === id ? '' : id)}>
                  <Icon name="pin" />
                  {name}
                </button>
              ))}
            </div>
          )}

          {error && (
            <p className="notice error" role="alert">
              {t(error)}{' '}
              <button type="button" className="btn btn-text" onClick={() => run(filters)}>
                {t('Retry')}
              </button>
            </p>
          )}

          {loading ? (
            <div className="hall-grid" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="hall-card skeleton" />
              ))}
            </div>
          ) : mahals.length === 0 && !error ? (
            <div className="royal-card empty">
              <span className="medallion">
                <Icon name="mahal" />
              </span>
              <h3>{t('No halls match your search')}</h3>
              <p>{t(hasFilters ? 'Try another date, fewer guests or a different area.' : 'No halls are taking online bookings yet. Please check back soon.')}</p>
              {hasFilters && (
                <button type="button" className="btn btn-navy" onClick={clear}>
                  {t('Clear filters')}
                </button>
              )}
            </div>
          ) : (
            <div className="hall-grid">
              {mahals.map((m) => (
                <HallCard key={m.id} m={m} date={date} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-navy on-dark">
        <div className="container">
          <SectionHead eyebrow={t('How booking works')} title={t('Your hall booked in four easy steps')} />
          <div className="steps steps-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="step reveal" style={{ '--d': `${0.1 + i * 0.15}s` }}>
                <div className="step-num">{i + 1}</div>
                <h3>{t(s.title)}</h3>
                <p>{t(s.text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="cta reveal">
            <div className="cta-art" aria-hidden="true">
              <Rosette className="cta-rosette" />
              <Rosette className="cta-rosette right" />
            </div>
            <span className="eyebrow">{t('Mahal Management')}</span>
            <h2 style={{ marginTop: 16 }}>{t('Own a mahal?')}</h2>
            <p>{t('List your hall here and take bookings online, with a calendar that stops double bookings. The first month is free.')}</p>
            <div className="hero-actions">
              <a href="/mahal-reg" className="btn btn-gold">
                {t('Register your mahal')}
                <Icon name="arrowRight" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
