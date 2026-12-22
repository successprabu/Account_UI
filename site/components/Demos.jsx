'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from './i18n';

const tones = {
  mahal: '#ffcc76', school: '#87d9fd', moitech: '#ffa4ac',
  construction: '#ffac67', custom: '#b6adff', healthcare: '#70e2cd',
};

// A common evening skyline behind six different product illustrations.
function Scene({ id, step }) {
  const school = id === 'school';
  const clinic = id === 'healthcare';
  return (
    <svg className="preview-art" viewBox="0 0 400 132" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="200" cy="132" r="122" fill="currentColor" opacity=".07" />
      <circle cx="200" cy="132" r="96" fill="currentColor" opacity=".09" />
      <circle cx="296" cy="41" r="15" fill="currentColor" />
      <path stroke="white" opacity=".5" d="M40 55h36m-21-5h12m239 22h48m-29-6h18M103 24v8m-4-4h8m238 4v5m-2.5-2.5h5" />
      {[0,1,2,3,4,5,6,7,8,9].map(i => (
        <rect key={i} x={i*42} y={80+i*23%37} width="38" height="60" rx="4" fill="currentColor" opacity=".13" />
      ))}
      {(school || clinic || id === 'mahal') && (
        <g stroke="#182949" strokeWidth="2">
          <path fill="#fff1d4" d="M99 127V68h202v59Z" />
          <path fill="currentColor" d="M90 70l17-16h186l17 16Z" />
          {[111,134,250,273].map(x => <g key={x}>
            <rect x={x} y="81" width="15" height="31" rx={school ? 1 : 7} fill="#263859" />
            <path d={`M${x+3} 96h9`} stroke="currentColor" />
          </g>)}
          <path fill="white" d="M161 127V55h78v72Z" />
          {clinic ? <path fill="currentColor" d="M191 28h18v14h14v18h-14v14h-18V60h-14V42h14Z" /> :
            <path fill="currentColor" d={school ? 'M148 58l52-36 52 36Z' : 'M153 58Q142 41 181 29L200 14l19 15Q258 41 247 58Z'} />}
          {school && <><circle cx="200" cy="44" r="10" fill="white"/><path d="M200 38v6l5 2" /></>}
          <path fill="#203458" d="M181 127V98a19 19 0 0 1 38 0v29Z"/>
          <path fill="currentColor" stroke="none" opacity={step === 2 ? 1 : .35} d="M185 127V98a15 15 0 0 1 30 0v29Z"/>
          {id === 'mahal' && [0,1].map(i => <g key={i} transform={i ? 'translate(400 0) scale(-1 1)' : undefined}>
            <path d="M17 58Q88 102 183 33" stroke="#ffdf96" strokeWidth="1"/>
            {[29,50,72,94,116,138,160].map((x,j) => <circle key={x} cx={x} cy={[65,72,74,73,68,61,50][j]} r="3.5" stroke="none" fill={j%3===step?'white':'#ffc358'}/>)}
          </g>)}
          {(school || clinic) && <g className="preview-move" style={{ transform: `translateX(${step*39}px)` }}>
            <path fill={school?'#ffd36c':'white'} d="M40 118V89h63l14 16v13Z"/>
            <path strokeWidth="8" strokeDasharray="10 4" d="M47 99h54"/>
            {clinic && <path stroke="#de5468" strokeWidth="4" d="M60 99v12m-6-6h12"/>}
            {[56,101].map(x=><circle key={x} cx={x} cy="119" r="7" fill="#14243d"/>)}
          </g>}
        </g>
      )}
      {id === 'construction' && <g stroke="currentColor" strokeWidth="3">
        <path d="M113 128V19h17v109M80 39h216l-10-10H80Zm9-11 33-18 91 18M113 39l17 20-17 20 17 20-17 20"/>
        <path d="M80 40h22v11H80Z" fill="currentColor"/>
        <path d="M162 127V80m44 47V80m44 47V80" stroke="#fff0d1" />
        {[118,99,80].map(y=><rect key={y} x="150" y={y} width="112" height="7" fill="#fff0d1" stroke="none"/>)}
        <g className="preview-move" style={{transform:`translate(${-step*35}px,${step*6}px)`}}>
          <path d="M276 39v10l-26 11h52l-26-11" strokeWidth="1.5"/>
          <path d="M225 60h102" strokeWidth="8"/>
        </g>
      </g>}
      {id === 'moitech' && <g stroke="#202a46" strokeWidth="2">
        <path d="M126 70l74-55 74 55v55H126Z" fill="currentColor"/>
        <g className="preview-move" style={{transform:`translateY(${step*15}px)`}}>
          <rect x="151" y="22" width="98" height="72" rx="8" fill="#fff3cf"/>
          <circle cx="200" cy="50" r="20" fill="#ffd379"/>
          <text x="200" y="59" fontSize="24" textAnchor="middle" fill="#14213d" stroke="none">₹</text>
        </g>
        <path fill="#fc818d" d="M126 65l74 40 74-40v60H126Z"/>
        <path fill="currentColor" d="M126 125l74-38 74 38Z"/>
        <circle cx="200" cy="98" r="10" fill="#ffd379"/>
      </g>}
      {id === 'custom' && <g stroke="#182748" strokeWidth="3">
        <rect x="112" y="19" width="162" height="97" rx="8" fill="white"/>
        <path fill="currentColor" d="M112 41V25q0-6 6-6h150q6 0 6 6v16Z"/>
        <path d="M124 30h1m8 0h1m8 0h1M132 57v40m14-40h44m-44 11h31"/>
        {[0,1,2].map(i=><rect key={i} x={151+i*28} y={90-i*12} width="17" height={14+i*12} fill={step>=i?'currentColor':'#eee'} stroke="none"/>)}
        <rect x="235" y="53" width="50" height="74" rx="8" fill="#24335a"/>
        <path stroke="currentColor" strokeWidth="5" d={step===2?'M248 90l9 9 15-20':'M248 80h23m-23 12h14'}/>
      </g>}
      <path d="M30 127h340" stroke="currentColor" opacity=".65"/>
    </svg>
  );
}

const gifts = [['ராஜேஷ் · மதுரை',1001], ['மீனா · திருச்சி',2001], ['செந்தில் · சேலம்',501]];
const money = n => '₹' + n.toLocaleString('en-IN');

function workflow(id, step, t) {
  switch (id) {
    case 'mahal':
      return [t('Booking calendar'), 'Nov 2027', null,
        [t('New booking request'), t('Wedding'), t('Advance')][step],
        step === 2 ? '21 Nov · ₹25,000' : '21 Nov'];
    case 'school': {
      const present = [32, 36, 38][step];
      return [t('Attendance'), '8 B', [[t('Present'),present],[t('Absent'),40-present]],
        t('Attendance'), present * 100 / 40 + '%'];
    }
    case 'moitech':
      return [t('Moi entries'), t('Wedding'), gifts.map(([name,n])=>[name,money(n)]),
        t('Total'), money(gifts.slice(0,step+1).reduce((sum,[,n])=>sum+n,0))];
    case 'construction':
      return [t('Attendance'), 'Site A', [['Murugan',t('Present')],['Lakshmi',t('Present')],['Rafiq',t('Absent')]],
        t('Daily report'), step === 2 ? t('Sent for approval') : (step+1) + ' / 3'];
    case 'custom':
      return [t('Custom Software'), 'Web + Android',
        [['INV-101','₹2,400'],['INV-102','₹1,200'],['INV-103','₹600']],
        t('Total'), money([2400,3600,4200][step])];
    case 'healthcare':
      return [t('Appointment booking and queue display'), 'OPD',
        [['09:00','A01'],['09:15','A02'],['09:30','A03']],
        t('Coming soon'), 'OPD · A0' + (step+1)];
  }
}

export default function ProductPreview({ product }) {
  const t = useT();
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(true);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduce(media.matches);
    sync();
    media.addEventListener('change', sync);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!visible || paused || reduce) return;
    const timer = setInterval(() => setStep(s => (s+1)%3), 2400);
    return () => clearInterval(timer);
  }, [visible, paused, reduce]);

  const { id } = product;
  const frame = reduce ? 2 : step;
  const [title, context, rows, label, value] = workflow(id, frame, t);
  return (
    <div className="product-preview" ref={ref} style={{ '--tone': tones[id] }}>
      <div className="preview-head">
        <strong>{t(product.title)}</strong>
        {!reduce && <button type="button" onClick={() => setPaused(!paused)}
          aria-label={`${paused ? 'Play' : 'Pause'} · ${t(product.title)}`}>
          <svg viewBox="0 0 18 18" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M4 2v14l12-7Z' : 'M4 3h3v12H4Zm7 0h3v12h-3Z'} />
          </svg>
        </button>}
      </div>
      <div aria-hidden="true">
        <Scene id={id} step={frame}/>
        <div className="preview-sheet">
          <div className="preview-line"><strong>{title}</strong><small>{context}</small></div>
          {id === 'mahal' ? (
            <div className="preview-calendar">
              {['S','M','T','W','T','F','S'].map((day,i)=><small key={i}>{day}</small>)}
              <span />
              {Array.from({length:30},(_,i)=>i+1).map(day=>
                <span key={day} className={day===21 ? 'selected phase-'+frame :
                  [3,6,7,13,14,20,27,28].includes(day) ? 'reserved' : undefined}>{day===21 && frame===2 ? '✓ 21' : day}</span>)}
            </div>
          ) : (
            <div className="preview-rows">
              {rows.map(([name,amount],i) => (
                <div key={name} className="preview-line" data-current={i===frame && id!=='school'}>
                  <span>{name}</span>
                  <strong>{i>frame && !['school','healthcare'].includes(id) ? '—' : amount}</strong>
                </div>
              ))}
              {id==='school' && <div className="preview-meter"><div style={{width:value}} /></div>}
            </div>
          )}
          <div className="preview-line preview-result">
            <span>{label}</span><strong key={frame}>{value}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
