'use client';

import { Flourish, Rosette } from './Ornaments';

/** Eyebrow, serif title with a gold flourish, and an intro line. */
export function SectionHead({ eyebrow, title, intro }) {
  return (
    <div className="section-head reveal">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      <Flourish />
      {intro && <p className="lead">{intro}</p>}
    </div>
  );
}

// Animate complete words so ligatures and Indic vowel marks stay together.
export function KineticTitle({ text, gold = false }) {
  if (typeof text !== 'string') return text;
  return text.split(/(\s+)/).map((word, i) => i % 2 ? word : (
    <span key={i} className={gold ? 'kinetic-word gold-text' : 'kinetic-word'}
      style={{ '--word-delay': `${Math.min(i / 2, 9) * 52 + (gold ? 220 : 0)}ms` }}>{word}</span>
  ));
}

/** The dark title band at the top of an inner page. */
export function PageHero({ eyebrow, title, intro, children }) {
  return (
    <section className="hero page-hero on-dark">
      <Rosette className="hero-rosette" />
      <div className="container page-hero-inner">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1><KineticTitle text={title} /></h1>
        {intro && <p className="lead">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
