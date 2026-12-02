import { useTx } from '../../language/site';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Alert, Box, Button, Card, Container, Grid, Link, Stack, Typography } from '@mui/material';
import AndroidIcon from '@mui/icons-material/Android';
import DownloadIcon from '@mui/icons-material/Download';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { notify } from '../ui';
import AppHeader from '../common/AppHeader';
import PublicFooter from '../public/PublicFooter';

/** Copy the web deploy puts next to the site, and the GitHub release it comes from. */
export const APK_ON_SITE = '/downloads/MySuccess.apk';
export const APK_ON_GITHUB = 'https://github.com/successprabu/AIMobileApp/releases/latest/download/MySuccess.apk';

const STEPS = [
  'Tap Download on your Android phone.',
  'Open the downloaded MySuccess.apk.',
  'If asked, allow your browser to "Install unknown apps", then tap Install.',
  'Open My Success and sign in with your mobile number and password.',
];

/** Construction is only in the app: sign up there, on the sign-in screen. */
const CONSTRUCTION_STEPS = [
  'Tap Download on your Android phone.',
  'Open the downloaded MySuccess.apk.',
  'If asked, allow your browser to "Install unknown apps", then tap Install.',
  'Open the app, pick Construction and tap Create an account. Verify your mobile with an OTP and set a password. The first month is free.',
];

const FEATURES = ['DigiMoi: moi entries, expenses and the handover', 'Mahal Management bookings', 'Construction App: sites, attendance, daily reports and wages', 'Works in six languages'];

const CONSTRUCTION_FEATURES = [
  'Daily attendance with overtime',
  'Daily reports with site photos',
  'Materials, tasks and site issues',
  'Wages, advances and payments',
  'Works offline at the site',
  'Share reports as PDF or on WhatsApp',
];

/** Size shown when GitHub cannot be reached (the APK is about 17 MB). */
export const APK_SIZE_MB = 17;

const isAndroid = () => typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);

/** Public page with the Android app download. */
/** GitHub release info: gives the APK's size for the button. */
const LATEST_RELEASE_API = 'https://api.github.com/repos/successprabu/AIMobileApp/releases/latest';

const DownloadApp = () => {
  const tx = useTx();
  // GitHub serves the APK labelled as an Android app, so phones save one MySuccess.apk and offer to
  // install it. (The copy the deploy puts on this site stays as a backup at /downloads/MySuccess.apk.)
  const apkUrl = APK_ON_GITHUB;
  // Megabytes as phones show them (1 MB = 1,000,000 bytes), rounded: 16.7 MB shows as 17 MB.
  const [sizeMb, setSizeMb] = useState(APK_SIZE_MB);
  const [params] = useSearchParams();
  const construction = params.get('app') === 'construction';
  const steps = construction ? CONSTRUCTION_STEPS : STEPS;
  const features = construction ? CONSTRUCTION_FEATURES : FEATURES;

  useEffect(() => {
    document.title = construction ? 'MySuccess Construction App for Android' : 'Download the My Success app';
    let live = true;
    fetch(LATEST_RELEASE_API)
      .then((r) => (r.ok ? r.json() : null))
      .then((release) => {
        const apk = release?.assets?.find((a) => a.name === 'MySuccess.apk');
        if (live && apk?.size > 0) setSizeMb(Math.max(1, Math.round(apk.size / 1000000)));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [construction]);

  const pagePath = construction ? '/download-app?app=construction' : '/download-app';
  const pageUrl = typeof window !== 'undefined' ? `${window.location.origin}${pagePath}` : pagePath;
  const android = isAndroid();
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      notify.success(tx('Link copied. Open it on your Android phone.'));
    } catch (e) {
      notify.info(pageUrl);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
      <AppHeader />
      <Box sx={{ position: 'relative', overflow: 'hidden', py: { xs: 6, md: 10 }, flex: 1 }}>
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, background: 'radial-gradient(50% 50% at 80% 20%, rgba(16,185,129,0.12) 0%, transparent 70%), radial-gradient(40% 40% at 10% 10%, rgba(99,102,241,0.12) 0%, transparent 70%)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Grid container spacing={{ xs: 5, md: 8 }} alignItems="center">
            <Grid item xs={12} md={7}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ color: construction ? '#ea580c' : '#10b981', mb: 1.5 }}>
                  {construction ? <ConstructionOutlinedIcon /> : <AndroidIcon />}
                  <Typography variant="overline" sx={{ color: 'inherit' }}>{tx(construction ? 'Construction App · Android only' : 'Android app')}</Typography>
                </Stack>
                <Typography variant="h1" component="h1" sx={{ fontSize: { xs: 32, md: 46 }, letterSpacing: '-0.02em' }}>
                  {tx(construction ? 'Run every building site from your phone' : 'My Success on your phone')}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 2, fontSize: { xs: 17, md: 19 }, maxWidth: 560 }}>
                  {tx(construction
                    ? 'For builders and contractors: attendance, daily reports with photos, materials, tasks and wages for every site, even where there is no signal. Sign up inside the app; the first month is free.'
                    : 'The same account as the website. Record moi at the function, manage hall bookings or run your building sites, right from your phone.')}
                </Typography>

                {android ? (
                  <Box sx={{ mt: 4 }}>
                    <Button
                      component={motion.a}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      href={apkUrl}
                      download="MySuccess.apk"
                      variant="contained"
                      size="large"
                      startIcon={<DownloadIcon />}
                      sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' }, px: 4, py: 1.5, fontSize: 17 }}
                    >
                      {tx("Download for Android")}{sizeMb ? ` (${sizeMb} MB)` : ''}
                    </Button>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                      {tx("One file, MySuccess.apk. Open it after it downloads to install.")}
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ mt: 4 }}>
                    <Alert severity="info" icon={<PhoneAndroidIcon />} sx={{ mb: 2, maxWidth: 560 }}>
                      {tx('The app installs on Android phones. Open this page on your phone, or send the link to it.')}
                    </Alert>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                      <Button
                        component={motion.a}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        variant="contained"
                        size="large"
                        startIcon={<WhatsAppIcon />}
                        href={`https://wa.me/?text=${encodeURIComponent(`Download the My Success app: ${pageUrl}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' }, px: 3, py: 1.5, fontSize: 16 }}
                      >
                        {tx("Send the link to my phone")}
                      </Button>
                      <Button variant="outlined" size="large" startIcon={<ContentCopyIcon />} onClick={copyLink}>
                        {tx("Copy link")}
                      </Button>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2, maxWidth: 560 }}>
                      {tx("Need the file on this computer?")}{' '}
                      <Link href={apkUrl} download="MySuccess.apk">{tx("Download MySuccess.apk")}{sizeMb ? ` (${sizeMb} MB)` : ''}</Link>
                      {' '}{tx('and copy it to your phone. Do not open it on the computer: an APK only installs on Android, and a computer shows it as a folder of files.')}
                    </Typography>
                  </Box>
                )}

                <Stack direction="row" spacing={2.5} flexWrap="wrap" useFlexGap sx={{ mt: 3 }}>
                  {features.map((f) => (
                    <Stack key={f} direction="row" spacing={0.75} alignItems="center">
                      <CheckIcon sx={{ fontSize: 18, color: 'success.main' }} />
                      <Typography variant="body2" color="text.secondary">{tx(f)}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={5}>
              <Card component={motion.div} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 4 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                  <PhoneAndroidIcon color="primary" />
                  <Typography variant="h6" fontWeight={700}>{tx("How to install")}</Typography>
                </Stack>
                <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                  {steps.map((s, i) => (
                    <Stack component={motion.li} key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }} direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 2 }}>
                      <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: 'primary.main', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{i + 1}</Box>
                      <Typography sx={{ pt: 0.25 }}>{tx(s)}</Typography>
                    </Stack>
                  ))}
                </Box>
                <Alert severity="info" variant="outlined" sx={{ mt: 1 }}>
                  {tx('Installing a new version keeps your data: everything is saved in your account online.')}
                </Alert>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
      <PublicFooter />
    </Box>
  );
};

export default DownloadApp;
