import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import { Box, Typography } from '@mui/material';

/**
 * Small animation helpers for the public home page.
 * Every looping animation pauses when it is off screen and stops when the visitor asks for reduced motion.
 */

const EASE = [0.22, 1, 0.36, 1];

/** Fades and slides its children in the first time they scroll into view. */
export const Reveal = ({ children, delay = 0, y = 28, sx, ...rest }) => (
  <Box
    component={motion.div}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.7, delay, ease: EASE }}
    sx={sx}
    {...rest}
  >
    {children}
  </Box>
);

/** True while the element is on screen. Without IntersectionObserver (old browsers, tests) it is always true. */
export const useOnScreen = (ref, threshold = 0.25) => {
  const [visible, setVisible] = useState(typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, threshold]);
  return visible;
};

/** A counter that goes up by one every `ms` while `active`. Drives the looping demos. */
export const useTicker = (ms, active = true) => {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setT((n) => n + 1), ms);
    return () => clearInterval(id);
  }, [ms, active]);
  return t;
};

/** Ticker for a demo: runs only while the demo is visible and motion is allowed. Returns { ref, t, still }. */
export const useDemoClock = (ms) => {
  const ref = useRef(null);
  const onScreen = useOnScreen(ref);
  const still = Boolean(useReducedMotion());
  const t = useTicker(ms, onScreen && !still);
  return { ref, t, still };
};

/** Animates a number smoothly to its new value (for totals). */
export const useCountUp = (value, duration = 0.6) => {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const controls = animate(from.current, value, { duration, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) });
    from.current = value;
    return () => controls.stop();
  }, [value, duration]);
  return shown;
};

export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

/** Cycles through a list of words with a slide-up. */
export const RotatingWord = ({ words, interval = 2200, sx }) => {
  const still = useReducedMotion();
  const t = useTicker(interval, !still);
  const word = words[t % words.length];
  return (
    <Box component="span" sx={{ display: 'inline-grid', overflow: 'hidden', verticalAlign: 'bottom', ...sx }}>
      <AnimatePresence mode="wait" initial={false}>
        <Box
          key={word}
          component={motion.span}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          sx={{ gridArea: '1 / 1', whiteSpace: 'nowrap' }}
        >
          {word}
        </Box>
      </AnimatePresence>
    </Box>
  );
};

/** An app window frame (title bar with three dots) used around the product demos. */
export const AppWindow = ({ title, color = '#6366f1', children, sx }) => (
  <Box
    sx={{
      borderRadius: 4,
      overflow: 'hidden',
      bgcolor: 'background.paper',
      border: 1,
      borderColor: 'divider',
      boxShadow: '0 24px 60px rgba(15, 23, 42, 0.16)',
      ...sx,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, px: 2, py: 1.25, background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`, color: '#fff' }}>
      {['#fecaca', '#fde68a', '#bbf7d0'].map((c) => (
        <Box key={c} sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: c, opacity: 0.9 }} />
      ))}
      <Typography variant="body2" sx={{ ml: 1, fontWeight: 600, color: '#fff' }} noWrap>
        {title}
      </Typography>
    </Box>
    <Box sx={{ p: { xs: 1.75, sm: 2.25 } }}>{children}</Box>
  </Box>
);
