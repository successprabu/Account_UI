import { AnimatePresence, motion } from 'framer-motion';
import { Box, Chip, Stack, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import { useTx } from '../../../language/site';
import { AppWindow, rupees, useCountUp, useDemoClock } from './motion';

/**
 * Looping demos for the Services page. They show a different side of each product from the home page demos:
 * Mahal: a customer booking online · School: the parent portal · DigiMoi: reports and PDF
 * Custom Software: how a project is delivered · Healthcare: the clinic queue (preview) · Construction: wages worked out and paid.
 */

const pop = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.4 } };

/* ------------------------------------------------------------------ Mahal: customer books online */

const DAYS = [
  { d: 15, w: 'Thu', booked: true },
  { d: 16, w: 'Fri' },
  { d: 17, w: 'Sat', booked: true },
  { d: 18, w: 'Sun' },
  { d: 19, w: 'Mon' },
  { d: 20, w: 'Tue', booked: true },
];
const PICK = 18;

const HallPicture = () => (
  <svg viewBox="0 0 200 90" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fde68a" />
        <stop offset="1" stopColor="#fbbf24" />
      </linearGradient>
    </defs>
    <rect width="200" height="90" fill="url(#sky)" />
    <rect x="40" y="30" width="120" height="60" fill="#b45309" />
    <path d="M30 32 L100 6 L170 32 Z" fill="#7c2d12" />
    {[55, 85, 115, 145].map((x) => (
      <path key={x} d={`M${x - 10} 90 V58 a10 10 0 0 1 20 0 V90 Z`} fill="#fef3c7" />
    ))}
    {Array.from({ length: 9 }, (_, i) => (
      <circle key={i} cx={46 + i * 13.5} cy={36} r={3} fill={i % 2 ? '#f97316' : '#facc15'} />
    ))}
  </svg>
);

export const MahalBookingDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(1300);
  const k = still ? 6 : t % 8; // 0 hall, 1-2 pick date, 3 details, 4 send, 5 sent, 6 owner told, 7 hold
  const picked = k >= 2;
  const name = k >= 3 ? 'Priya' : '';
  const phone = k >= 3 ? '98765 •••21' : '';

  return (
    <Box ref={ref}>
      <AppWindow title={`${tx('Book a hall online')} · mysuccess`} color="#f59e0b">
        <Stack direction="row" spacing={1.5}>
          <Box sx={{ width: 120, height: 78, borderRadius: 2, overflow: 'hidden', flexShrink: 0 }}>
            <HallPicture />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700 }} noWrap>
              Sri Lakshmi Mahal
            </Typography>
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary' }}>
              <PeopleAltOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption">500 {tx('guests')} · AC</Typography>
            </Stack>
            <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 700, color: '#b45309' }}>
              {rupees(40000)} <Box component="span" sx={{ fontWeight: 400, color: 'text.secondary' }}>{tx('per day')}</Box>
            </Typography>
          </Box>
        </Stack>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5, mb: 0.75, fontWeight: 600 }}>
          {tx('Pick a date')}
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 0.75 }}>
          {DAYS.map((x) => {
            const sel = picked && x.d === PICK;
            const hover = k === 1 && x.d === PICK;
            return (
              <Box
                key={x.d}
                component={motion.div}
                animate={sel ? { scale: [0.85, 1.12, 1] } : hover ? { y: [0, -4, 0] } : { scale: 1, y: 0 }}
                transition={{ duration: 0.5, repeat: hover ? Infinity : 0 }}
                sx={{
                  py: 0.75,
                  borderRadius: 2,
                  textAlign: 'center',
                  border: 2,
                  borderColor: sel ? '#f59e0b' : hover ? 'rgba(245,158,11,0.6)' : 'divider',
                  bgcolor: sel ? '#f59e0b' : x.booked ? 'action.hover' : 'background.paper',
                  color: sel ? '#fff' : x.booked ? 'text.disabled' : 'text.primary',
                  textDecoration: x.booked ? 'line-through' : 'none',
                }}
              >
                <Typography variant="caption" sx={{ display: 'block', color: 'inherit', lineHeight: 1.2 }}>
                  {x.w}
                </Typography>
                <Typography sx={{ fontWeight: 700, color: 'inherit', lineHeight: 1.2 }}>{x.d}</Typography>
              </Box>
            );
          })}
        </Box>

        <Box sx={{ mt: 1.5, minHeight: 118, position: 'relative' }}>
          <AnimatePresence mode="wait">
            {k < 5 ? (
              <Stack key="form" component={motion.div} {...pop} spacing={1}>
                {[name, phone].map((v, i) => (
                  <Box key={i} sx={{ px: 1.25, py: 0.9, borderRadius: 2, border: 1, borderColor: v ? 'warning.main' : 'divider', minHeight: 38, fontSize: 14, fontWeight: 600, transition: 'border-color .3s' }}>
                    {v || <Box component="span" sx={{ color: 'text.disabled', fontWeight: 400 }}>{i ? '📱' : '👤'}</Box>}
                  </Box>
                ))}
                <Box
                  component={motion.div}
                  animate={k === 4 ? { scale: [1, 0.94, 1] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                  sx={{ textAlign: 'center', py: 1, borderRadius: 2, fontWeight: 700, color: '#fff', bgcolor: k >= 3 ? '#f59e0b' : 'action.disabledBackground' }}
                >
                  {tx('Send booking request')}
                </Box>
              </Stack>
            ) : (
              <Stack key="sent" component={motion.div} {...pop} spacing={1.25} alignItems="center" sx={{ pt: 0.5 }}>
                <Box component={motion.div} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
                  <CheckCircleRoundedIcon color="success" sx={{ fontSize: 44 }} />
                </Box>
                <Typography variant="body2" align="center" sx={{ fontWeight: 600 }}>
                  {tx('Request sent. The hall owner will confirm soon.')}
                </Typography>
                <AnimatePresence>
                  {k >= 6 && (
                    <Chip component={motion.div} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} icon={<NotificationsActiveOutlinedIcon />} color="warning" label={`${tx('Hall owner notified')} · Priya · ${PICK}`} />
                  )}
                </AnimatePresence>
              </Stack>
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ School: parent portal */

const NOTICES = ['Annual Day celebrations on Friday', 'Parent-teacher meeting on Saturday at 10 AM'];
const ABSENT_DAYS = [6, 17];
const GRADES = [
  ['Maths', 'A+'],
  ['Science', 'A'],
  ['English', 'A'],
  ['Tamil', 'B+'],
];
const HOMEWORK = ['Maths: page 42, sums 1 to 10', 'Science: draw the water cycle', 'English: read chapter 5'];

export const SchoolParentDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(800);
  const k = still ? 9 : t % 18; // 0-5 attendance, 6-11 report card, 12-17 homework
  const tab = k < 6 ? 0 : k < 12 ? 1 : 2;
  const local = k - tab * 6;
  const tabs = ['Attendance', 'Report card', 'Homework'];

  return (
    <Box ref={ref}>
      <AppWindow title={tx('Parent portal')} color="#10b981">
        {/* notice from the school website */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ px: 1.25, py: 0.75, borderRadius: 2, bgcolor: 'rgba(16,185,129,0.1)', overflow: 'hidden' }}>
          <CampaignOutlinedIcon sx={{ color: '#059669', fontSize: 20 }} />
          <AnimatePresence mode="wait">
            <Typography key={tab % 2} component={motion.p} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} variant="caption" sx={{ fontWeight: 600, color: '#065f46' }} noWrap>
              {tx(NOTICES[tab % 2])}
            </Typography>
          </AnimatePresence>
        </Stack>

        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mt: 1.5 }}>
          <Box sx={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#10b981', color: '#fff', fontWeight: 700 }}>D</Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Divya
            </Typography>
            <Typography variant="caption" color="text.secondary">
              5-A · Roll no. 12
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={0.75} sx={{ mt: 1.5 }}>
          {tabs.map((x, i) => (
            <Box key={x} sx={{ flex: 1, textAlign: 'center', py: 0.6, borderRadius: 2, fontSize: 12, fontWeight: 700, color: i === tab ? '#fff' : 'text.secondary', bgcolor: i === tab ? '#10b981' : 'action.hover', transition: 'all .3s' }}>
              {tx(x)}
            </Box>
          ))}
        </Stack>

        <Box sx={{ mt: 1.5, minHeight: 150 }}>
          <AnimatePresence mode="wait">
            {tab === 0 && (
              <Box key="att" component={motion.div} {...pop}>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 0.6 }}>
                  {Array.from({ length: 30 }, (_, i) => {
                    const shown = still || i < (local + 1) * 6;
                    const absent = ABSENT_DAYS.includes(i + 1);
                    return (
                      <Box
                        key={i}
                        component={motion.div}
                        initial={false}
                        animate={{ scale: shown ? 1 : 0.3, opacity: shown ? 1 : 0.2 }}
                        sx={{ aspectRatio: '1', borderRadius: '50%', bgcolor: absent ? '#ef4444' : '#10b981', display: 'grid', placeItems: 'center', color: '#fff', fontSize: 10, fontWeight: 700 }}
                      >
                        {i + 1}
                      </Box>
                    );
                  })}
                </Box>
                <Typography variant="body2" sx={{ mt: 1.25, fontWeight: 700 }}>
                  {tx('This month')}: 93%
                </Typography>
              </Box>
            )}
            {tab === 1 && (
              <Box key="rc" component={motion.div} {...pop}>
                {GRADES.map(([s, g], i) => (
                  <Stack key={s} component={motion.div} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }} direction="row" justifyContent="space-between" sx={{ py: 0.6, borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="body2">{s}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#059669' }}>
                      {g}
                    </Typography>
                  </Stack>
                ))}
                {(still || local >= 3) && (
                  <Chip component={motion.div} initial={{ scale: 0 }} animate={{ scale: 1 }} sx={{ mt: 1.25, fontWeight: 700 }} color="success" label={`🏆 ${tx('Rank 3 in class')}`} />
                )}
              </Box>
            )}
            {tab === 2 && (
              <Stack key="hw" component={motion.div} {...pop} spacing={1}>
                {HOMEWORK.map((h, i) => {
                  const done = local > i * 2 + 1;
                  return (
                    <Stack key={h} direction="row" spacing={1} alignItems="center" sx={{ p: 1, borderRadius: 2, border: 1, borderColor: done ? 'success.main' : 'divider', transition: 'border-color .3s' }}>
                      <CheckCircleRoundedIcon sx={{ fontSize: 20, color: done ? 'success.main' : 'action.disabled', transition: 'color .3s' }} />
                      <Typography variant="body2" sx={{ textDecoration: done ? 'line-through' : 'none', color: done ? 'text.secondary' : 'text.primary' }}>
                        {tx(h)}
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ DigiMoi: reports and PDF */

const VILLAGES = [
  ['மதுரை', 18450],
  ['திருச்சி', 12600],
  ['சேலம்', 9200],
  ['கோவை', 6800],
];
const INCOME = VILLAGES.reduce((s, v) => s + v[1], 0);
const SPENT = 12300;

export const MoiReportDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(700);
  const k = still ? 12 : t % 17; // 0-3 bars, 4-8 totals, 9 download, 10-15 file ready, 16 hold
  const income = useCountUp(k >= 4 ? INCOME : 0, 0.9);
  const spent = useCountUp(k >= 5 ? SPENT : 0, 0.9);
  const max = VILLAGES[0][1];

  return (
    <Box ref={ref}>
      <AppWindow title={`DigiMoi · ${tx('Village-wise report')}`} color="#6366f1">
        <Stack spacing={1}>
          {VILLAGES.map(([v, amt], i) => (
            <Stack key={v} direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" sx={{ width: 64, fontWeight: 600 }} noWrap>
                {v}
              </Typography>
              <Box sx={{ flex: 1, height: 18, borderRadius: 1.5, bgcolor: 'action.hover', overflow: 'hidden' }}>
                <Box component={motion.div} initial={false} animate={{ width: still || k >= i ? `${(amt / max) * 100}%` : '0%' }} transition={{ duration: 0.6, ease: 'easeOut' }} sx={{ height: '100%', borderRadius: 1.5, background: 'linear-gradient(90deg,#6366f1,#8b5cf6)' }} />
              </Box>
              <Typography variant="caption" sx={{ width: 58, textAlign: 'right', fontWeight: 700 }}>
                {rupees(amt)}
              </Typography>
            </Stack>
          ))}
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1.75 }}>
          {[
            ['Income', income, '#10b981'],
            ['Expenses', spent, '#ef4444'],
            ['Balance', income - spent, '#6366f1'],
          ].map(([label, val, c]) => (
            <Box key={label} sx={{ p: 1, borderRadius: 2, bgcolor: `${c}14`, textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                {tx(label)}
              </Typography>
              <Typography sx={{ fontWeight: 800, color: c, fontSize: 15 }}>{rupees(val)}</Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 1.5, minHeight: 56 }}>
          <AnimatePresence mode="wait">
            {k < 10 ? (
              <Box
                key="btn"
                component={motion.div}
                {...pop}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, py: 1.1, borderRadius: 2, fontWeight: 700, color: '#fff', bgcolor: k >= 9 ? '#4f46e5' : '#6366f1', transform: k === 9 ? 'scale(0.95)' : 'none', transition: 'all .2s' }}
              >
                <FileDownloadOutlinedIcon fontSize="small" />
                {tx('Download PDF')}
              </Box>
            ) : (
              <Stack key="file" component={motion.div} {...pop} direction="row" spacing={1.25} alignItems="center" sx={{ p: 1, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                <Box component={motion.div} initial={{ y: -20, rotate: -15 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
                  <PictureAsPdfOutlinedIcon sx={{ color: '#ef4444', fontSize: 34 }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
                    Moi_Report.pdf
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {tx('Report ready to share')}
                  </Typography>
                </Box>
                <WhatsAppIcon sx={{ color: '#25d366' }} />
              </Stack>
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ Custom Software: from idea to go-live */

const STAGES = ['Understand your work', 'Design and build', 'Train your team', 'Go live'];
const BLOCKS = [
  { area: '1 / 1 / 2 / 3', c: '#0ea5e9' }, // header
  { area: '2 / 1 / 4 / 2', c: '#bae6fd' }, // sidebar
  { area: '2 / 2 / 3 / 3', c: '#7dd3fc' }, // cards
  { area: '3 / 2 / 4 / 3', c: '#38bdf8' }, // chart
];

export const CustomBuildDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(1100);
  const k = still ? 7 : t % 9; // 0 notes, 1-4 screen builds, 5 training, 6-7 live, 8 hold
  const stage = k < 1 ? 0 : k < 5 ? 1 : k < 6 ? 2 : 3;

  return (
    <Box ref={ref}>
      <AppWindow title={tx('Your software, step by step')} color="#0ea5e9">
        {/* timeline */}
        <Stack direction="row" spacing={0.5} alignItems="flex-start">
          {STAGES.map((s, i) => (
            <Box key={s} sx={{ flex: 1, textAlign: 'center' }}>
              <Box sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', overflow: 'hidden' }}>
                <Box component={motion.div} initial={false} animate={{ width: i <= stage ? '100%' : '0%' }} transition={{ duration: 0.6 }} sx={{ height: '100%', bgcolor: '#0ea5e9' }} />
              </Box>
              <Typography variant="caption" sx={{ display: 'block', mt: 0.5, lineHeight: 1.25, fontWeight: i === stage ? 700 : 400, color: i === stage ? '#0284c7' : 'text.secondary' }}>
                {tx(s)}
              </Typography>
            </Box>
          ))}
        </Stack>

        <Box sx={{ mt: 1.5, height: 160, borderRadius: 2, border: '1px dashed', borderColor: 'divider', p: 1, position: 'relative', overflow: 'hidden' }}>
          <AnimatePresence mode="wait">
            {stage === 0 ? (
              <Box key="notes" component={motion.div} {...pop} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', alignContent: 'center', height: '100%' }}>
                {['Billing', 'Stock', 'Customers', 'Reports'].map((n, i) => (
                  <Box key={n} component={motion.div} initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: [-4, 3, -2, 4][i] }} transition={{ delay: i * 0.12, type: 'spring' }} sx={{ px: 1.5, py: 1, bgcolor: ['#fef08a', '#fbcfe8', '#bbf7d0', '#bfdbfe'][i], borderRadius: 1, boxShadow: 2, fontWeight: 700, fontSize: 13, color: '#334155' }}>
                    {tx(n)}
                  </Box>
                ))}
              </Box>
            ) : (
              <Box key="screen" component={motion.div} {...pop} sx={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gridTemplateRows: '22px 1fr 1fr', gap: 0.75, height: '100%' }}>
                {BLOCKS.map((b, i) => (
                  <Box key={i} component={motion.div} initial={false} animate={{ opacity: still || k > i ? 1 : 0, y: still || k > i ? 0 : -30 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} sx={{ gridArea: b.area, borderRadius: 1.5, bgcolor: b.c }} />
                ))}
              </Box>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {stage === 2 && (
              <Chip component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} label={`👩‍🏫 ${tx('Train your team')}`} sx={{ position: 'absolute', bottom: 10, left: 0, right: 0, mx: 'auto', width: 'fit-content', bgcolor: 'background.paper', boxShadow: 3, fontWeight: 700 }} />
            )}
            {stage === 3 && (
              <Chip component={motion.div} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} color="success" icon={<CheckCircleRoundedIcon />} label={tx('Ready within a month')} sx={{ position: 'absolute', bottom: 10, left: 0, right: 0, mx: 'auto', width: 'fit-content', boxShadow: 3, fontWeight: 700 }} />
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ Healthcare (coming soon): clinic queue */

export const ClinicQueueDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(1800);
  const now = 12 + (still ? 0 : t % 5);
  const next = [now + 1, now + 2, now + 3];

  return (
    <Box ref={ref}>
      <AppWindow title={`${tx('Clinic queue')} · ${tx('Preview')}`} color="#ef4444">
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ flex: 1, textAlign: 'center', py: 1.5, borderRadius: 3, bgcolor: 'rgba(239,68,68,0.08)' }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              {tx('Now serving')}
            </Typography>
            <AnimatePresence mode="wait">
              <Typography key={now} component={motion.div} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} sx={{ fontSize: 44, fontWeight: 800, color: '#ef4444', lineHeight: 1.1 }}>
                {now}
              </Typography>
            </AnimatePresence>
          </Box>
          <Stack spacing={0.75} sx={{ flex: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              {tx('Next')}
            </Typography>
            {next.map((n) => (
              <Box key={n} component={motion.div} layout sx={{ px: 1.25, py: 0.5, borderRadius: 2, border: 1, borderColor: 'divider', fontWeight: 700, fontSize: 14 }}>
                {tx('Token')} {n}
              </Box>
            ))}
          </Stack>
        </Stack>
        <Box sx={{ mt: 1.75, minHeight: 64 }}>
          <AnimatePresence mode="wait">
            <Stack key={now} component={motion.div} {...pop} direction="row" spacing={1} alignItems="flex-start" sx={{ p: 1.25, borderRadius: 2, bgcolor: 'rgba(37,211,102,0.1)' }}>
              <WhatsAppIcon sx={{ color: '#25d366' }} />
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  {tx('Reminder sent to patient')} · {tx('Token')} {now + 3}
                </Typography>
                <Typography variant="body2">{tx('Your turn is in about 10 minutes.')}</Typography>
              </Box>
            </Stack>
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

/* ------------------------------------------------------------------ Construction: wages worked out and paid */

const PAYROLL = [
  { name: 'Karunathan', work: 'Mason', days: 6, amount: 7800 },
  { name: 'Murugan', work: 'Helper', days: 6, amount: 3600 },
  { name: 'Mannan', work: 'Electrician', days: 4.5, amount: 4050 },
];
const PAYROLL_TOTAL = PAYROLL.reduce((s, w) => s + w.amount, 0);

export const ConstructionWagesDemo = () => {
  const tx = useTx();
  const { ref, t, still } = useDemoClock(650);
  const k = still ? 12 : t % 16; // 0-1 list, 2-7 pay one by one, 8 export, 9-14 file ready, 15 hold
  const paid = still ? PAYROLL.length : Math.max(0, Math.min(PAYROLL.length, Math.floor((k - 2) / 2) + 1));
  const due = useCountUp(PAYROLL_TOTAL - PAYROLL.slice(0, paid).reduce((s, w) => s + w.amount, 0), 0.7);

  return (
    <Box ref={ref}>
      <AppWindow title={`Construction App · ${tx('Wages')} · ${tx('This week')}`} color="#ea580c">
        <Stack spacing={0.75}>
          {PAYROLL.map((w, i) => {
            const done = i < paid;
            return (
              <Stack key={w.name} direction="row" alignItems="center" spacing={1} sx={{ p: 1, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>{w.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{w.days} {tx('days')} · {tx(w.work)}</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>{rupees(w.amount)}</Typography>
                <AnimatePresence mode="wait">
                  {done ? (
                    <Chip key="paid" component={motion.div} initial={{ scale: 0 }} animate={{ scale: 1 }} size="small" color="success" icon={<CheckCircleRoundedIcon />} label={tx('All paid')} sx={{ minWidth: 92 }} />
                  ) : (
                    <Chip key="pay" component={motion.div} {...pop} size="small" label={tx('Pay')} sx={{ minWidth: 92, bgcolor: 'rgba(234,88,12,0.12)', color: '#c2410c', fontWeight: 700 }} />
                  )}
                </AnimatePresence>
              </Stack>
            );
          })}
        </Stack>

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5, p: 1.25, borderRadius: 2, bgcolor: due ? 'rgba(220,38,38,0.08)' : 'rgba(22,163,74,0.1)' }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{tx('Still to pay')}</Typography>
          <Typography sx={{ fontWeight: 800, color: due ? '#dc2626' : '#16a34a' }}>{rupees(due)}</Typography>
        </Stack>

        <Box sx={{ mt: 1.5, minHeight: 56 }}>
          <AnimatePresence mode="wait">
            {k >= 9 && k < 15 && (
              <Stack key="file" component={motion.div} {...pop} direction="row" spacing={1.25} alignItems="center" sx={{ p: 1, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                <PictureAsPdfOutlinedIcon sx={{ color: '#ef4444', fontSize: 34 }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>Wages_ABC_Project.pdf</Typography>
                  <Typography variant="caption" color="text.secondary">{tx('Report ready to share')}</Typography>
                </Box>
                <WhatsAppIcon sx={{ color: '#25d366' }} />
              </Stack>
            )}
          </AnimatePresence>
        </Box>
      </AppWindow>
    </Box>
  );
};

export const SERVICE_DEMOS = {
  construction: ConstructionWagesDemo,
  mahal: MahalBookingDemo,
  school: SchoolParentDemo,
  moitech: MoiReportDemo,
  custom: CustomBuildDemo,
  healthcare: ClinicQueueDemo,
};
