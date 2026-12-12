import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Dialog, DialogContent, Stack, Typography } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useTx } from '../../language/site';
import PassBuyDialog from './PassBuyDialog';
import { ACCESS_TERMS, MOI_PRICES } from './moiPlans';

const showDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

/** Pages that stay open while DigiMoi is locked: paying, plans, invoices, help and signing out. */
export const OPEN_WHILE_LOCKED = /^\/(checkout|pricing|pay|invoice|support|support-requests|help|login|terms|privacy|contact)(\/|$)/;

/**
 * Full-screen renew screen once the DigiMoi access has ended (trial, the 97-day pass or a plan). Nothing else in
 * DigiMoi opens until the account pays ₹149 a month or buys a yearly plan (or a pass, while the 97 days last).
 * lock: { accessEnd, keepDataUntil, passAvailable, monthly, standardYearly, premiumYearly }.
 */
const DigiMoiLock = ({ lock, onSignOut }) => {
  const tx = useTx();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [passOpen, setPassOpen] = useState(false);
  useEffect(() => { if (!lock) setPassOpen(false); }, [lock]);
  if (!lock) return null;
  const open = !OPEN_WHILE_LOCKED.test(pathname) && !passOpen;
  const monthly = lock.monthly || MOI_PRICES.monthly;
  return (
    <>
      <PassBuyDialog open={passOpen} onClose={() => setPassOpen(false)} onDone={() => window.location.reload()} />
      <Dialog open={open} fullScreen PaperProps={{ sx: { bgcolor: 'background.default' } }}>
        <DialogContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stack spacing={2.5} sx={{ maxWidth: 560, width: '100%', textAlign: 'center' }}>
            <Box sx={{ mx: 'auto', width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'error.light', color: 'error.contrastText' }}>
              <LockOutlinedIcon fontSize="large" />
            </Box>
            <Typography variant="h5" fontWeight={800}>{tx('DigiMoi is locked')}</Typography>
            <Typography color="text.secondary">
              {lock.accessEnd
                ? tx('Your DigiMoi access ended on {{date}}. Renew to open DigiMoi again on web and mobile.', { date: showDate(lock.accessEnd) })
                : tx('Your DigiMoi access has ended. Renew to open DigiMoi again on web and mobile.')}
            </Typography>
            {lock.keepDataUntil && (
              <Alert severity="warning" sx={{ textAlign: 'left' }}>
                {tx('Please renew by {{date}} (within 3 months of the end date), otherwise your data will not be kept.', { date: showDate(lock.keepDataUntil) })}
              </Alert>
            )}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
              <Button size="large" variant="contained" component={RouterLink} to="/checkout?product=moitech&cycle=monthly">
                {tx('Pay ₹{{n}} a month', { n: monthly })}
              </Button>
              <Button size="large" variant="outlined" component={RouterLink} to="/checkout?product=moitech">
                {tx('Choose a yearly plan')}
              </Button>
            </Stack>
            {lock.passAvailable && (
              <Button onClick={() => setPassOpen(true)}>{tx('Or buy the ₹{{n}} pass for one function', { n: MOI_PRICES.pass })}</Button>
            )}
            <Box sx={{ textAlign: 'left', bgcolor: 'action.hover', borderRadius: 2, p: 2 }}>
              <Typography variant="subtitle2" gutterBottom>{tx('How long DigiMoi stays open')}</Typography>
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                {ACCESS_TERMS.map((x) => <Typography component="li" variant="body2" key={x}>{tx(x)}</Typography>)}
              </Box>
            </Box>
            <Stack direction="row" spacing={1} justifyContent="center">
              <Button size="small" component={RouterLink} to="/support">{tx('Help & support')}</Button>
              <Button size="small" onClick={() => { onSignOut?.(); navigate('/login'); }}>{tx('Sign out')}</Button>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DigiMoiLock;
