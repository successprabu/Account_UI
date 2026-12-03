import { useEffect, useRef, useState } from 'react';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { useTx } from '../../language/site';
import { useCountUp } from '../public/home/motion';
import './festive.css';

/**
 * Light festive touches for the public hall-booking page: a marigold toran, drifting petals, sparkles, a turning
 * kolam, occasion tiles with emoji and a small stats strip. CSS animations only (no GIFs or video to download),
 * paused when off screen and switched off for reduced motion.
 */

/** Adds .mf-paused to the element while it is off screen, so its animations stop using the phone's battery. */
export const usePauseOffscreen = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('mf-paused', !e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
};

/** Marigold and mango-leaf garland hanging along the top of the hero. */
export const Toran = ({ strands = 16 }) => (
  <Box aria-hidden className="mf-toran">
    {Array.from({ length: strands }, (_, i) => (
      <span key={i} className="mf-strand" style={{ animationDelay: `${-(i % 5) * 0.7}s`, animationDuration: `${4 + (i % 3)}s` }}>
        {Array.from({ length: 3 + (i % 2) }, (_, k) => <i key={k} />)}
        <b />
      </span>
    ))}
  </Box>
);

const PETAL_COLOURS = ['#fda4af', '#fbbf24', '#f472b6', '#fde68a', '#fb7185'];
/** A few rose and marigold petals drifting down the hero. */
export const Petals = ({ count = 10 }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <span
        key={i}
        aria-hidden
        className="mf-petal"
        style={{
          left: `${(i * 97) % 100}%`,
          background: PETAL_COLOURS[i % PETAL_COLOURS.length],
          animationDuration: `${9 + (i % 4) * 2}s`,
          animationDelay: `${-i * 1.7}s`,
        }}
      />
    ))}
  </>
);

/** Twinkling lights. */
export const Sparkles = ({ count = 12 }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <span
        key={i}
        aria-hidden
        className="mf-spark"
        style={{ left: `${(i * 37 + 7) % 96}%`, top: `${(i * 53 + 18) % 82}%`, animationDuration: `${2.2 + (i % 4) * 0.6}s`, animationDelay: `${-i * 0.4}s` }}
      />
    ))}
  </>
);

/** A kolam (rangoli) pattern that turns very slowly behind a picture. */
export const Kolam = () => (
  <Box aria-hidden component="svg" viewBox="0 0 200 200" className="mf-kolam" sx={{ width: '124%', height: '124%' }}>
    <g fill="none" stroke="#fde68a" strokeWidth="1.2">
      <circle cx="100" cy="100" r="92" strokeDasharray="3 6" />
      <circle cx="100" cy="100" r="76" />
      <circle cx="100" cy="100" r="60" strokeDasharray="1 5" />
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="100" cy="40" rx="10" ry="22" transform={`rotate(${i * 30} 100 100)`} />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={`d${i}`} cx="100" cy="12" r="2" fill="#fde68a" transform={`rotate(${i * 15} 100 100)`} />
      ))}
    </g>
  </Box>
);

/** Occasions with a friendly emoji; tapping one shows the halls for it. */
export const OCCASIONS = [
  { key: 'Marriage', emoji: '💍', color: '#e11d48' },
  { key: 'Reception', emoji: '🎊', color: '#7c3aed' },
  { key: 'Engagement', emoji: '💐', color: '#db2777' },
  { key: 'Birthday', emoji: '🎂', color: '#f59e0b' },
  { key: 'Baby shower', emoji: '👶', color: '#10b981' },
  { key: 'Ear piercing', emoji: '🪔', color: '#0ea5e9' },
  { key: 'House warming', emoji: '🏡', color: '#f97316' },
  { key: 'Corporate', emoji: '💼', color: '#475569' },
];

export const OccasionTiles = ({ value, onPick }) => {
  const tx = useTx();
  return (
    <Box
      sx={{
        // Phones: one row that scrolls sideways (saves two rows of height). Wide screens: all eight in a row.
        display: { xs: 'flex', md: 'grid' },
        gridTemplateColumns: { md: 'repeat(8, 1fr)' },
        gap: { xs: 1, md: 1.25 },
        overflowX: { xs: 'auto', md: 'visible' },
        mx: { xs: -2, md: 0 },
        px: { xs: 2, md: 0 },
        pb: { xs: 0.5, md: 0 },
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
      role="group"
      aria-label={tx('Occasion')}
    >
      {OCCASIONS.map((o) => {
        const on = value === o.key;
        return (
          <ButtonBase
            key={o.key}
            className="mf-occasion"
            onClick={() => onPick(on ? '' : o.key)}
            aria-pressed={on}
            sx={{
              flexDirection: 'column',
              gap: 0.5,
              flexShrink: 0,
              minWidth: { xs: 78, md: 0 },
              py: { xs: 1, md: 1.25 },
              px: 0.75,
              borderRadius: 3,
              border: 2,
              borderColor: on ? o.color : 'divider',
              bgcolor: on ? `${o.color}14` : 'background.paper',
              boxShadow: on ? `0 8px 20px ${o.color}33` : 'none',
            }}
          >
            <span className="mf-emoji" aria-hidden>{o.emoji}</span>
            <Typography variant="caption" sx={{ fontWeight: 700, color: on ? o.color : 'text.primary', lineHeight: 1.2, textAlign: 'center' }}>
              {tx(o.key)}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

/** Real numbers from the search: halls listed, places and (with a date) halls free that day. */
export const StatsStrip = ({ halls, places, free, biggest }) => {
  const tx = useTx();
  const h = useCountUp(halls);
  const p = useCountUp(places);
  const f = useCountUp(free ?? 0);
  const b = useCountUp(biggest);
  const items = [
    { emoji: '🏛️', value: h, label: tx('Halls taking online bookings') },
    { emoji: '📍', value: p, label: tx('Places') },
    free !== null && free !== undefined
      ? { emoji: '✅', value: f, label: tx('Free on your date') }
      : { emoji: '👥', value: b ? b.toLocaleString('en-IN') : '—', label: tx('Guests in the biggest hall') },
    { emoji: '💬', value: '24×7', label: tx('Booking requests, any time') },
  ];
  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', borderRadius: 4, overflow: 'hidden', border: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      {items.map((it, i) => (
        <Box key={it.label} sx={{ flex: { xs: '1 1 50%', md: '1 1 25%' }, p: { xs: 1.75, md: 2.25 }, textAlign: 'center', borderLeft: { md: i ? 1 : 0 }, borderTop: { xs: i > 1 ? 1 : 0, md: 0 }, borderColor: 'divider' }}>
          <Typography sx={{ fontSize: 26, lineHeight: 1 }} aria-hidden>{it.emoji}</Typography>
          <Typography variant="h5" component="p" sx={{ fontWeight: 800, mt: 0.5 }}>{it.value}</Typography>
          <Typography variant="caption" color="text.secondary">{it.label}</Typography>
        </Box>
      ))}
    </Stack>
  );
};

/** Has the visitor scrolled past the hero? (for the small "back to search" button) */
export const useScrolledPast = (px = 600) => {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const on = () => setPast(window.scrollY > px);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [px]);
  return past;
};
