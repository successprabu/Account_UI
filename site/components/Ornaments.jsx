/** Decorative line art in gold (drawn here, no images): a rosette, a crown for the arch, and the hero's lower edge. */

const ring = (n, r, draw) => Array.from({ length: n }, (_, i) => draw((360 / n) * i, i, r));

/** A large rosette, like the carved medallions on a palace ceiling. Uses currentColor. */
export function Rosette({ className }) {
  return (
    <svg className={className} viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      <circle r="196" strokeWidth="0.8" />
      <circle r="188" strokeWidth="0.5" strokeDasharray="2 6" />
      <circle r="150" strokeWidth="0.8" />
      <circle r="96" strokeWidth="0.8" />
      <circle r="40" strokeWidth="1" />
      <circle r="14" strokeWidth="1" />
      {ring(24, 0, (a) => (
        <path key={`o${a}`} transform={`rotate(${a})`} d="M0 -150 C 22 -168 22 -184 0 -196 C -22 -184 -22 -168 0 -150 Z" strokeWidth="0.8" />
      ))}
      {ring(16, 0, (a) => (
        <path key={`m${a}`} transform={`rotate(${a})`} d="M0 -96 C 40 -110 34 -140 0 -150 C -34 -140 -40 -110 0 -96 Z" strokeWidth="0.8" />
      ))}
      {ring(16, 0, (a) => (
        <path key={`i${a + 11.25}`} transform={`rotate(${a + 11.25})`} d="M0 -40 C 20 -60 18 -84 0 -96 C -18 -84 -20 -60 0 -40 Z" strokeWidth="0.8" />
      ))}
      {ring(48, 0, (a) => (
        <line key={`l${a}`} transform={`rotate(${a})`} x1="0" y1="-14" x2="0" y2="-40" strokeWidth="0.5" />
      ))}
      {ring(32, 0, (a) => (
        <circle key={`d${a}`} transform={`rotate(${a})`} cx="0" cy="-122" r="2.2" fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}

/** A small crown-like finial drawn at the top of the arch. */
export function Crown({ className }) {
  return (
    <svg className={className} viewBox="0 0 48 40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M6 30 L4 12 L14 20 L24 4 L34 20 L44 12 L42 30 Z" strokeLinejoin="round" />
      <path d="M6 35 H42" />
      <circle cx="24" cy="4" r="2" fill="currentColor" />
      <circle cx="4" cy="12" r="1.6" fill="currentColor" />
      <circle cx="44" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

/** Scalloped lower edge of the hero, so the dark hero melts into the ivory page. */
export function ScallopEdge({ className }) {
  const w = 1440;
  const n = 36;
  const step = w / n;
  let d = `M0 46 L0 26`;
  for (let i = 0; i < n; i += 1) d += ` Q ${i * step + step / 2} 6 ${(i + 1) * step} 26`;
  d += ` L${w} 46 Z`;
  return (
    <svg className={className} viewBox={`0 0 ${w} 46`} preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** Thin gold rule with a diamond in the middle. */
export const Flourish = () => (
  <div className="flourish" aria-hidden="true">
    <i />
  </div>
);
