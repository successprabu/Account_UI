import { useTx } from '../../../language/site';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  Container,
  Fab,
  Grid,
  InputAdornment,
  Skeleton,
  Stack,
  TextField,
  Typography,
  Zoom,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { withSkyBackground } from '../../mahal/skyBackground';
import SearchIcon from '@mui/icons-material/Search';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import AppHeader from '../../common/AppHeader';
import PublicFooter from '../../public/PublicFooter';
import { EmptyState } from '../../ui';
import { searchMahals, toDay } from '../../../api/mahal';
import { EVENT_TYPES, MahalImage, fadeUp, placeLine, rupees } from '../../mahal/shared';
import AiChat from '../../mahal/AiChat';
import { BookingSteps, HallScene } from '../../mahal/FindMahalScenes';
import { RotatingWord } from '../../public/home/motion';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import '../../public/home/home.css';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { Kolam, OccasionTiles, Petals, Sparkles, StatsStrip, Toran, usePauseOffscreen, useScrolledPast } from '../../mahal/FestiveDecor';

const MotionCard = motion(Card);

const MahalCard = ({ mahal, index, date }) => {
  const tx = useTx();
  const theme = useTheme();
  const to = `/mahals/${mahal.id}${date ? `?date=${date}` : ''}`;
  return (
    <MotionCard
      className="mahal-card"
      variants={fadeUp}
      custom={index}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, scale: 0.97 }}
      layout
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      sx={{ height: '100%', overflow: 'hidden', borderRadius: 4, '& img': { transition: 'transform .6s ease' }, '&:hover img': { transform: 'scale(1.08)' }, '&:hover': { boxShadow: theme.shadows[8] } }}
    >
      <CardActionArea component={RouterLink} to={to} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <MahalImage mahal={mahal} height={180}>
          {mahal.availableOnDate !== null && mahal.availableOnDate !== undefined && (
            <Chip
              size="small"
              icon={mahal.availableOnDate ? undefined : <EventBusyOutlinedIcon />}
              label={mahal.availableOnDate ? <><span className="mf-free-dot" aria-hidden />{tx('Available')}</> : tx('Booked')}
              color={mahal.availableOnDate ? 'success' : 'default'}
              sx={{ position: 'absolute', top: 12, left: 12, fontWeight: 600, bgcolor: mahal.availableOnDate ? undefined : 'rgba(15,23,42,.75)', color: mahal.availableOnDate ? undefined : '#fff', '& .MuiChip-icon': { color: 'inherit' } }}
            />
          )}
          {mahal.pricePerDay > 0 && (
            <Box sx={{ position: 'absolute', bottom: 12, right: 12, px: 1.25, py: 0.5, borderRadius: 2, bgcolor: 'rgba(15,23,42,.78)', color: '#fff', backdropFilter: 'blur(4px)' }}>
              <Typography component="span" fontWeight={700}>{rupees(mahal.pricePerDay)}</Typography>
              <Typography component="span" variant="caption" sx={{ opacity: 0.8 }}> / day</Typography>
            </Box>
          )}
        </MahalImage>
        <Box sx={{ p: 2.25, flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="h6" component="h3" fontWeight={700} noWrap title={mahal.mahalName}>
            {mahal.mahalName}
          </Typography>
          {placeLine(mahal) && (
            <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
              <PlaceOutlinedIcon sx={{ fontSize: 18 }} />
              <Typography variant="body2" noWrap>{placeLine(mahal)}</Typography>
            </Stack>
          )}
          {mahal.capacity > 0 && (
            <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
              <GroupsOutlinedIcon sx={{ fontSize: 18 }} />
              <Typography variant="body2">{tx("Up to ")}{mahal.capacity.toLocaleString('en-IN')} guests</Typography>
            </Stack>
          )}
          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 'auto', pt: 1 }}>
            {(mahal.eventTypes || []).slice(0, 3).map((e) => (
              <Chip key={e} label={e} size="small" variant="outlined" sx={{ borderColor: alpha(theme.palette.primary.main, 0.3) }} />
            ))}
            {(mahal.eventTypes || []).length > 3 && <Chip label={`+${mahal.eventTypes.length - 3}`} size="small" />}
          </Stack>
        </Box>
      </CardActionArea>
    </MotionCard>
  );
};

/** Public: search halls that take online bookings, filter by event, date, guests and place. */
const FindMahal = () => {
  const tx = useTx();
  const theme = useTheme();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [eventType, setEventType] = useState(params.get('event') || '');
  const [date, setDate] = useState(params.get('date') || '');
  const [guests, setGuests] = useState(params.get('guests') || '');
  const [district, setDistrict] = useState(params.get('district') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mahals, setMahals] = useState([]);
  const [places, setPlaces] = useState([]);
  const heroRef = usePauseOffscreen();
  const scrolled = useScrolledPast(700);

  const run = useCallback(async (f) => {
    setLoading(true);
    setError('');
    const res = await searchMahals({
      q: f.q || undefined,
      eventType: f.eventType || undefined,
      date: f.date || undefined,
      guests: f.guests || undefined,
      district: f.district || undefined,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      setMahals([]);
      return;
    }
    const list = res.data || [];
    // Available halls first when a date is chosen.
    if (f.date) list.sort((a, b) => Number(b.availableOnDate) - Number(a.availableOnDate));
    setMahals(list);
    if (!f.district) {
      const seen = new Map();
      list.forEach((m) => m.district && m.districtName && seen.set(String(m.district), m.districtName));
      setPlaces([...seen.entries()].sort((a, b) => a[1].localeCompare(b[1])));
    }
  }, []);

  const filters = useMemo(() => ({ q, eventType, date, guests, district }), [q, eventType, date, guests, district]);

  // Search as the visitor types or picks, with a short pause for typing.
  useEffect(() => {
    const id = setTimeout(() => {
      run(filters);
      const next = {};
      if (filters.q) next.q = filters.q;
      if (filters.eventType) next.event = filters.eventType;
      if (filters.date) next.date = filters.date;
      if (filters.guests) next.guests = filters.guests;
      if (filters.district) next.district = filters.district;
      setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(id);
  }, [filters, run, setParams]);

  const clear = () => {
    setQ('');
    setEventType('');
    setDate('');
    setGuests('');
    setDistrict('');
  };
  const hasFilters = q || eventType || date || guests || district;
  const available = date ? mahals.filter((m) => m.availableOnDate).length : null;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
      <AppHeader />

      {/* Hero: festive night colours, rotating occasions and an animated hall */}
      <Box id="find-hall-top" ref={heroRef} sx={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #3b0764 0%, #7f1d1d 55%, #b45309 100%)', color: '#fff', pt: { xs: 8, md: 10 }, pb: { xs: 12, md: 14 } }}>
        <Toran />
        <Petals />
        <Sparkles />
        <Box aria-hidden className="ms-home-blob" sx={{ width: 380, height: 380, top: -140, left: -100, background: '#e11d48', opacity: 0.35 }} />
        <Box aria-hidden className="ms-home-blob" sx={{ width: 320, height: 320, bottom: -160, right: '30%', background: '#f59e0b', opacity: 0.3, animationDelay: '-6s' }} />
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
            <Grid item xs={12} md={7}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <Chip label={<span className="mf-gold">✨ {tx("Online mahal booking")}</span>} sx={{ bgcolor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(253,230,138,0.45)', fontWeight: 800, letterSpacing: 1, backdropFilter: 'blur(4px)' }} />
                <Typography variant="h2" component="h1" sx={{ mt: 2, color: '#fff', fontWeight: 800, fontSize: { xs: 32, md: 48 }, maxWidth: 640, lineHeight: 1.1 }}>
                  {tx("Find the perfect hall for your celebration")}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2, fontSize: { xs: 18, md: 22 }, fontWeight: 700 }}>
                  <Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 500, opacity: 0.85, color: '#fff' }}>
                    {tx("Perfect for")}
                  </Typography>
                  <RotatingWord words={EVENT_TYPES.filter((e) => e.key !== 'Other').map((e) => tx(e.key))} sx={{ color: '#fde68a' }} />
                </Stack>
                <Typography sx={{ mt: 1.5, opacity: 0.9, fontSize: { xs: 16, md: 18 }, maxWidth: 580 }}>
                  {tx("Marriages, receptions, birthdays and more. Check free dates, compare halls and send a booking request in minutes.")}
                </Typography>
                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ mt: 2.5 }}>
                  {['See free dates', 'Compare price and capacity', 'Request in minutes'].map((x, i) => (
                    <Stack key={x} component={motion.div} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.12 }} direction="row" spacing={0.75} alignItems="center">
                      <CheckCircleIcon sx={{ fontSize: 18, color: '#fde68a' }} />
                      <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600 }}>
                        {tx(x)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </motion.div>
            </Grid>
            <Grid item xs={12} md={5}>
              <motion.div initial={{ opacity: 0, scale: 0.9, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.7, delay: 0.15 }}>
                <Box sx={{ position: 'relative' }}>
                  <Kolam />
                  <Box sx={{ position: 'relative' }}>
                    <HallScene />
                  </Box>
                </Box>
              </motion.div>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Search panel floating over the hero */}
      <Container maxWidth="lg" sx={{ mt: { xs: -9, md: -10 }, position: 'relative', zIndex: 1 }}>
        <Card component={motion.div} className="mf-glass" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} sx={{ p: { xs: 2, md: 3 }, boxShadow: theme.shadows[10] }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                label={tx("Hall, area or pincode")}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <TextField fullWidth type="date" label={tx("Event date")} value={date} onChange={(e) => setDate(e.target.value)} InputLabelProps={{ shrink: true }} inputProps={{ min: toDay(new Date()) }} />
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField fullWidth type="number" label={tx("Guests")} value={guests} onChange={(e) => setGuests(e.target.value.replace(/\D/g, '').slice(0, 6))} inputProps={{ min: 1, inputMode: 'numeric' }} />
            </Grid>
            <Grid item xs={12} md={2}>
              <Button fullWidth variant="contained" size="large" sx={{ height: '100%', minHeight: 56 }} onClick={() => run(filters)} startIcon={<SearchIcon />}>
                {tx("Search")}
              </Button>
            </Grid>
          </Grid>
          <Typography variant="subtitle2" sx={{ mt: 2.5, mb: 1, fontWeight: 800 }}>🎉 {tx('What are you celebrating?')}</Typography>
          <OccasionTiles value={eventType} onPick={setEventType} />
        </Card>
      </Container>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 5 }, flex: 1 }} id="find-hall-results">
        {!loading && mahals.length > 0 && (
          <Box component={motion.div} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} sx={{ mb: 3.5 }}>
            <StatsStrip
              halls={mahals.length}
              places={new Set(mahals.map((m) => m.districtName).filter(Boolean)).size}
              free={available}
              biggest={Math.max(0, ...mahals.map((m) => m.capacity || 0))}
            />
          </Box>
        )}
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5} sx={{ mb: 2.5 }}>
          <Box>
            <Typography variant="h5" component="h2" fontWeight={700}>
              {loading ? tx('Searching…') : tx(mahals.length === 1 ? '{{n}} hall' : '{{n}} halls', { n: mahals.length })}
              {!loading && available !== null && (
                <Typography component="span" color="success.main" fontWeight={600}> · {tx('{{n}} free on {{date}}', { n: available, date: new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) })}</Typography>
              )}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            {hasFilters && <Button onClick={clear}>{tx("Clear filters")}</Button>}
            <Button component={RouterLink} to="/mahals/status" variant="outlined" startIcon={<ReceiptLongOutlinedIcon />}>
              {tx("Check my booking")}
            </Button>
          </Stack>
        </Stack>

        {places.length > 1 && (
          <Stack direction="row" spacing={1} sx={{ mb: 3, overflowX: 'auto', pb: 0.5 }} role="group" aria-label="District">
            <Chip label={tx("All places")} onClick={() => setDistrict('')} color={!district ? 'primary' : 'default'} variant={!district ? 'filled' : 'outlined'} />
            {places.map(([id, name]) => (
              <Chip key={id} icon={<PlaceOutlinedIcon />} label={name} onClick={() => setDistrict(district === id ? '' : id)} color={district === id ? 'primary' : 'default'} variant={district === id ? 'filled' : 'outlined'} sx={{ flexShrink: 0 }} />
            ))}
          </Stack>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} action={<Button color="inherit" onClick={() => run(filters)}>{tx("Retry")}</Button>}>
            {tx(error)}
          </Alert>
        )}

        {loading ? (
          <Grid container spacing={3}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Grid item xs={12} sm={6} md={4} key={i}>
                <Card sx={{ overflow: 'hidden' }}>
                  <Skeleton variant="rectangular" height={180} />
                  <Box sx={{ p: 2.25 }}>
                    <Skeleton width="70%" height={28} />
                    <Skeleton width="50%" />
                    <Skeleton width="40%" />
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : mahals.length === 0 && !error ? (
          <Card>
            <EmptyState
              icon={<ManageSearchIcon />}
              title={tx("No halls match your search")}
              description={tx(hasFilters ? 'Try another date, fewer guests or a different area.' : 'No halls are taking online bookings yet. Please check back soon.')}
              action={hasFilters ? <Button variant="contained" onClick={clear}>{tx("Clear filters")}</Button> : undefined}
            />
          </Card>
        ) : (
          <Grid container spacing={3}>
            <AnimatePresence mode="popLayout">
              {mahals.map((m, i) => (
                <Grid item xs={12} sm={6} md={4} key={m.id}>
                  <MahalCard mahal={m} index={i} date={date} />
                </Grid>
              ))}
            </AnimatePresence>
          </Grid>
        )}
      </Container>

      {/* How booking works */}
      <Box component="section" className="mf-lazy" sx={{ py: { xs: 6, md: 9 }, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Box component={motion.div} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.6 }} sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
            <Typography variant="overline" color="primary.main">{tx("How booking works")}</Typography>
            <Typography variant="h3" component="h2" sx={{ fontWeight: 800 }}>{tx("Your hall booked in four easy steps")}</Typography>
          </Box>
          <BookingSteps />
        </Container>
      </Box>

      {/* For hall owners */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          sx={{ position: 'relative', overflow: 'hidden', borderRadius: 5, px: { xs: 3, md: 6 }, py: { xs: 4, md: 5 }, color: '#fff', background: 'linear-gradient(135deg, #b45309 0%, #e11d48 100%)' }}
        >
          <Box aria-hidden component={motion.div} animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} sx={{ position: 'absolute', right: -60, top: -60, width: 220, height: 220, borderRadius: '50%', border: '18px dashed rgba(255,255,255,0.15)' }} />
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }} justifyContent="space-between" sx={{ position: 'relative' }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box component={motion.div} animate={{ y: [0, -6, 0] }} transition={{ duration: 2.5, repeat: Infinity }} sx={{ width: 64, height: 64, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.18)', flexShrink: 0 }}>
                <StorefrontOutlinedIcon sx={{ fontSize: 34 }} />
              </Box>
              <Box>
                <Typography variant="h4" component="h2" sx={{ color: '#fff', fontWeight: 800 }}>{tx("Own a mahal?")}</Typography>
                <Typography sx={{ mt: 0.5, opacity: 0.92, maxWidth: 560 }}>
                  {tx("List your hall here and take bookings online, with a calendar that stops double bookings. The first month is free.")}
                </Typography>
              </Box>
            </Stack>
            <Button component={RouterLink} to="/mahal-reg" size="large" variant="contained" endIcon={<ArrowForwardIcon />} sx={{ bgcolor: '#fff', color: '#b45309', fontWeight: 700, flexShrink: 0, '&:hover': { bgcolor: '#fff7ed' } }}>
              {tx("Register your mahal")}
            </Button>
          </Stack>
        </Box>
      </Container>

      <PublicFooter />
      <AiChat />
      <Zoom in={scrolled}>
        <Fab
          size="medium"
          aria-label={tx('Back to search')}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{ position: 'fixed', left: 16, bottom: 24, bgcolor: '#7f1d1d', color: '#fde68a', '&:hover': { bgcolor: '#991b1b' } }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </Zoom>
    </Box>
  );
};

export default withSkyBackground(FindMahal);
