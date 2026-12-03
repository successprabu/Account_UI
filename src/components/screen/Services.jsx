import { useEffect } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Button, Chip, Container, Stack, Typography } from '@mui/material';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckIcon from '@mui/icons-material/Check';
import { useTx } from '../../language/site';
import { CtaBand, IconTile } from '../public/Section';
import { PRODUCTS, linkProps } from '../public/products';
import DemoMenu from '../public/DemoMenu';
import { SERVICE_DEMOS } from '../public/home/ServiceDemos';

const ProductBlock = ({ product: p }) => {
  const tx = useTx();
  const { t } = useTranslation();
  const Demo = SERVICE_DEMOS[p.id];
  const title = t(p.titleKey, { defaultValue: p.title });
  const ctaProps = {
    ...linkProps(p.cta),
    endIcon: p.cta.href ? <OpenInNewIcon /> : <ArrowForwardIcon />,
  };

  return (
    <Box
      component="section"
      id={p.id}
      aria-labelledby={p.id + '-service-title'}
      sx={{
        scrollMarginTop: 88,
        position: 'relative',
        overflow: 'hidden',
        border: 1,
        borderColor: 'divider',
        borderRadius: { xs: 3, md: 4 },
        bgcolor: 'background.paper',
        '&::before': {
          content: '""', position: 'absolute', inset: '0 0 auto', height: 3, bgcolor: p.color,
        },
      }}
    >
      <Box sx={{ display: 'grid', gridTemplateColumns: { md: 'minmax(0, 1.12fr) minmax(0, 1fr)' } }}>
        <Box sx={{ p: { xs: 2.75, sm: 4, md: 5 } }}>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <IconTile color={p.color} size={50}>{p.icon}</IconTile>
            {p.comingSoon && <Chip label={tx('Coming soon')} color="error" variant="outlined" size="small" />}
            {p.mobileOnly && <Chip label={tx('Android app')} variant="outlined" size="small" />}
          </Stack>
          <Typography id={p.id + '-service-title'} variant="h2" component="h2" sx={{ mt: 2.5, fontSize: { xs: '1.8rem', md: '2.6rem' }, overflowWrap: 'anywhere' }}>
            {title}
          </Typography>
          <Typography sx={{ mt: 1, fontWeight: 700 }}>
            {tx(p.tagline)}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.25, maxWidth: '52ch', lineHeight: 1.75 }}>
            {t(p.descriptionKey, { defaultValue: p.summary })}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} flexWrap="wrap" useFlexGap sx={{ mt: 2.75 }}>
            {p.demo ? (
              <Button variant="contained" size="large" {...linkProps(p.demo)} endIcon={p.demo.href ? <OpenInNewIcon /> : <ArrowForwardIcon />}>
                {tx(p.mobileOnly ? p.cta.label : 'Try demo')}
              </Button>
            ) : (
              <Button variant="contained" size="large" {...ctaProps}>{tx(p.cta.label)}</Button>
            )}
            {p.pricing && (
              <Button {...linkProps(p.pricing)} variant="outlined" color="inherit" size="large" endIcon={p.pricing.href ? <OpenInNewIcon /> : undefined}>
                {title} pricing
              </Button>
            )}
            {p.demo && p.cta.to !== p.demo.to && p.cta.href !== p.demo.href && (
              <Button {...ctaProps} size="large">{tx(p.cta.label)}</Button>
            )}
          </Stack>

          <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2.5, mt: 3.5 }}>
            <Typography component="h3" variant="subtitle2" sx={{ fontWeight: 800, mb: 1.75 }}>
              {tx(p.comingSoon ? 'What it will do' : 'What it does')}
            </Typography>
            <Stack component="ul" spacing={1.25} sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {p.features.map((feature) => (
                <Stack key={feature} component="li" direction="row" spacing={1.25} alignItems="flex-start">
                  <Box sx={{ width: 22, height: 22, mt: '1px', borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: p.color + '24', color: 'text.primary', flexShrink: 0 }}>
                    <CheckIcon sx={{ fontSize: 14 }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>{tx(feature)}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Box>

        {Demo && (
          <Box sx={{
            display: 'grid',
            alignContent: 'start',
            minWidth: 0,
            p: { xs: 2, sm: 3.5, md: 4 },
            bgcolor: 'background.default',
            backgroundImage: 'radial-gradient(ellipse at 90% 0%, ' + p.color + '26, transparent 66%)',
            borderStyle: 'solid',
            borderWidth: { xs: '1px 0 0', md: '0 0 0 1px' },
            borderColor: 'divider',
          }}>
            <Box sx={{ mx: 'auto', width: '100%', maxWidth: 480, minWidth: 0 }}>
              <Chip label={tx(p.comingSoon ? 'Preview' : 'Live demo')} size="small" variant="outlined" sx={{ mb: 1.5, bgcolor: 'background.paper', fontWeight: 700 }} />
              <Demo />
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

const ServicePage = () => {
  const tx = useTx();
  const { t } = useTranslation();
  const { hash } = useLocation();
  const pageLabel = t('ourServices', { defaultValue: 'Our products' });

  // Router links such as /services#mahal can arrive before the section renders.
  useEffect(() => {
    if (!hash) return undefined;
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'auto' : 'smooth';
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView?.({ behavior, block: 'start' }), 50);
    return () => clearTimeout(id);
  }, [hash]);

  return (
    <Box sx={{ bgcolor: 'background.default' }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 }, pb: { xs: 3.5, md: 5 } }}>
        <Box
          component="section"
          aria-labelledby="services-title"
          sx={{
            display: 'grid',
            gridTemplateColumns: { md: 'minmax(0, 1.1fr) minmax(0, 1fr)' },
            alignItems: 'center',
            gap: { xs: 3.5, md: 5 },
            borderRadius: { xs: 3, md: 5 },
            p: { xs: 2.75, sm: 4, md: 6 },
            color: '#fff',
            background: 'radial-gradient(ellipse at 95% 4%, #235568 0%, transparent 62%), linear-gradient(128deg, #101d35, #142f46)',
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" sx={{ color: '#9ee7d3' }}>{pageLabel}</Typography>
            <Typography id="services-title" variant="h1" component="h1" sx={{ color: 'inherit', fontSize: { xs: '2.1rem', sm: '3rem', md: '3.45rem' }, mt: 1, lineHeight: 1.12, textWrap: 'balance', overflowWrap: 'anywhere' }}>
              {tx('Software for the work you already do')}
            </Typography>
            <Typography sx={{ mt: 2, maxWidth: '55ch', color: '#d6e4ee', lineHeight: 1.75 }}>
              {tx('Moi accounting for functions, bookings for marriage halls, office tools for schools, custom software for any business, and healthcare software on the way. Each one works in six languages and on any device.')}
            </Typography>
          </Box>
          <Box
            component="nav"
            aria-label={pageLabel}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              '@media (min-width: 380px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              gap: 1,
            }}
          >
            {PRODUCTS.map((p) => (
              <Box
                key={p.id}
                component="a"
                href={'#' + p.id}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: 'auto minmax(0, 1fr)', sm: 'auto minmax(0, 1fr) auto' },
                  alignItems: 'center',
                  gap: 1,
                  px: 1.25,
                  py: 1.1,
                  minHeight: 58,
                  borderRadius: 2,
                  border: '1px solid rgba(255,255,255,.22)',
                  bgcolor: 'rgba(255,255,255,.08)',
                  color: '#fff',
                  textDecoration: 'none',
                  transition: 'background-color 160ms ease',
                  '&:hover': { bgcolor: 'rgba(255,255,255,.16)', color: '#fff' },
                  '&:focus-visible': { outline: '2px solid #9ee7d3', outlineOffset: 3 },
                  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                }}
              >
                <IconTile color={p.color} size={32}>{p.icon}</IconTile>
                <Typography component="span" variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
                  {t(p.titleKey, { defaultValue: p.title })}
                </Typography>
                <ArrowDownwardIcon aria-hidden="true" sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 17, color: '#c4dae7' }} />
              </Box>
            ))}
          </Box>
        </Box>
      </Container>

      <Container maxWidth="lg">
        <Stack spacing={{ xs: 2.5, md: 4 }}>
          {PRODUCTS.map((p) => <ProductBlock key={p.id} product={p} />)}
        </Stack>
      </Container>

      <CtaBand
        title={tx('Not sure which one fits?')}
        text={tx('Call or message us and we will set it up with you, in Tamil or English.')}
        actions={
          <>
            <Button component={RouterLink} to="/contactus" size="large" variant="contained" sx={{ bgcolor: '#fff', color: 'primary.main', '&:hover': { bgcolor: '#f1f5f9' } }}>
              {t('contact_us', { defaultValue: 'Contact us' })}
            </Button>
            <DemoMenu size="large" variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }} />
          </>
        }
      />
    </Box>
  );
};

export default ServicePage;
