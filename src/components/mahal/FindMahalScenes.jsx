import { AnimatePresence, motion } from 'framer-motion';
import { Box, Stack, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import SearchIcon from '@mui/icons-material/Search';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { useTx } from '../../language/site';
import { useDemoClock } from '../public/home/motion';

/**
 * Animated pictures for the public "Book a mahal" page, drawn in code (like a GIF, but sharp, light and translatable):
 * HallScene – a festive hall at night with twinkling lights, swaying garlands and booking updates popping up.
 * BookingSteps – how booking works, with the steps lighting up one after another.
 */

const LIGHTS = Array.from({ length: 15 }, (_, i) => i);
const STARS = [
  [30, 30], [80, 18], [140, 40], [200, 14], [260, 34], [330, 20], [370, 46], [55, 70], [300, 64],
];

const UPDATES = [
  { icon: <EventAvailableOutlinedIcon />, text: 'Date is free', color: '#10b981' },
  { icon: <SendOutlinedIcon />, text: 'Booking request sent', color: '#f59e0b' },
  { icon: <PaymentsOutlinedIcon />, text: 'Advance paid', color: '#6366f1' },
  { icon: <CheckCircleRoundedIcon />, text: 'Booking confirmed', color: '#10b981' },
];

export const HallScene = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(2200);
  const u = UPDATES[still ? 3 : t % UPDATES.length];

  return (
    <Box ref={ref} sx={{ position: 'relative', width: '100%', maxWidth: 460, mx: 'auto' }}>
      <Box
        component="svg"
        viewBox="0 0 400 300"
        role="img"
        aria-label={tx('A decorated marriage hall at night')}
        sx={{ width: '100%', height: 'auto', display: 'block', borderRadius: 5, boxShadow: '0 30px 60px rgba(0,0,0,0.35)' }}
      >
        <defs>
          <linearGradient id="fm-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1e1b4b" />
            <stop offset="0.65" stopColor="#7c2d12" />
            <stop offset="1" stopColor="#b45309" />
          </linearGradient>
          <radialGradient id="fm-door" cx="0.5" cy="0.8" r="0.7">
            <stop offset="0" stopColor="#fef3c7" />
            <stop offset="1" stopColor="#f59e0b" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#fm-sky)" />

        {/* twinkling stars */}
        {STARS.map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r={1.8} fill="#fff" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.3 }} />
        ))}
        {/* moon */}
        <circle cx="345" cy="50" r="18" fill="#fef3c7" opacity="0.9" />
        <circle cx="353" cy="44" r="16" fill="#1e1b4b" opacity="0.85" />

        {/* hall */}
        <rect x="70" y="130" width="260" height="140" fill="#7f1d1d" />
        <path d="M55 134 L200 70 L345 134 Z" fill="#991b1b" />
        <path d="M150 100 Q200 50 250 100" fill="none" stroke="#facc15" strokeWidth="3" />
        <circle cx="200" cy="88" r="9" fill="#facc15" />
        {[105, 155, 245, 295].map((x) => (
          <path key={x} d={`M${x - 16} 270 V200 a16 16 0 0 1 32 0 V270 Z`} fill="#fde68a" opacity="0.85" />
        ))}
        {/* glowing main door */}
        <motion.path d="M176 270 V190 a24 24 0 0 1 48 0 V270 Z" fill="url(#fm-door)" animate={{ opacity: [0.85, 1, 0.85] }} transition={{ duration: 2.5, repeat: Infinity }} />
        <rect x="0" y="268" width="400" height="32" fill="#451a03" />

        {/* string lights blinking in a wave */}
        <path d="M60 138 Q200 168 340 138" fill="none" stroke="#fcd34d" strokeWidth="1" opacity="0.6" />
        {LIGHTS.map((i) => {
          const x = 66 + i * 19;
          const y = 138 + 30 * (1 - ((x - 200) / 140) ** 2) * 0.95;
          return (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r={3.4}
              fill={['#facc15', '#f472b6', '#60a5fa', '#34d399'][i % 4]}
              animate={{ opacity: [0.35, 1, 0.35], scale: [0.9, 1.25, 0.9] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.09 }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            />
          );
        })}

        {/* marigold garlands swaying at the door */}
        {[176, 224].map((x, k) => (
          <motion.g key={x} style={{ transformOrigin: `${x}px 180px` }} animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: k * 0.5 }}>
            {Array.from({ length: 6 }, (_, j) => (
              <circle key={j} cx={x} cy={184 + j * 9} r={4.2} fill={j % 2 ? '#f97316' : '#facc15'} />
            ))}
          </motion.g>
        ))}

        {/* balloons and hearts floating up */}
        {[40, 365, 20, 385].map((x, i) => (
          <motion.g key={i} animate={{ y: [0, -170], opacity: [0, 1, 0] }} transition={{ duration: 6 + i, repeat: Infinity, delay: i * 1.4, ease: 'easeOut' }}>
            {i % 2 ? (
              <path d={`M${x} 290 c-6 -8 -16 -4 -12 4 l12 12 l12 -12 c4 -8 -6 -12 -12 -4 z`} fill="#f472b6" />
            ) : (
              <>
                <ellipse cx={x} cy={280} rx={9} ry={11} fill={i ? '#60a5fa' : '#f87171'} />
                <path d={`M${x} 291 q3 8 -2 16`} stroke="#fde68a" fill="none" />
              </>
            )}
          </motion.g>
        ))}
      </Box>

      {/* booking update popping up over the picture */}
      <Box sx={{ position: 'absolute', left: { xs: 12, sm: -18 }, bottom: 22 }}>
        <AnimatePresence mode="wait">
          <Stack
            key={u.text}
            component={motion.div}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ px: 1.75, py: 1.1, borderRadius: 3, bgcolor: 'background.paper', color: 'text.primary', boxShadow: '0 12px 30px rgba(0,0,0,0.25)' }}
          >
            <Box sx={{ display: 'flex', color: u.color }}>{u.icon}</Box>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {tx(u.text)}
            </Typography>
          </Stack>
        </AnimatePresence>
      </Box>

      {/* little calendar card bobbing in the corner */}
      <Box
        component={motion.div}
        animate={still ? undefined : { y: [0, -10, 0], rotate: [3, -2, 3] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        sx={{ position: 'absolute', top: 16, right: { xs: 12, sm: -14 }, width: 96, borderRadius: 2.5, overflow: 'hidden', bgcolor: 'background.paper', boxShadow: '0 12px 30px rgba(0,0,0,0.25)', textAlign: 'center' }}
      >
        <Box sx={{ bgcolor: '#e11d48', color: '#fff', fontSize: 10.5, fontWeight: 700, py: 0.4, px: 0.5, lineHeight: 1.3 }}>{tx('Available')}</Box>
        <Typography sx={{ fontSize: 26, fontWeight: 800, lineHeight: 1.3, color: 'text.primary' }}>18</Typography>
      </Box>
    </Box>
  );
};

const STEPS = [
  { icon: <SearchIcon />, title: 'Search halls', text: 'By area, event and number of guests', color: '#6366f1' },
  { icon: <EventAvailableOutlinedIcon />, title: 'Pick a free date', text: 'See which dates are open before you call', color: '#10b981' },
  { icon: <SendOutlinedIcon />, title: 'Send a request', text: 'Just your name, phone and event details', color: '#f59e0b' },
  { icon: <VerifiedOutlinedIcon />, title: 'Owner confirms', text: 'Track it any time with your booking number', color: '#e11d48' },
];

export const BookingSteps = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(1400);
  const active = still ? STEPS.length - 1 : t % (STEPS.length + 1);

  return (
    <Box ref={ref} sx={{ position: 'relative' }}>
      {/* progress line behind the icons */}
      <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', top: 31, left: '12.5%', right: '12.5%', height: 4, borderRadius: 2, bgcolor: 'divider', overflow: 'hidden' }}>
        <Box component={motion.div} initial={false} animate={{ width: `${(Math.min(active, STEPS.length - 1) / (STEPS.length - 1)) * 100}%` }} transition={{ duration: 0.8, ease: 'easeInOut' }} sx={{ height: '100%', background: 'linear-gradient(90deg,#6366f1,#10b981,#f59e0b,#e11d48)' }} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: { xs: 3, md: 2 } }}>
        {STEPS.map((s, i) => {
          const on = i <= active;
          return (
            <Stack key={s.title} alignItems="center" textAlign="center" spacing={1.25} sx={{ position: 'relative' }}>
              <Box
                component={motion.div}
                animate={i === active && !still ? { scale: [1, 1.18, 1], rotate: [0, -8, 8, 0] } : { scale: 1 }}
                transition={{ duration: 0.7 }}
                sx={{
                  width: 66,
                  height: 66,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  color: on ? '#fff' : s.color,
                  bgcolor: on ? s.color : 'background.paper',
                  border: 3,
                  borderColor: s.color,
                  boxShadow: on ? `0 10px 24px ${s.color}55` : 'none',
                  transition: 'background-color .4s, color .4s, box-shadow .4s',
                  '& svg': { fontSize: 30 },
                }}
              >
                {s.icon}
              </Box>
              <Typography variant="h6" component="h3" sx={{ fontWeight: 700 }}>
                {i + 1}. {tx(s.title)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 220 }}>
                {tx(s.text)}
              </Typography>
            </Stack>
          );
        })}
      </Box>
    </Box>
  );
};
