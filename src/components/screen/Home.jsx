import { useState } from 'react';
import { useTx } from '../../language/site';
import { Link as RouterLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AndroidIcon from '@mui/icons-material/Android';
import { useTranslation } from 'react-i18next';
import { Box, Button, Card, Chip, Container, Grid, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import CloudSyncOutlinedIcon from '@mui/icons-material/CloudSyncOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import TranslateIcon from '@mui/icons-material/Translate';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import AppHeader from '../common/AppHeader';
import PublicFooter from '../public/PublicFooter';
import { Section, CtaBand, IconTile } from '../public/Section';
import { PRODUCTS, linkProps } from '../public/products';
import DemoMenu from '../public/DemoMenu';
import PaperToAi from '../public/home/PaperToAi';
import { DEMOS } from '../public/home/ProductDemos';
import { Reveal, RotatingWord } from '../public/home/motion';
import '../public/home/home.css';

const AUDIENCE = ['Families & functions', 'Marriage halls', 'Schools', 'Every business'];

const HIGHLIGHTS = [
  'Tamil typing from an English keyboard',
  'Moi entries in seconds',
  'Handover summary for the family',
  'Online hall booking',
  'No double bookings',
  'Advance and balance tracking',
  'Attendance and exam results',
  'Fee receipts',
  'Parent and teacher portals',
  'PDF and Excel reports',
  '6 Indian languages',
  'UPI, card and net banking',
];

const AIM = [
  {
    icon: <FlagOutlinedIcon />,
    color: '#6366f1',
    title: 'Our aim',
    text: 'Move every family, business and school from notebooks and spreadsheets to simple software they enjoy using.',
  },
  {
    icon: <VisibilityOutlinedIcon />,
    color: '#8b5cf6',
    title: 'Our vision',
    text: 'Grow into a trusted software product and services company that solves real business problems with practical, reliable technology and AI.',
  },
  {
    icon: <HandshakeOutlinedIcon />,
    color: '#10b981',
    title: 'Our promise',
    text: 'Software that is simple, secure and in your language, with training and support from our team.',
  },
];

const VALUES = ['Business value', 'Simplicity', 'Reliability', 'Security', 'Continuous improvement'];

const SERVICES = [
  {
    icon: <RocketLaunchOutlinedIcon />,
    color: '#6366f1',
    title: 'Modernize',
    text: 'Websites, web apps and mobile-friendly tools that give your business a professional face and a faster way to work.',
    points: ['Business websites', 'Custom web apps', 'Online booking and payments'],
  },
  {
    icon: <CloudSyncOutlinedIcon />,
    color: '#10b981',
    title: 'Digitize',
    text: 'Move notebooks, spreadsheets and paper files into secure cloud software your whole team can use from anywhere.',
    points: ['Records, billing and accounts', 'Reports in PDF and Excel', 'Access for your whole team'],
  },
  {
    icon: <PsychologyOutlinedIcon />,
    color: '#8b5cf6',
    title: 'Improve with AI',
    text: 'Put your data to work: spot trends, automate routine tasks and get suggestions that help you decide faster.',
    points: ['Insights from your data', 'Automated routine work', 'Smart reading of documents'],
  },
];

const STEPS = [
  { n: '1', title: 'Tell us about your business', text: 'A free call to understand how you work today and where time and money are lost.' },
  { n: '2', title: 'We digitize and set it up', text: 'We build or configure the right tools, move your data in and train your team.' },
  { n: '3', title: 'Grow with AI insights', text: 'Use reports and AI suggestions to cut manual work and make better decisions.' },
];

const FEATURES = [
  { icon: <TranslateIcon />, color: '#6366f1', title: 'Your language', text: 'English, Tamil, Hindi, Telugu, Kannada and Malayalam.' },
  { icon: <PhoneIphoneOutlinedIcon />, color: '#10b981', title: 'Works on any device', text: 'Phone, tablet or computer, in the office or on the move.' },
  { icon: <DescriptionOutlinedIcon />, color: '#f59e0b', title: 'Ready-made reports', text: 'Download clear reports as PDF or Excel whenever you need them.' },
  { icon: <AdminPanelSettingsOutlinedIcon />, color: '#0ea5e9', title: 'Roles for your team', text: 'Give owners, managers and staff the access each one needs.' },
  { icon: <LockOutlinedIcon />, color: '#8b5cf6', title: 'Secure in the cloud', text: 'Your data is stored online with secure sign-in, not on one computer.' },
  { icon: <PaymentsOutlinedIcon />, color: '#ef4444', title: 'Simple pricing', text: 'Start free, then plans from ₹99 a month. Pay by UPI, card or net banking.' },
];

const SHOWCASE = PRODUCTS.filter((p) => DEMOS[p.id]);
const OTHERS = PRODUCTS.filter((p) => !DEMOS[p.id]);

/** Product tabs with a looping live demo on one side and what the product does on the other. */
const ProductShowcase = () => {
  const tx = useTx();
  const { t } = useTranslation();
  const [active, setActive] = useState(SHOWCASE[0].id);
  const p = SHOWCASE.find((x) => x.id === active);
  const Demo = DEMOS[p.id];

  return (
    <>
      <Stack direction="row" spacing={1.25} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mb: { xs: 4, md: 6 } }} role="tablist">
        {SHOWCASE.map((x) => {
          const on = x.id === active;
          return (
            <Button
              key={x.id}
              role="tab"
              aria-selected={on}
              onClick={() => setActive(x.id)}
              startIcon={x.icon}
              sx={{
                px: 2.5,
                py: 1.1,
                borderRadius: 999,
                fontWeight: 700,
                color: on ? '#fff' : 'text.primary',
                bgcolor: on ? x.color : 'background.paper',
                border: 1,
                borderColor: on ? x.color : 'divider',
                boxShadow: on ? `0 10px 24px ${x.color}55` : 'none',
                transition: 'all .25s',
                '&:hover': { bgcolor: on ? x.color : `${x.color}14` },
              }}
            >
              {t(x.titleKey, { defaultValue: x.title })}
            </Button>
          );
        })}
      </Stack>

      <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
        <Grid item xs={12} md={6}>
          <Box sx={{ position: 'relative', maxWidth: 460, mx: 'auto' }}>
            <Box aria-hidden sx={{ position: 'absolute', inset: '-8% -6%', borderRadius: '40%', background: `radial-gradient(closest-side, ${p.color}33, transparent)`, filter: 'blur(10px)' }} />
            <AnimatePresence mode="wait">
              <Box key={p.id} component={motion.div} initial={{ opacity: 0, y: 30, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.45 }} sx={{ position: 'relative' }}>
                <Demo />
              </Box>
            </AnimatePresence>
            <Chip
              icon={<Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#ef4444', ml: '8px !important', animation: 'ms-blink 1.2s steps(1) infinite' }} />}
              label={tx('Live demo')}
              size="small"
              sx={{ position: 'absolute', top: -12, right: 16, bgcolor: 'background.paper', boxShadow: 2, fontWeight: 700 }}
            />
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <AnimatePresence mode="wait">
            <Box key={p.id} component={motion.div} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }}>
              <IconTile color={p.color} size={56}>
                {p.icon}
              </IconTile>
              <Typography variant="h3" component="h3" sx={{ mt: 2, fontSize: { xs: 24, md: 30 } }}>
                {t(p.titleKey, { defaultValue: p.title })}
              </Typography>
              <Typography sx={{ mt: 0.5, color: p.color, fontWeight: 600 }}>{tx(p.tagline)}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1.5 }}>
                {tx(p.summary)}
              </Typography>
              <Stack spacing={1.1} sx={{ mt: 2.5 }}>
                {p.features.map((f, i) => (
                  <Stack key={f} component={motion.div} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07 }} direction="row" spacing={1.25} alignItems="flex-start">
                    <CheckCircleIcon sx={{ fontSize: 20, color: p.color, mt: '2px' }} />
                    <Typography variant="body2">{tx(f)}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3.5 }}>
                <Button {...linkProps(p.demo)} variant="contained" size="large" endIcon={<ArrowForwardIcon />} sx={{ bgcolor: p.color, '&:hover': { bgcolor: p.color, filter: 'brightness(0.92)' } }}>
                  {tx('Try demo')}
                </Button>
                {p.pricing && (
                  <Button {...linkProps(p.pricing)} variant="outlined" size="large" color="inherit">
                    {tx('Pricing')}
                  </Button>
                )}
              </Stack>
            </Box>
          </AnimatePresence>
        </Grid>
      </Grid>

      {/* Custom software and what is coming next */}
      <Grid container spacing={3} sx={{ mt: { xs: 5, md: 8 } }}>
        {OTHERS.map((o, i) => (
          <Grid item xs={12} md={6} key={o.id}>
            <Reveal delay={i * 0.1} sx={{ height: '100%' }}>
              <Card className="ms-glow-card" sx={{ p: 3, height: '100%', display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                <IconTile color={o.color} size={52}>
                  {o.icon}
                </IconTile>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Typography variant="h5" component="h3">
                      {t(o.titleKey, { defaultValue: o.title })}
                    </Typography>
                    {o.comingSoon && <Chip label={tx('Coming soon')} size="small" color="error" variant="outlined" />}
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {tx(o.summary)}
                  </Typography>
                  <Button {...linkProps(o.cta)} endIcon={<ArrowForwardIcon />} sx={{ mt: 1.5, px: 0, '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}>
                    {tx(o.cta.label)}
                  </Button>
                </Box>
              </Card>
            </Reveal>
          </Grid>
        ))}
      </Grid>
    </>
  );
};

const Home = () => {
  const tx = useTx();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', overflowX: 'hidden' }}>
      <AppHeader />

      {/* Hero: the promise on the left, the paper → digital → AI story on the right */}
      <Box component="section" sx={{ position: 'relative', overflow: 'hidden', pt: { xs: 5, md: 9 }, pb: { xs: 6, md: 9 } }}>
        <Box aria-hidden className="ms-home-blob" sx={{ width: 420, height: 420, top: -120, right: -80, background: '#8b5cf6' }} />
        <Box aria-hidden className="ms-home-blob" sx={{ width: 360, height: 360, top: 120, left: -140, background: '#6366f1', animationDelay: '-5s' }} />
        <Box aria-hidden className="ms-home-blob" sx={{ width: 260, height: 260, bottom: -100, left: '45%', background: '#f59e0b', opacity: 0.25, animationDelay: '-9s' }} />
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Grid container spacing={{ xs: 5, md: 6 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <Reveal y={20}>
                <Chip icon={<AutoAwesomeIcon sx={{ fontSize: 16 }} />} label={tx('Modernize · Digitize · AI')} variant="outlined" color="primary" sx={{ mb: 2.5, bgcolor: 'background.paper' }} />
              </Reveal>
              <Reveal delay={0.1}>
                <Typography variant="h1" component="h1" sx={{ fontSize: { xs: 34, sm: 44, md: 52 }, letterSpacing: '-0.02em', lineHeight: 1.12 }}>
                  {tx('Take your business digital and')}{' '}
                  <Box component="span" className="ms-gradient-text">
                    {tx('grow it with AI')}
                  </Box>
                </Typography>
              </Reveal>
              <Reveal delay={0.2}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2.5, fontSize: { xs: 17, md: 19 }, fontWeight: 600 }}>
                  <Typography component="span" color="text.secondary" sx={{ fontSize: 'inherit', fontWeight: 500 }}>
                    {tx('Made for')}
                  </Typography>
                  <RotatingWord words={AUDIENCE.map((w) => tx(w))} sx={{ color: 'primary.main' }} />
                </Stack>
                <Typography color="text.secondary" sx={{ mt: 1.5, fontSize: { xs: 16, md: 18 }, maxWidth: 560 }}>
                  {tx('MySuccess replaces paperwork with simple cloud software, automates daily tasks and uses AI to help you make better decisions.')}
                </Typography>
              </Reveal>
              <Reveal delay={0.3}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
                  <DemoMenu size="large" />
                  <Button component={RouterLink} to="/contactus" variant="outlined" color="inherit" size="large">
                    {tx('Talk to us')}
                  </Button>
                  <Button component={RouterLink} to="/download-app" size="large" startIcon={<AndroidIcon />} sx={{ color: '#10b981' }}>
                    {tx('Get the app')}
                  </Button>
                </Stack>
                <Stack direction="row" spacing={2.5} flexWrap="wrap" useFlexGap sx={{ mt: 3 }}>
                  {['Free consultation', '7-day free trial', 'Plans from ₹99/month'].map((x) => (
                    <Stack key={x} direction="row" spacing={0.75} alignItems="center">
                      <CheckCircleIcon sx={{ fontSize: 18, color: 'success.main' }} />
                      <Typography variant="body2" color="text.secondary">
                        {tx(x)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Reveal>
            </Grid>
            <Grid item xs={12} md={6}>
              <Reveal delay={0.25} y={40}>
                <PaperToAi />
              </Reveal>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Moving strip of what the products do */}
      <Box className="ms-marquee" sx={{ py: 2.5, borderBlock: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Box className="ms-marquee-track">
          {[0, 1].map((copy) =>
            HIGHLIGHTS.map((h) => (
              <Chip
                key={`${copy}-${h}`}
                aria-hidden={copy === 1 ? 'true' : undefined}
                icon={<CheckCircleIcon sx={{ fontSize: 18 }} />}
                label={tx(h)}
                variant="outlined"
                sx={{ fontWeight: 600, py: 2.25, px: 0.5, borderRadius: 999, bgcolor: 'background.default', '& .MuiChip-icon': { color: 'primary.main' } }}
              />
            )),
          )}
        </Box>
      </Box>

      {/* Aim, vision and promise */}
      <Section eyebrow={tx('Why MySuccess')} title={tx('Our aim: no business left on paper')} intro={tx('We build practical, reliable software that solves real problems for families, businesses and schools, and we keep improving it with modern technology and AI.')}>
        <Grid container spacing={3}>
          {AIM.map((a, i) => (
            <Grid item xs={12} md={4} key={a.title}>
              <Reveal delay={i * 0.12} sx={{ height: '100%' }}>
                <Card className="ms-glow-card" sx={{ p: 3.5, height: '100%', overflow: 'hidden', position: 'relative' }}>
                  <Box aria-hidden sx={{ position: 'absolute', top: -40, right: -40, width: 140, height: 140, borderRadius: '50%', bgcolor: `${a.color}14` }} />
                  <Box component={motion.div} whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }} transition={{ duration: 0.5 }} sx={{ display: 'inline-block' }}>
                    <IconTile color={a.color} size={56}>
                      {a.icon}
                    </IconTile>
                  </Box>
                  <Typography variant="h4" component="h3" sx={{ mt: 2.5 }}>
                    {tx(a.title)}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    {tx(a.text)}
                  </Typography>
                </Card>
              </Reveal>
            </Grid>
          ))}
        </Grid>
        <Reveal delay={0.2}>
          <Stack direction="row" spacing={1.25} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mt: 4 }}>
            {VALUES.map((v, i) => (
              <Chip
                key={v}
                component={motion.div}
                initial={{ opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 260, damping: 16 }}
                whileHover={{ y: -3 }}
                label={tx(v)}
                sx={{ fontWeight: 700, px: 1, py: 2.25, borderRadius: 999, color: 'primary.main', bgcolor: 'rgba(99,102,241,0.1)' }}
              />
            ))}
          </Stack>
        </Reveal>
      </Section>

      {/* Products with live demos */}
      <Section tinted eyebrow={tx('See it in action')} title={tx('Our products, working live')} intro={tx('Pick a product and watch it do the job. Then try it free.')}>
        <ProductShowcase />
      </Section>

      {/* Services */}
      <Section eyebrow={tx('What we do')} title={tx('Modernize, digitize and improve with AI')} intro={tx('Whatever your size or industry, we help you move from manual work to smart, connected software.')}>
        <Grid container spacing={3}>
          {SERVICES.map((s, i) => (
            <Grid item xs={12} md={4} key={s.title}>
              <Reveal delay={i * 0.12} sx={{ height: '100%' }}>
                <Card className="ms-glow-card" sx={{ p: 3, height: '100%' }}>
                  <IconTile color={s.color}>{s.icon}</IconTile>
                  <Typography variant="h4" component="h3" sx={{ mt: 2.5 }}>
                    {tx(s.title)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {tx(s.text)}
                  </Typography>
                  <Stack spacing={1} sx={{ mt: 2.5 }}>
                    {s.points.map((pt) => (
                      <Stack key={pt} direction="row" spacing={1} alignItems="center">
                        <CheckCircleIcon sx={{ fontSize: 18, color: s.color }} />
                        <Typography variant="body2">{tx(pt)}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Card>
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Section>

      {/* How it works: the line draws itself as the steps come into view */}
      <Section tinted eyebrow={tx('How it works')} title={tx('From paperwork to smart software in three steps')}>
        <Box sx={{ position: 'relative' }}>
          <Box
            aria-hidden
            component={motion.div}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', top: 27, left: '16.66%', right: '16.66%', height: 3, borderRadius: 2, background: 'var(--ms-gradient)', transformOrigin: 'left' }}
          />
          <Grid container spacing={3}>
            {STEPS.map((s, i) => (
              <Grid item xs={12} md={4} key={s.n}>
                <Reveal delay={0.2 + i * 0.35}>
                  <Stack spacing={1.5} alignItems="center" textAlign="center">
                    <Box
                      component={motion.div}
                      whileHover={{ scale: 1.12 }}
                      sx={{ position: 'relative', width: 56, height: 56, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--ms-gradient)', color: '#fff', fontWeight: 800, fontSize: 22, boxShadow: '0 0 0 6px var(--ms-paper, #fff), 0 10px 24px rgba(99,102,241,0.35)' }}
                    >
                      {s.n}
                    </Box>
                    <Typography variant="h5" component="h3">
                      {tx(s.title)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
                      {tx(s.text)}
                    </Typography>
                  </Stack>
                </Reveal>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Section>

      {/* What's included */}
      <Section eyebrow={tx('Included with every product')} title={tx('Built for the way you work')}>
        <Grid container spacing={3}>
          {FEATURES.map((f, i) => (
            <Grid item xs={12} sm={6} md={4} key={f.title}>
              <Reveal delay={(i % 3) * 0.1}>
                <Stack direction="row" spacing={2} sx={{ p: 2, borderRadius: 3, transition: 'background-color .2s', '&:hover': { bgcolor: 'background.paper' } }}>
                  <IconTile color={f.color} size={44}>
                    {f.icon}
                  </IconTile>
                  <Box>
                    <Typography variant="h6" component="h3">
                      {tx(f.title)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {tx(f.text)}
                    </Typography>
                  </Box>
                </Stack>
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Section>

      <Reveal>
        <CtaBand
          title={tx('Ready to modernize your business?')}
          text={tx('Tell us how you work today. We will show you what to digitize first and where AI can save you time.')}
          actions={
            <>
              <Button component={RouterLink} to="/contactus" size="large" variant="contained" sx={{ bgcolor: '#fff', color: 'primary.main', '&:hover': { bgcolor: '#f1f5f9' } }}>
                {tx('Book a free consultation')}
              </Button>
              <DemoMenu size="large" variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }} />
            </>
          }
        />
      </Reveal>

      <PublicFooter />
    </Box>
  );
};

export default Home;
