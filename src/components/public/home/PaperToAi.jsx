import { AnimatePresence, motion } from 'framer-motion';
import { Box, ButtonBase, Chip, Stack, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import { useState } from 'react';
import { useTx } from '../../../language/site';
import { rupees, useDemoClock } from './motion';

/**
 * Hero animation that tells the MySuccess story in three scenes:
 * a messy paper notebook → the same records in clean software → AI suggestions from that data.
 * The sample records are generic business entries in English so the story fits any business.
 */

const STAGES = [
  { key: 'paper', label: 'Paper', icon: <MenuBookOutlinedIcon fontSize="small" />, color: '#b45309', caption: 'Notebooks, loose papers and totals that never match' },
  { key: 'digital', label: 'Digital', icon: <PhoneIphoneOutlinedIcon fontSize="small" />, color: '#6366f1', caption: 'Every entry saved and every total right, on any device' },
  { key: 'ai', label: 'AI insights', icon: <InsightsOutlinedIcon fontSize="small" />, color: '#8b5cf6', caption: 'Smart suggestions from your own data' },
];

const ROWS = [
  ['Ravi Kumar · Advance', 5000],
  ['Invoice #214', 1250],
  ['Priya Stores', 3400],
  ['Office rent', 2600],
];
const TOTAL = ROWS.reduce((s, r) => s + r[1], 0);
const BARS = [38, 52, 44, 60, 48, 72, 96];

const scene = {
  initial: { opacity: 0, scale: 0.92, rotateX: 12 },
  animate: { opacity: 1, scale: 1, rotateX: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, scale: 0.95, y: -20, transition: { duration: 0.35 } },
};

const Paper = () => (
  <Box sx={{ position: 'relative', height: '100%' }}>
    {/* loose sheets drifting behind */}
    {[-9, 7].map((r, i) => (
      <Box
        key={r}
        component={motion.div}
        animate={{ rotate: [r, r + 3, r], y: [0, -6, 0] }}
        transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
        sx={{ position: 'absolute', inset: '8% 6%', bgcolor: i ? '#fef9c3' : '#fde68a', borderRadius: 1, boxShadow: 2, opacity: 0.85 }}
      />
    ))}
    <Box
      sx={{
        position: 'absolute',
        inset: '4% 10%',
        bgcolor: '#fffbeb',
        borderRadius: 1.5,
        boxShadow: 4,
        p: 2,
        pl: 4,
        backgroundImage: 'repeating-linear-gradient(transparent 0 27px, #bfdbfe 27px 28px), linear-gradient(90deg, transparent 22px, #fca5a5 22px 24px, transparent 24px)',
        fontFamily: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive',
        color: '#1e3a8a',
      }}
    >
      {ROWS.map(([n, a], i) => (
        <Stack key={n} direction="row" justifyContent="space-between" sx={{ height: 28, alignItems: 'flex-end', transform: `rotate(${i % 2 ? 0.8 : -0.6}deg)` }}>
          <span style={{ fontSize: 14 }}>{n}</span>
          <span style={{ fontSize: 14, textDecoration: i === 2 ? 'line-through' : 'none' }}>{a}</span>
        </Stack>
      ))}
      <Stack direction="row" justifyContent="space-between" sx={{ mt: 1, height: 28, alignItems: 'flex-end', color: '#dc2626', fontWeight: 700 }}>
        <span>Total</span>
        <span>
          <span style={{ textDecoration: 'line-through' }}>12,150</span> 12,2?? ❓
        </span>
      </Stack>
      {/* tea stain */}
      <Box sx={{ position: 'absolute', right: 18, bottom: 14, width: 54, height: 54, borderRadius: '50%', border: '5px solid rgba(146,64,14,0.25)' }} />
    </Box>
  </Box>
);

const Digital = ({ tx }) => (
  <Box sx={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <Box sx={{ width: '72%', bgcolor: 'background.paper', borderRadius: 4, boxShadow: '0 18px 40px rgba(99,102,241,0.25)', overflow: 'hidden', border: 1, borderColor: 'divider' }}>
      <Box sx={{ background: 'var(--ms-gradient)', color: '#fff', px: 2, py: 1.25, fontWeight: 700, fontSize: 14 }}>MySuccess</Box>
      <Box sx={{ p: 1.5 }}>
        {ROWS.map(([n, a], i) => (
          <Stack key={n} component={motion.div} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.12 }} direction="row" justifyContent="space-between" sx={{ py: 0.75, borderBottom: 1, borderColor: 'divider', fontSize: 13 }}>
            <span>{n}</span>
            <b>{rupees(a)}</b>
          </Stack>
        ))}
        <Stack component={motion.div} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.75 }} direction="row" justifyContent="space-between" sx={{ mt: 1, p: 1, borderRadius: 2, bgcolor: 'rgba(16,185,129,0.1)', color: 'success.dark', fontWeight: 800 }}>
          <span>{tx('Total')}</span>
          <span>{rupees(TOTAL)} ✓</span>
        </Stack>
        <Stack direction="row" spacing={0.75} sx={{ mt: 1 }}>
          <Chip size="small" label="PDF" color="error" variant="outlined" />
          <Chip size="small" label="Excel" color="success" variant="outlined" />
        </Stack>
      </Box>
    </Box>
  </Box>
);

const Ai = ({ tx }) => (
  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', px: '8%' }}>
    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, height: 130, p: 1.5, borderRadius: 3, bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
      {BARS.map((h, i) => (
        <Box
          key={i}
          component={motion.div}
          initial={{ height: 0 }}
          animate={{ height: `${h}%` }}
          transition={{ delay: i * 0.08, duration: 0.6, ease: 'easeOut' }}
          sx={{ flex: 1, borderRadius: '6px 6px 2px 2px', background: i === BARS.length - 1 ? 'linear-gradient(180deg,#8b5cf6,#6366f1)' : 'rgba(99,102,241,0.25)' }}
        />
      ))}
    </Box>
    <Stack
      component={motion.div}
      initial={{ opacity: 0, y: 16, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 220, damping: 18 }}
      direction="row"
      spacing={1.25}
      sx={{ mt: 1.5, p: 1.5, borderRadius: 3, color: '#fff', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 12px 30px rgba(139,92,246,0.35)' }}
    >
      <Box component={motion.div} animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} sx={{ display: 'flex' }}>
        <AutoAwesomeIcon />
      </Box>
      <Box>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 700, letterSpacing: 0.5 }}>
          {tx('AI tip')}
        </Typography>
        <Typography variant="body2" sx={{ color: '#fff', fontWeight: 500 }}>
          {tx('Sales are highest on weekends. Plan more stock and staff for Saturdays.')}
        </Typography>
      </Box>
    </Stack>
  </Box>
);

const PaperToAi = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(3600);
  const [offset, setOffset] = useState(0); // a click jumps to that scene and the story carries on from there
  const n = STAGES.length;
  const current = ((still ? n - 1 : t) + offset) % n;
  const stage = STAGES[current];
  const Scene = [Paper, Digital, Ai][current];

  return (
    <Box ref={ref} sx={{ position: 'relative' }}>
      {/* stage switcher with progress */}
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {STAGES.map((s, i) => (
          <ButtonBase
            key={s.key}
            onClick={() => setOffset((i - ((still ? n - 1 : t) % n) + n) % n)}
            aria-pressed={i === current}
            sx={{ flex: 1, flexDirection: 'column', alignItems: 'stretch', textAlign: 'left', p: 1, borderRadius: 2, bgcolor: i === current ? 'background.paper' : 'transparent', boxShadow: i === current ? 2 : 0, transition: 'all .3s' }}
          >
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: i === current ? s.color : 'text.secondary' }}>
              {s.icon}
              <Typography variant="body2" sx={{ fontWeight: 700, color: 'inherit' }} noWrap>
                {i + 1}. {tx(s.label)}
              </Typography>
            </Stack>
            <Box sx={{ mt: 0.75, height: 4, borderRadius: 2, bgcolor: 'action.hover', overflow: 'hidden' }}>
              {i === current && (
                <Box
                  key={`${t}-${offset}`}
                  component={motion.div}
                  initial={{ width: still ? '100%' : 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 3.6, ease: 'linear' }}
                  sx={{ height: '100%', bgcolor: s.color }}
                />
              )}
              {i < current && <Box sx={{ height: '100%', bgcolor: s.color, opacity: 0.5 }} />}
            </Box>
          </ButtonBase>
        ))}
      </Stack>

      <Box sx={{ position: 'relative', height: { xs: 290, sm: 320 }, borderRadius: 5, overflow: 'hidden', perspective: 900, background: 'linear-gradient(160deg, rgba(99,102,241,0.08), rgba(139,92,246,0.12))', border: 1, borderColor: 'divider' }}>
        <AnimatePresence mode="wait">
          <Box key={stage.key} component={motion.div} variants={scene} initial="initial" animate="animate" exit="exit" sx={{ position: 'absolute', inset: 0, p: 2 }}>
            <Scene tx={tx} />
          </Box>
        </AnimatePresence>
      </Box>

      <AnimatePresence mode="wait">
        <Typography
          key={stage.key}
          component={motion.p}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          align="center"
          color="text.secondary"
          sx={{ mt: 1.5, fontWeight: 500 }}
        >
          {tx(stage.caption)}
        </Typography>
      </AnimatePresence>
    </Box>
  );
};

export default PaperToAi;
