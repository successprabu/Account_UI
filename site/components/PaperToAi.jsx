'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';
import { useT } from './i18n';

const STAGES = [
  { id: 'paper', icon: 'notebook', label: 'Paper', caption: 'Notebooks, loose papers and totals that never match' },
  { id: 'digital', icon: 'monitor', label: 'Digital', caption: 'Every entry saved and every total right, on any device' },
  { id: 'ai', icon: 'sparkles', label: 'AI insights', caption: 'Smart suggestions from your own data' },
];
const STAGE_MS = 5500;

const ROWS = [
  ['Ravi Kumar · Advance', '₹5,000'],
  ['Invoice #214', '₹1,250'],
  ['Priya Stores', '₹3,400'],
  ['Office rent', '₹2,600'],
];

function Paper() {
  const t = useT();
  return (
    <div className="notebook" aria-hidden="true">
      {ROWS.map(([a, b], i) => (
        <div key={a}>
          <span>{a}</span>
          <span>{i === 2 ? <s>{b}</s> : b}</span>
        </div>
      ))}
      <div className="total">
        <span>{t('Total')}</span>
        <span>
          <s>₹13,150</s> ?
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

// Only the inner layers rotate. The pointer target stays fixed to avoid feedback.
function tilt(event) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  el.style.setProperty('--yaw', `${(x - 0.5) * 12}deg`);
  el.style.setProperty('--pitch', `${(0.5 - y) * 9}deg`);
  el.style.setProperty('--light', `${x * 100}%`);
}

function resetTilt(event) {
  for (const key of ['--pitch', '--yaw', '--light']) event.currentTarget.style.removeProperty(key);
}

export default function PaperToAi({ playing, paused, onPause }) {
  const t = useT();
  const [i, setI] = useState(2);
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setI(x => (x + 1) % STAGES.length), STAGE_MS);
    return () => clearTimeout(id);
  }, [i, playing]);

  return (
    <div className="story" onPointerMove={paused ? undefined : tilt} onPointerLeave={resetTilt}>
      <div className="story-rig">
        <div className="story-frame">
          <div className="story-inner">
            <div className="story-tabs" role="group" aria-label={t('From paper to AI')}>
              {STAGES.map((stage, n) => (
                <button key={stage.id} type="button" aria-pressed={n === i}
                  onClick={() => { setI(n); onPause(true); }}>
                  <Icon name={stage.icon} />{t(stage.label)}
                </button>
              ))}
              <button className="story-toggle" type="button" aria-label={paused ? 'Play animation' : 'Pause animation'}
                onClick={() => onPause(!paused)}>
                <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                  <path d={paused ? 'M4 2v14l12-7Z' : 'M4 3h3v12H4Zm7 0h3v12h-3Z'} />
                </svg>
              </button>
              {playing && <span key={i} className="story-progress" style={{ animationDuration: `${STAGE_MS}ms` }} />}
            </div>
            <div className="story-stack">
              {STAGES.map((stage, n) => {
                const View = VIEWS[stage.id];
                return (
                  <div className="story-stage" key={stage.id} aria-hidden={n !== i}>
                    <View />
                    <p className="story-caption">{t(stage.caption)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <span className="orbit-icon orbit-cloud" aria-hidden="true"><Icon name="cloud" /></span>
        <span className="orbit-icon orbit-star" aria-hidden="true"><Icon name="sparkles" /></span>
      </div>
    </div>
  );
}
