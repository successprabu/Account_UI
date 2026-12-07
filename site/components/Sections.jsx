'use client';

import { Flourish, Rosette, ScallopEdge } from './Ornaments';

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

/** The dark title band at the top of an inner page. */
export function PageHero({ eyebrow, title, intro, children }) {
  return (
    <section className="hero page-hero on-dark">
      <Rosette className="hero-rosette" />
      <div className="container page-hero-inner">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {intro && <p className="lead">{intro}</p>}
        {children}
      </div>
      <ScallopEdge className="hero-bottom-edge" />
    </section>
  );
}
