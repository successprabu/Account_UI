'use client';

import { useMemo, useState } from 'react';
import { PageHero } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { track } from '../../lib/api';
import { amountsIn, auspicious } from '../../lib/moiCalc';

// Every link from this page says where the visitor came from, so sign-ups from the calculator can be counted.
const UTM = 'utm_source=moi_calculator&utm_medium=site&utm_campaign=free_tool';
const THIS_YEAR = new Date().getFullYear();
const RAISES = [0, 3, 5, 8];

const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const digits = (v) => v.replace(/[^\d]/g, '').slice(0, 9);

export default function MoiCalculatorPage() {
  const t = useT();
  const [gave, setGave] = useState('1001');
  const [year, setYear] = useState(String(THIS_YEAR - 5));
  const [raise, setRaise] = useState(5);
  const [notes, setNotes] = useState('');

  const result = useMemo(() => {
    const amount = Number(gave) || 0;
    const years = Math.min(60, Math.max(0, THIS_YEAR - (Number(year) || THIS_YEAR)));
    const grown = amount * (1 + raise / 100) ** years;
    const same = auspicious(amount);
    const today = auspicious(grown);
    const more = auspicious(today + (today < 2000 ? 100 : today < 10000 ? 500 : 1000));
    return { amount, years, same, today, more };
  }, [gave, year, raise]);

  const list = useMemo(() => amountsIn(notes), [notes]);
  const total = list.reduce((a, b) => a + b, 0);

  return (
    <>
      <PageHero
        eyebrow={t('Free tool')}
        title={t('Moi calculator')}
        intro={t('How much moi to return, and the total of a moi notebook page. Free, no sign-in.')}
      />
      <section className="section section-ivory section-lifted">
        <div className="container lift">
          <div className="grid-2 calc-grid">
            <article className="lift-panel calc-panel">
              <h2>{t('How much moi to return?')}</h2>
              <p className="calc-note">{t('Enter what they gave you and when. We suggest amounts in the usual style, ending in 1.')}</p>
              <div className="field">
                <label htmlFor="calc-gave">{t('Moi they gave you (₹)')}</label>
                <input id="calc-gave" inputMode="numeric" value={gave} onChange={(e) => setGave(digits(e.target.value))} />
              </div>
              <div className="field">
                <label htmlFor="calc-year">{t('Year they gave it')}</label>
                <input id="calc-year" inputMode="numeric" value={year} onChange={(e) => setYear(digits(e.target.value).slice(0, 4))} />
              </div>
              <div className="field">
                <span className="calc-label">{t('Add for each year since then')}</span>
                <div className="chips" role="radiogroup" aria-label={t('Add for each year since then')}>
                  {RAISES.map((r) => (
                    <button key={r} type="button" role="radio" aria-checked={raise === r} className={raise === r ? 'on' : undefined} onClick={() => setRaise(r)}>
                      {r === 0 ? t('Nothing') : `${r}%`}
                    </button>
                  ))}
                </div>
              </div>

              {result.amount > 0 && (
                <div className="calc-results" aria-live="polite">
                  <div className="calc-result">
                    <span>{t('Same as they gave')}</span>
                    <strong>{inr(result.same)}</strong>
                  </div>
                  <div className="calc-result calc-main">
                    <span>{result.years > 0 ? t('Worth today ({{n}} years later)', { n: result.years }) : t('Worth today')}</span>
                    <strong>{inr(result.today)}</strong>
                  </div>
                  <div className="calc-result">
                    <span>{t('A little more')}</span>
                    <strong>{inr(result.more)}</strong>
                  </div>
                  <p className="calc-note">{t('Customs differ between families and places. Use this as a guide.')}</p>
                </div>
              )}
            </article>

            <article className="lift-panel calc-panel">
              <h2>{t('Total of a moi notebook page')}</h2>
              <p className="calc-note">{t('Type or paste the amounts, one per line or with spaces. We add them up.')}</p>
              <div className="field">
                <label htmlFor="calc-notes">{t('Amounts')}</label>
                <textarea id="calc-notes" rows={8} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={'501\n1001\n201\n2,001'} />
              </div>
              <div className="calc-results">
                <div className="calc-result">
                  <span>{t('Entries')}</span>
                  <strong>{list.length}</strong>
                </div>
                <div className="calc-result calc-main">
                  <span>{t('Total')}</span>
                  <strong>{inr(total)}</strong>
                </div>
              </div>
            </article>
          </div>

          <div className="lift-panel calc-cta">
            <h2>{t('Record every moi on your phone')}</h2>
            <p>{t('DigiMoi records each moi with the name and village, adds it up as you go, and keeps a list of what to return. Tamil names, helpers at the counter, reports and WhatsApp thank-yous. Free for 7 days.')}</p>
            <div className="calc-cta-actions">
              <a className="btn btn-gold" href={`/purchase?${UTM}`} onClick={() => track('moi_calculator_cta', { cta: 'try_free' })}>
                {t('Try DigiMoi free')}
              </a>
              <a className="btn btn-outline" href={`/services?${UTM}#moitech`} onClick={() => track('moi_calculator_cta', { cta: 'learn_more' })}>
                {t('See how it works')}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
