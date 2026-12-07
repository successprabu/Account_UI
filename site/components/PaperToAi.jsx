'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';
import { useT } from './i18n';

const STAGES = [
  { id: 'paper', icon: 'notebook', label: 'Paper', caption: 'Notebooks, loose papers and totals that never match' },
  { id: 'digital', icon: 'monitor', label: 'Digital', caption: 'Every entry saved and every total right, on any device' },
  { id: 'ai', icon: 'sparkles', label: 'AI insights', caption: 'Smart suggestions from your own data' },
];
const STAGE_MS = 4200;

const ROWS = [
  ['Ravi Kumar · Advance', '₹5,000'],
  ['Invoice #214', '₹1,250'],
  ['Priya Stores', '₹3,400'],
  ['Office rent', '₹2,600'],
];

function Paper() {
  return (
    <div className="notebook" aria-hidden="true">
      {ROWS.map(([a, b], i) => (
        <div key={a}>
          <span>{a}</span>
          <span>{i === 2 ? <s>{b}</s> : b}</span>
        </div>
      ))}
      <div className="total">
        <span>Total</span>
        <span>
          <s>13,150</s> 12,7?? ?
        </span>
      </div>
    </div>
  );
}

function Digital() {
  const t = useT();
  return (
    <>
      <div className="ledger">
        <div className="ledger-row">
          <span>{t('Name')}</span>
          <span>₹</span>
        </div>
        {ROWS.map(([a, b], i) => (
          <div className="ledger-row" key={a} style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
            <span>{a}</span>
            <span>{b}</span>
          </div>
        ))}
        <div className="ledger-row total" style={{ animationDelay: '0.6s' }}>
          <span>{t('Total')}</span>
          <span>₹12,250</span>
        </div>
      </div>
      <span className="synced">
        <Icon name="cloud" />
        {t('Saved in the cloud')}
      </span>
    </>
  );
}

function Insight() {
  const t = useT();
  const bars = [38, 52, 46, 64, 58, 80, 92];
  return (
    <>
      <div className="insight-chart" aria-hidden="true">
        {bars.map((h, i) => (
          <i key={i} className={i < 5 ? 'navy' : undefined} style={{ height: `${h}%`, animationDelay: `${i * 0.08}s` }} />
        ))}
      </div>
      <div className="insight-note">
        <span className="medallion">
          <Icon name="sparkles" />
        </span>
        <p>
          <b>{t('AI tip')}</b> {t('Sales are highest on weekends. Plan more stock and staff for Saturdays.')}
        </p>
      </div>
    </>
  );
}

const VIEWS = { paper: Paper, digital: Digital, ai: Insight };

/** The hero story: a notebook page becomes clean digital records, then an AI suggestion. Plays by itself. */
export default function PaperToAi() {
  const t = useT();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return undefined;
    const id = setTimeout(() => setI((x) => (x + 1) % STAGES.length), STAGE_MS);
    return () => clearTimeout(id);
  }, [i, paused]);
  const s = STAGES[i];
  const View = VIEWS[s.id];
  return (
    <div className="story" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="story-frame">
        <div className="story-inner">
          <div className="story-tabs" role="tablist" aria-label={t('From paper to AI')}>
            {STAGES.map((x, n) => (
              <button key={x.id} type="button" role="tab" aria-selected={n === i} onClick={() => setI(n)}>
                <Icon name={x.icon} />
                {n + 1}. {t(x.label)}
              </button>
            ))}
          </div>
          {!paused && <span key={i} className="story-progress" style={{ animationDuration: `${STAGE_MS}ms` }} />}
          <div className="story-stage" key={s.id} role="tabpanel">
            <View />
            <p className="story-caption">{t(s.caption)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
