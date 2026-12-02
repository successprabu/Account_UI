import { AnimatePresence, motion } from 'framer-motion';
import { Box, Chip, Stack, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import BlockIcon from '@mui/icons-material/Block';
import TranslateIcon from '@mui/icons-material/Translate';
import { useTx } from '../../../language/site';
import { AppWindow, rupees, useCountUp, useDemoClock } from './motion';

/**
 * Looping "live" demos of the three ready-made products, drawn in code instead of GIF files:
 * they load instantly, stay sharp on every screen, follow the site language and pause off screen.
 */

/* ------------------------------------------------------------------ DigiMoi */

const MOI = [
  { typed: 'murugan', name: 'முருகன்', village: 'மதுரை', amount: 1001 },
  { typed: 'lakshmi', name: 'லட்சுமி', village: 'சேலம்', amount: 501 },
  { typed: 'selvam', name: 'செல்வம்', village: 'திருச்சி', amount: 2001 },
  { typed: 'kavitha', name: 'கவிதா', village: 'கோவை', amount: 1116 },
];
const MOI_CYCLE = 9; // ticks per entry: 6 typing, 2 Tamil shown, 1 saved
const MOI_HOLD = 14;

export const MoiDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(220);
  const length = MOI.length * MOI_CYCLE;
  const k = still ? length : t % (length + MOI_HOLD);
  const done = k >= length;
  const idx = Math.min(Math.floor(k / MOI_CYCLE), MOI.length - 1);
  const phase = k % MOI_CYCLE;
  const count = done ? MOI.length : idx + (phase === MOI_CYCLE - 1 ? 1 : 0);
  const rows = MOI.slice(0, count).reverse();
  const total = useCountUp(MOI.slice(0, count).reduce((s, e) => s + e.amount, 0));
  const current = MOI[idx];
  const typing = !done && phase < 6;
  const inputText = done ? '' : typing ? current.typed.slice(0, Math.ceil((current.typed.length * (phase + 1)) / 6)) : current.name;

  return (
    <Box ref={ref}>
      <AppWindow title={`DigiMoi · ${tx('Moi entries')}`} color="#6366f1">
        {/* Name box with Tamil typing from an English keyboard */}
        <Stack direction="row" alignItems="center" spacing={1} sx={{ p: 1.25, borderRadius: 2, border: 2, borderColor: typing ? 'primary.main' : 'divider', bgcolor: 'background.default', transition: 'border-color .2s' }}>
          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 44 }}>
            {tx('Name')}
          </Typography>
          <Typography sx={{ flex: 1, fontWeight: 600, fontSize: 16, minHeight: 24, color: typing ? 'text.secondary' : 'primary.main' }}>
            {inputText}
            {!done && <Box component="span" className="ms-caret" />}
          </Typography>
          <Chip size="small" icon={<TranslateIcon sx={{ fontSize: 14 }} />} label="EN → த" color={typing ? 'default' : 'primary'} variant={typing ? 'outlined' : 'filled'} />
        </Stack>

        {/* Entries */}
        <Box sx={{ mt: 1.5, minHeight: 4 * 46 }}>
          <AnimatePresence initial={false}>
            {rows.map((e) => (
              <Box
                key={e.typed}
                component={motion.div}
                layout
                initial={{ opacity: 0, x: -24, backgroundColor: 'rgba(99,102,241,0.18)' }}
                animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(99,102,241,0)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.25, py: 1, borderRadius: 2, borderBottom: 1, borderColor: 'divider' }}
              >
                <Box sx={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(99,102,241,0.12)', color: 'primary.main', fontWeight: 700, fontSize: 14 }}>
                  {e.name.slice(0, 1)}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                    {e.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {e.village}
                  </Typography>
                </Box>
                <Typography sx={{ fontWeight: 700, color: 'success.main' }}>{rupees(e.amount)}</Typography>
              </Box>
            ))}
          </AnimatePresence>
        </Box>

        {/* Total */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.5, px: 1.5, py: 1.25, borderRadius: 2, background: 'var(--ms-gradient)', color: '#fff' }}>
          <Typography sx={{ fontWeight: 600, color: '#fff' }}>{tx('Total')}</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: 20, color: '#fff' }}>{rupees(total)}</Typography>
        </Stack>
        <Box sx={{ height: 34, mt: 1, display: 'flex', justifyContent: 'center' }}>
          <AnimatePresence>
            {done && (
              <Chip
                component={motion.div}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                icon={<CheckCircleRoundedIcon />}
                color="success"
                label={tx('Handover summary ready · PDF & Excel')}
              />
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ Mahal Management */

const BOOKED = [6, 7, 13, 14, 21, 27, 28];
const NEW_DATE = 18;
const FIRST_WEEKDAY = 2; // the month starts on a Tuesday

export const MahalDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(1500);
  const phase = still ? 3 : t % 6; // 0 calendar, 1 request, 2 approved, 3 advance paid, 4 double booking stopped, 5 hold
  const approved = phase >= 2;
  const cells = [...Array(FIRST_WEEKDAY).fill(null), ...Array.from({ length: 30 }, (_, i) => i + 1)];

  return (
    <Box ref={ref}>
      <AppWindow title={`Mahal Management · ${tx('Booking calendar')}`} color="#f59e0b">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.6 }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <Typography key={i} variant="caption" align="center" color="text.secondary" sx={{ fontWeight: 600 }}>
              {d}
            </Typography>
          ))}
          {cells.map((d, i) => {
            const isNew = d === NEW_DATE;
            const booked = BOOKED.includes(d) || (isNew && approved);
            return (
              <Box
                key={i}
                component={motion.div}
                animate={
                  isNew && phase === 1
                    ? { scale: [1, 1.15, 1], boxShadow: ['0 0 0 0 rgba(245,158,11,0.6)', '0 0 0 6px rgba(245,158,11,0)', '0 0 0 0 rgba(245,158,11,0)'] }
                    : isNew && phase === 4
                      ? { x: [0, -4, 4, -4, 4, 0] }
                      : isNew && phase === 2
                        ? { scale: [0.6, 1.2, 1] }
                        : { scale: 1, x: 0 }
                }
                transition={{ duration: 0.6, repeat: isNew && phase === 1 ? Infinity : 0 }}
                sx={{
                  visibility: d ? 'visible' : 'hidden',
                  aspectRatio: '1',
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 1.5,
                  fontSize: 13,
                  fontWeight: booked || isNew ? 700 : 500,
                  color: booked ? '#fff' : 'text.primary',
                  bgcolor: booked ? (isNew ? '#f59e0b' : '#b45309') : isNew && phase === 1 ? 'rgba(245,158,11,0.15)' : 'action.hover',
                  border: isNew && phase === 4 ? '2px solid #ef4444' : '2px solid transparent',
                }}
              >
                {d}
              </Box>
            );
          })}
        </Box>
        <Stack direction="row" spacing={2} sx={{ mt: 1.25 }}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: '#b45309' }} />
            <Typography variant="caption">{tx('Booked')}</Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: 'action.hover', border: 1, borderColor: 'divider' }} />
            <Typography variant="caption">{tx('Available')}</Typography>
          </Stack>
        </Stack>

        {/* Event card that changes with each step */}
        <Box sx={{ mt: 1.5, minHeight: 92 }}>
          <AnimatePresence mode="wait">
            {phase === 1 || phase === 2 ? (
              <Stack
                key="request"
                component={motion.div}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ p: 1.5, borderRadius: 2, border: 1, borderColor: approved ? 'success.main' : 'warning.main', bgcolor: approved ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)' }}
              >
                {approved ? <CheckCircleRoundedIcon color="success" /> : <NotificationsActiveOutlinedIcon color="warning" />}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {approved ? tx('Approved') : tx('New booking request')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {tx('Wedding')} · {NEW_DATE}
                  </Typography>
                </Box>
              </Stack>
            ) : phase === 3 ? (
              <Box key="pay" component={motion.div} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} sx={{ p: 1.5, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {tx('Advance')} {rupees(25000)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {tx('Balance')} {rupees(37500)}
                  </Typography>
                </Stack>
                <Box sx={{ mt: 1, height: 10, borderRadius: 5, bgcolor: 'action.hover', overflow: 'hidden' }}>
                  <Box component={motion.div} initial={{ width: still ? '40%' : 0 }} animate={{ width: '40%' }} transition={{ duration: 1, ease: 'easeOut' }} sx={{ height: '100%', bgcolor: 'success.main', borderRadius: 5 }} />
                </Box>
              </Box>
            ) : phase === 4 ? (
              <Stack
                key="clash"
                component={motion.div}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ p: 1.5, borderRadius: 2, border: 1, borderColor: 'error.main', bgcolor: 'rgba(239,68,68,0.08)' }}
              >
                <BlockIcon color="error" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {tx('Date already booked. Double booking stopped.')}
                </Typography>
              </Stack>
            ) : null}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ School Website with ERP */

const STUDENTS = [
  { name: 'Arjun', present: true },
  { name: 'Divya', present: true },
  { name: 'Farhan', present: false },
  { name: 'Meena', present: true },
  { name: 'Rahul', present: true },
];
const SUBJECTS = [
  ['Maths', 92],
  ['Science', 85],
  ['English', 78],
];

export const SchoolDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(500);
  const k = still ? 13 : t % 18; // 0-4 attendance, 5-8 fee receipt, 9-15 results, 16-17 hold
  const marked = Math.min(k, STUDENTS.length);
  const present = STUDENTS.slice(0, marked).filter((s) => s.present).length;
  const pct = useCountUp(marked ? Math.round((present / STUDENTS.length) * 100) : 0);
  const R = 26;
  const C = 2 * Math.PI * R;

  return (
    <Box ref={ref}>
      <AppWindow title={`School ERP · ${tx('Attendance')} · 5-A`} color="#10b981">
        <Stack direction="row" spacing={2} alignItems="center">
          <Stack spacing={0.5} sx={{ flex: 1 }}>
            {STUDENTS.map((s, i) => {
              const done = i < marked;
              return (
                <Stack key={s.name} direction="row" alignItems="center" spacing={1} sx={{ py: 0.4 }}>
                  <Typography variant="body2" sx={{ flex: 1, fontWeight: 500 }}>
                    {s.name}
                  </Typography>
                  <AnimatePresence>
                    {done && (
                      <Chip
                        component={motion.div}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        size="small"
                        color={s.present ? 'success' : 'error'}
                        icon={s.present ? <CheckCircleRoundedIcon /> : <CancelRoundedIcon />}
                        label={s.present ? tx('Present') : tx('Absent')}
                        sx={{ minWidth: 92 }}
                      />
                    )}
                  </AnimatePresence>
                </Stack>
              );
            })}
          </Stack>
          {/* Attendance ring */}
          <Box sx={{ position: 'relative', width: 72, height: 72, flexShrink: 0 }}>
            <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden>
              <circle cx="36" cy="36" r={R} fill="none" stroke="rgba(16,185,129,0.15)" strokeWidth="8" />
              <circle cx="36" cy="36" r={R} fill="none" stroke="#10b981" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} transform="rotate(-90 36 36)" />
            </svg>
            <Typography sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 15 }}>{pct}%</Typography>
          </Box>
        </Stack>

        <Box sx={{ mt: 1.5, minHeight: 104 }}>
          <AnimatePresence mode="wait">
            {k >= 5 && k < 9 && (
              <Stack key="fee" component={motion.div} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} direction="row" spacing={1.5} alignItems="center" sx={{ p: 1.5, borderRadius: 2, border: '1px dashed', borderColor: 'success.main', bgcolor: 'rgba(16,185,129,0.06)' }}>
                <ReceiptLongOutlinedIcon color="success" />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {tx('Fee paid')} · {rupees(4500)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {tx('Receipt')} #1024 · Divya
                  </Typography>
                </Box>
                <CheckCircleRoundedIcon color="success" />
              </Stack>
            )}
            {k >= 9 && k < 16 && (
              <Box key="results" component={motion.div} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} sx={{ p: 1.5, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
                  {tx('Exam results published')}
                </Typography>
                {SUBJECTS.map(([sub, mark], i) => (
                  <Stack key={sub} direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
                    <Typography variant="caption" sx={{ width: 56 }}>
                      {sub}
                    </Typography>
                    <Box sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: 'action.hover', overflow: 'hidden' }}>
                      <Box component={motion.div} initial={{ width: still ? `${mark}%` : 0 }} animate={{ width: `${mark}%` }} transition={{ duration: 0.8, delay: i * 0.15 }} sx={{ height: '100%', borderRadius: 4, bgcolor: '#10b981' }} />
                    </Box>
                    <Typography variant="caption" sx={{ width: 24, fontWeight: 700 }}>
                      {mark}
                    </Typography>
                  </Stack>
                ))}
              </Box>
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ Construction App */

const CREW = [
  { name: 'Karunathan', work: 'Mason', mark: 'P', wage: 1300 },
  { name: 'Mannan', work: 'Electrician', mark: 'H', wage: 900 },
  { name: 'Murugan', work: 'Helper', mark: 'P', wage: 600 },
  { name: 'Selvi', work: 'Helper', mark: 'P', wage: 600 },
];
const MARKS = { P: ['#16a34a', 'Present'], H: ['#d97706', 'Half day'], A: ['#dc2626', 'Absent'] };
const LABOUR = CREW.reduce((s, w) => s + (w.mark === 'H' ? w.wage / 2 : w.wage), 0);

export const ConstructionDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(500);
  const k = still ? 14 : t % 18; // 0-4 attendance, 5-9 labour cost, 10-15 daily report sent, 16-17 hold
  const marked = Math.min(k, CREW.length);
  const labour = useCountUp(k >= 5 ? LABOUR : 0, 0.9);
  const manDays = k >= 5 ? CREW.reduce((s, w) => s + (w.mark === 'H' ? 0.5 : 1), 0) : 0;

  return (
    <Box ref={ref}>
      <AppWindow title={`Construction App · ${tx('Attendance')} · ABC Project`} color="#ea580c">
        <Stack spacing={0.5}>
          {CREW.map((w, i) => {
            const done = i < marked;
            return (
              <Stack key={w.name} direction="row" alignItems="center" spacing={1} sx={{ py: 0.4 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{w.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{tx(w.work)}</Typography>
                </Box>
                {['P', 'H', 'A'].map((m) => {
                  const on = done && w.mark === m;
                  const [c, label] = MARKS[m];
                  return (
                    <Box key={m} component={motion.div} animate={{ scale: on ? [1, 1.18, 1] : 1 }} transition={{ duration: 0.3 }} title={tx(label)}
                      sx={{ width: 30, height: 30, borderRadius: 1.5, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13, border: `2px solid ${c}`, color: on ? '#fff' : c, bgcolor: on ? c : 'transparent', transition: 'background-color .2s, color .2s' }}>
                      {m}
                    </Box>
                  );
                })}
              </Stack>
            );
          })}
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1.5 }}>
          {[
            ['Workers', marked, '#ea580c'],
            ['Man-days', manDays, '#0ea5e9'],
            ['Labour today', rupees(labour), '#16a34a'],
          ].map(([label, val, c]) => (
            <Box key={label} sx={{ p: 1, borderRadius: 2, bgcolor: `${c}14`, textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" noWrap component="div">{tx(label)}</Typography>
              <Typography sx={{ fontWeight: 800, color: c, fontSize: 15 }}>{val}</Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 1.5, minHeight: 64 }}>
          <AnimatePresence mode="wait">
            {k >= 10 && k < 16 && (
              <Stack key="report" component={motion.div} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} direction="row" spacing={1.5} alignItems="center" sx={{ p: 1.5, borderRadius: 2, border: '1px dashed #ea580c', bgcolor: 'rgba(234,88,12,0.06)' }}>
                <ReceiptLongOutlinedIcon sx={{ color: '#ea580c' }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{tx('Daily report')} · 35%</Typography>
                  <Typography variant="caption" color="text.secondary">{tx('Sent for approval')} · 4 {tx('Photos')}</Typography>
                </Box>
                <CheckCircleRoundedIcon color="success" />
              </Stack>
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

export const DEMOS = { moitech: MoiDemo, mahal: MahalDemo, school: SchoolDemo, construction: ConstructionDemo };
