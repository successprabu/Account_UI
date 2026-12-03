import { useCallback, useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Box, Button, Chip, Container, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckIcon from '@mui/icons-material/Check';
import TranslateOutlinedIcon from '@mui/icons-material/TranslateOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import { useTx } from '../../language/site';
import { CtaBand, IconTile } from '../public/Section';
import { PRODUCTS, linkProps } from '../public/products';
import DemoMenu from '../public/DemoMenu';
import { SERVICE_DEMOS } from '../public/home/ServiceDemos';

/*
 * Our Services / Products page.
 * Layout: a hero with a "which one is for you?" picker, then every product as its own section
 * (pitch + live demo on top, full feature list below). A sticky product list follows the reader:
 * a side rail on desktop, a scrolling chip bar on phones. Motion follows a few rules:
 * fast ease-out, transform/opacity only, no animation on things used again and again,
 * hover effects only on devices that really hover, and nothing moves when reduced motion is on.
 */

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const HEADER = { xs: 64, md: 72 }; // sticky site header height (AppHeader)
const CHIP_BAR = 56; // sticky product bar on phones

/** Press feedback for anything you can tap. */
const pressable = {
  transition: `transform 160ms ${EASE_OUT}, background-color 150ms ease, border-color 150ms ease, color 150ms ease`,
  '&:active': { transform: 'scale(0.97)' },
  '@media (prefers-reduced-motion: reduce)': { transition: 'background-color 150ms ease, color 150ms ease', '&:active': { transform: 'none' } },
};

/** Hover styles only on devices with a real pointer, so phones don't get stuck hover states. */
const onHover = (styles) => ({ '@media (hover: hover) and (pointer: fine)': { '&:hover': styles } });

const INCLUDED = [
  { icon: <TranslateOutlinedIcon />, text: 'Works in six languages' },
  { icon: <DevicesOutlinedIcon />, text: 'Works on any device' },
  { icon: <DescriptionOutlinedIcon />, text: 'PDF and Excel reports' },
  { icon: <CloudDoneOutlinedIcon />, text: 'Secure in the cloud' },
];

/** Scroll a product section into view; instant when the visitor prefers less motion. */
const scrollToProduct = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  el.scrollIntoView?.({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  window.history?.replaceState?.(null, '', '#' + id);
};

/** The product whose section is crossing the middle of the screen. */
const useActiveProduct = (ids) => {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return active;
};

/** Link that jumps to a product section with a smooth scroll. */
const jumpProps = (id) => ({
  component: 'a',
  href: '#' + id,
  onClick: (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    scrollToProduct(id);
  },
});

/* ------------------------------------------------------------------ hero */

const PickerRow = ({ product: p }) => {
  const tx = useTx();
  const { t } = useTranslation();
  return (
    <Box
      {...jumpProps(p.id)}
      sx={{
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr) auto',
        alignItems: 'center',
        gap: 1.5,
        px: 1.5,
        py: 1.25,
        borderRadius: 2.5,
        color: 'text.primary',
        textDecoration: 'none',
        ...pressable,
        '&:active': { transform: 'scale(0.985)' },
        '& .arrow': { transition: `transform 200ms ${EASE_OUT}`, color: 'text.secondary' },
        ...onHover({ bgcolor: 'action.hover', '& .arrow': { transform: 'translateX(3px)', color: p.color } }),
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
      }}
    >
      <IconTile color={p.color} size={38}>{p.icon}</IconTile>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.35, overflowWrap: 'anywhere' }}>
          {tx(p.who)}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25, overflowWrap: 'anywhere' }}>
          {t(p.titleKey, { defaultValue: p.title })}
          {p.comingSoon ? ' · ' + tx('Coming soon') : ''}
        </Typography>
      </Box>
      <ArrowForwardIcon className="arrow" aria-hidden="true" sx={{ fontSize: 18 }} />
    </Box>
  );
};

const Hero = ({ pageLabel }) => {
  const tx = useTx();
  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 8 }, pb: { xs: 3, md: 6 } }}>
      <Box
        component="section"
        aria-labelledby="services-title"
        sx={{ display: 'grid', gridTemplateColumns: { md: 'minmax(0, 1.05fr) minmax(0, 1fr)' }, gap: { xs: 4, md: 7 }, alignItems: 'center' }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="primary.main">{pageLabel}</Typography>
          <Typography
            id="services-title"
            variant="h1"
            component="h1"
            sx={{ mt: 1, fontSize: { xs: '2.2rem', sm: '3rem', md: '3.6rem' }, lineHeight: 1.08, letterSpacing: '-0.025em', textWrap: 'balance', overflowWrap: 'anywhere' }}
          >
            {tx('Software for the work you already do')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2.5, maxWidth: '54ch', fontSize: { md: 17 }, lineHeight: 1.75 }}>
            {tx('Moi accounting for functions, bookings for marriage halls, office tools for schools, custom software for any business, and healthcare software on the way. Each one works in six languages and on any device.')}
          </Typography>

          <Typography component="h2" variant="caption" color="text.secondary" sx={{ display: 'block', mt: 4, mb: 1.25, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {tx('Included with every product')}
          </Typography>
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.25 }}>
            {INCLUDED.map((item) => (
              <Stack key={item.text} component="li" direction="row" spacing={1.25} alignItems="center">
                <Box sx={{ display: 'grid', placeItems: 'center', color: 'primary.main', '& svg': { fontSize: 20 } }} aria-hidden="true">{item.icon}</Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{tx(item.text)}</Typography>
              </Stack>
            ))}
          </Box>
        </Box>

        <Box
          component="nav"
          aria-labelledby="services-picker-title"
          sx={{
            minWidth: 0,
            p: { xs: 1, sm: 1.5 },
            borderRadius: 4,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: '0 1px 2px rgba(15,23,42,.04), 0 18px 48px -12px rgba(15,23,42,.14)',
          }}
        >
          <Typography id="services-picker-title" component="h2" variant="subtitle2" sx={{ px: 1.5, pt: 1, pb: 1, fontWeight: 800 }}>
            {tx('Which one is for you?')}
          </Typography>
          <Stack spacing={0.25}>
            {PRODUCTS.map((p) => <PickerRow key={p.id} product={p} />)}
          </Stack>
        </Box>
      </Box>
    </Container>
  );
};

/* ------------------------------------------------------------------ product navigation */

const Rail = ({ active, label }) => {
  const { t } = useTranslation();
  return (
    <Box
      component="nav"
      aria-label={label}
      sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: HEADER.md + 24, alignSelf: 'start' }}
    >
      <Stack component="ul" spacing={0.5} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {PRODUCTS.map((p) => {
          const on = active === p.id;
          return (
            <li key={p.id}>
              <Box
                {...jumpProps(p.id)}
                aria-current={on ? 'true' : undefined}
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  textDecoration: 'none',
                  fontSize: 14,
                  lineHeight: 1.35,
                  fontWeight: on ? 700 : 500,
                  color: on ? 'text.primary' : 'text.secondary',
                  bgcolor: on ? 'background.paper' : 'transparent',
                  boxShadow: on ? '0 1px 3px rgba(15,23,42,.08)' : 'none',
                  transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease',
                  ...onHover({ color: 'text.primary' }),
                  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
                }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    flexShrink: 0,
                    bgcolor: p.color,
                    opacity: on ? 1 : 0.45,
                    transition: 'opacity 150ms ease',
                  }}
                />
                <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{t(p.titleKey, { defaultValue: p.title })}</Box>
              </Box>
            </li>
          );
        })}
      </Stack>
    </Box>
  );
};

const ChipBar = ({ active, label }) => {
  const { t } = useTranslation();
  const barRef = useRef(null);

  // Keep the active chip visible by scrolling the bar sideways only (never the page).
  useEffect(() => {
    const bar = barRef.current;
    const chip = bar?.querySelector(`[data-id="${active}"]`);
    if (!bar || !chip) return;
    const left = chip.offsetLeft - 16;
    const right = chip.offsetLeft + chip.offsetWidth + 16;
    if (left < bar.scrollLeft || right > bar.scrollLeft + bar.clientWidth) {
      const still = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      bar.scrollTo?.({ left: Math.max(0, left), behavior: still ? 'auto' : 'smooth' });
    }
  }, [active]);

  return (
    <Box
      component="nav"
      aria-label={label}
      sx={{
        display: { xs: 'block', md: 'none' },
        position: 'sticky',
        top: HEADER.xs,
        zIndex: 5,
        mb: 2,
        borderBlock: 1,
        borderColor: 'divider',
        bgcolor: (th) => `${th.palette.background.default}eb`,
        backdropFilter: 'saturate(180%) blur(8px)',
      }}
    >
      <Box
        ref={barRef}
        component="ul"
        sx={{
          m: 0,
          px: 2,
          py: 1.25,
          listStyle: 'none',
          display: 'flex',
          gap: 1,
          overflowX: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {PRODUCTS.map((p) => {
          const on = active === p.id;
          return (
            <li key={p.id} data-id={p.id} style={{ flexShrink: 0 }}>
              <Box
                {...jumpProps(p.id)}
                aria-current={on ? 'true' : undefined}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  height: 34,
                  px: 1.5,
                  borderRadius: 999,
                  border: 1,
                  borderColor: on ? 'text.primary' : 'divider',
                  bgcolor: on ? 'text.primary' : 'background.paper',
                  color: on ? 'background.paper' : 'text.primary',
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  textDecoration: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  ...pressable,
                }}
              >
                <Box aria-hidden="true" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: p.color }} />
                {t(p.titleKey, { defaultValue: p.title })}
              </Box>
            </li>
          );
        })}
      </Box>
    </Box>
  );
};

/* ------------------------------------------------------------------ product section */

const ProductSection = ({ product: p }) => {
  const tx = useTx();
  const { t } = useTranslation();
  const still = useReducedMotion();
  const Demo = SERVICE_DEMOS[p.id];
  const title = t(p.titleKey, { defaultValue: p.title });
  const ctaProps = { ...linkProps(p.cta), endIcon: p.cta.href ? <OpenInNewIcon /> : <ArrowForwardIcon /> };
  const button = { ...pressable, '& .MuiButton-endIcon': { transition: `transform 200ms ${EASE_OUT}` }, ...onHover({ '& .MuiButton-endIcon': { transform: 'translateX(2px)' } }) };

  return (
    <Box
      component={motion.section}
      id={p.id}
      aria-labelledby={p.id + '-service-title'}
      // Shown once as it scrolls in; quick ease-out, and no movement when reduced motion is on.
      initial={{ opacity: 0, y: still ? 0 : 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      sx={{
        scrollMarginTop: { xs: HEADER.xs + CHIP_BAR + 12, md: HEADER.md + 24 },
        borderRadius: { xs: 3, md: 4 },
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ display: 'grid', gridTemplateColumns: { lg: Demo ? 'minmax(0, 1fr) minmax(0, 1fr)' : '1fr' } }}>
        {/* Pitch */}
        <Box sx={{ minWidth: 0, p: { xs: 2.75, sm: 4, md: 4.5 }, display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <IconTile color={p.color} size={44}>{p.icon}</IconTile>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{tx(p.who)}</Typography>
            {p.comingSoon && <Chip label={tx('Coming soon')} color="error" variant="outlined" size="small" />}
            {p.mobileOnly && <Chip label={tx('Android app')} variant="outlined" size="small" />}
          </Stack>

          <Typography
            id={p.id + '-service-title'}
            variant="h2"
            component="h2"
            sx={{ mt: 2.5, fontSize: { xs: '1.75rem', md: '2.25rem' }, lineHeight: 1.15, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}
          >
            {title}
          </Typography>
          <Typography sx={{ mt: 1, fontWeight: 600, fontSize: 17, color: 'text.primary' }}>{tx(p.tagline)}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5, maxWidth: '60ch', lineHeight: 1.75 }}>
            {t(p.descriptionKey, { defaultValue: p.summary })}
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} flexWrap="wrap" useFlexGap sx={{ mt: 'auto', pt: 3.5 }}>
            {p.demo ? (
              <Button variant="contained" size="large" {...linkProps(p.demo)} endIcon={p.demo.href ? <OpenInNewIcon /> : <ArrowForwardIcon />} sx={button}>
                {tx(p.mobileOnly ? p.cta.label : 'Try demo')}
              </Button>
            ) : (
              <Button variant="contained" size="large" {...ctaProps} sx={button}>{tx(p.cta.label)}</Button>
            )}
            {p.pricing && (
              <Button {...linkProps(p.pricing)} variant="outlined" color="inherit" size="large" endIcon={p.pricing.href ? <OpenInNewIcon /> : undefined} sx={button}>
                {tx('Pricing')}
              </Button>
            )}
            {p.demo && p.cta.to !== p.demo.to && p.cta.href !== p.demo.href && (
              <Button {...ctaProps} size="large" sx={button}>{tx(p.cta.label)}</Button>
            )}
          </Stack>
        </Box>

        {/* Live demo */}
        {Demo && (
          <Box
            sx={{
              minWidth: 0,
              display: 'grid',
              placeItems: 'center',
              p: { xs: 2, sm: 3.5, md: 4 },
              bgcolor: 'background.default',
              backgroundImage: `radial-gradient(ellipse at 85% 0%, ${p.color}2e, transparent 65%), radial-gradient(ellipse at 0% 100%, ${p.color}14, transparent 60%)`,
              borderStyle: 'solid',
              borderColor: 'divider',
              borderWidth: { xs: '1px 0 0', lg: '0 0 0 1px' },
            }}
          >
            <Box sx={{ width: '100%', maxWidth: 460, minWidth: 0 }}>
              <Chip label={tx(p.comingSoon ? 'Preview' : 'Live demo')} size="small" variant="outlined" sx={{ mb: 1.5, bgcolor: 'background.paper', fontWeight: 700 }} />
              <Demo />
            </Box>
          </Box>
        )}
      </Box>

      {/* Everything it does */}
      <Box sx={{ borderTop: 1, borderColor: 'divider', px: { xs: 2.75, sm: 4, md: 4.5 }, py: { xs: 2.75, md: 3.5 } }}>
        <Typography component="h3" variant="subtitle2" sx={{ fontWeight: 800, mb: 2 }}>
          {tx(p.comingSoon ? 'What it will do' : 'What it does')}
        </Typography>
        <Box
          component="ul"
          sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, columnGap: 4, rowGap: 1.5 }}
        >
          {p.features.map((feature) => (
            <Stack key={feature} component="li" direction="row" spacing={1.25} alignItems="flex-start">
              <Box sx={{ width: 22, height: 22, mt: '1px', borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: p.color + '24', color: p.color, flexShrink: 0 }}>
                <CheckIcon sx={{ fontSize: 14 }} />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>{tx(feature)}</Typography>
            </Stack>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

/* ------------------------------------------------------------------ page */

const PRODUCT_IDS = PRODUCTS.map((p) => p.id);

const ServicePage = () => {
  const tx = useTx();
  const { t } = useTranslation();
  const { hash } = useLocation();
  const pageLabel = t('ourServices', { defaultValue: 'Our products' });
  const active = useActiveProduct(PRODUCT_IDS);

  // Router links such as /services#mahal can arrive before the section renders.
  const jumpToHash = useCallback(() => {
    if (hash) scrollToProduct(hash.slice(1));
  }, [hash]);
  useEffect(() => {
    if (!hash) return undefined;
    const id = setTimeout(jumpToHash, 50);
    return () => clearTimeout(id);
  }, [hash, jumpToHash]);

  return (
    <Box sx={{ bgcolor: 'background.default' }}>
      <Hero pageLabel={pageLabel} />

      <ChipBar active={active} label={pageLabel} />

      <Container maxWidth="lg">
        <Box sx={{ display: 'grid', gridTemplateColumns: { md: '200px minmax(0, 1fr)' }, gap: { md: 4, lg: 5 } }}>
          <Rail active={active} label={pageLabel} />
          <Stack spacing={{ xs: 2.5, md: 3.5 }} sx={{ minWidth: 0 }}>
            {PRODUCTS.map((p) => <ProductSection key={p.id} product={p} />)}
          </Stack>
        </Box>
      </Container>

      <CtaBand
        title={tx('Not sure which one fits?')}
        text={tx('Call or message us and we will set it up with you, in Tamil or English.')}
        actions={
          <>
            <Button component={RouterLink} to="/contactus" size="large" variant="contained" sx={{ ...pressable, bgcolor: '#fff', color: 'primary.main', '&:hover': { bgcolor: '#f1f5f9' } }}>
              {t('contact_us', { defaultValue: 'Contact us' })}
            </Button>
            <DemoMenu size="large" variant="outlined" sx={{ ...pressable, color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }} />
          </>
        }
      />
    </Box>
  );
};

export default ServicePage;
