import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Stack, Typography } from '@mui/material';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { auth, call } from '../../api/mahal';
import { useTx } from '../../language/site';
import PassBuyDialog from './PassBuyDialog';
import DigiMoiLock from './DigiMoiLock';
import { signOut } from '../../utils/session';

/** The hall owner's Mahal plan: { plan, paid, endDate, daysLeft, ended, monthly, yearly, autoPay, isOwner }. */
export const getMahalPlan = () => call({ method: 'get', url: 'MahalBooking/Plan', headers: auth() });

const EVENT = 'mysuccess:plan-limit';

/** Plan status of the signed-in Moitech account: { plan, paid, endDate, daysLeft, receipts, receiptLimit, grace, canAddEntries, canAddReceipts, reason }. */
export const getPlanStatus = () => call({ method: 'get', url: 'Plan/Status', headers: auth() });

// Any API answer refused for plan reasons (code "plan_required") opens the dialog, on every screen.
axios?.interceptors?.response?.use?.(
  (res) => {
    if (res?.data?.result === false && res.data?.data?.code === 'plan_required') window.dispatchEvent(new CustomEvent(EVENT, { detail: res.data }));
    return res;
  },
  (err) => {
    const body = err?.response?.data;
    if (body?.data?.code === 'plan_required') window.dispatchEvent(new CustomEvent(EVENT, { detail: body }));
    return Promise.reject(err);
  },
);

/** Mounted once in the app shell: explains why an entry was not saved and offers a plan. */
const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch (e) {
    return null;
  }
};

export const PlanLimitDialog = () => {
  const tx = useTx();
  const { pathname } = useLocation();
  const [info, setInfo] = useState(null);
  // DigiMoi access ended: the full-screen renew screen instead of the dialog.
  const [lock, setLock] = useState(null);
  useEffect(() => {
    const on = (e) => {
      if (e.detail?.data?.reason === 'account_locked') setLock(e.detail.data);
      else setInfo(e.detail);
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  // Checked when the app opens, and again on every page while locked (so it opens right after paying).
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    const type = readUser()?.userType;
    if (type !== 'AU' && type !== 'NU') { setLock(null); return; }
    if (checked && !lock) return;
    setChecked(true);
    getPlanStatus().then((r) => {
      const s = r.ok ? r.data : null;
      if (!s || typeof s.plan !== 'string') return;
      setLock(s.locked ? { accessEnd: s.accessEnd, keepDataUntil: s.keepDataUntil, passAvailable: !!s.passAvailableUntil } : null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  const d = info?.data || {};
  const [passFor, setPassFor] = useState(0);
  const premiumOnly = d.reason === 'premium_feature' || d.reason === 'helper_limit';
  const mahal = d.product === 'mahal';
  const canPass = d.functionId > 0 && d.passPrice > 0 && !premiumOnly && d.reason !== 'paid_feature';
  return (
    <>
    <DigiMoiLock lock={lock} onSignOut={() => { signOut(); setLock(null); setChecked(false); }} />
    <PassBuyDialog open={passFor > 0} functionId={passFor} onClose={() => setPassFor(0)} />
    <Dialog open={!!info} onClose={() => setInfo(null)} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WorkspacePremiumOutlinedIcon color="primary" />
        {tx(
          d.reason === 'mahal_trial_ended' ? 'Your free month has ended'
            : d.reason === 'mahal_plan_ended' ? 'Your plan has ended'
            : d.reason === 'premium_feature' ? 'A Premium feature'
            : d.reason === 'helper_limit' ? 'Helper limit reached'
            : d.reason === 'paid_feature' ? 'Comes with Standard and Premium'
            : d.reason === 'receipt_limit' ? 'Free receipts used up'
            : d.reason === 'function_limit' ? 'The free trial is for one function'
            : d.reason === 'user_limit' ? 'The free trial is for the admin only'
            : d.reason === 'plan_ended' ? 'Your plan has ended' : 'Your free trial has ended',
        )}
      </DialogTitle>
      <DialogContent>
        <Typography>{tx(info?.message || '')}</Typography>
        {d.receiptLimit > 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{tx('{{n}} of {{limit}} free receipts used', { n: d.receipts, limit: d.receiptLimit })}</Typography>
        )}
        {mahal ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{tx('Mahal Management: ₹{{m}} a month or ₹{{y}} a year. Pay once or turn on AutoPay.', { m: Number(d.monthly || 4999).toLocaleString('en-IN'), y: Number(d.yearly || 49999).toLocaleString('en-IN') })}</Typography>
        ) : premiumOnly ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{tx('Premium ₹1,999/year: unlimited helpers, AI notebook reading and voice entry, your name on prints, and village and year reports.')}</Typography>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{tx('Standard ₹999/year or Premium ₹1,999/year: unlimited entries for all your functions.')}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{tx('Free trial: 7 days, admin only (1 user), 1 function and up to 300 entries.')}</Typography>
          </>
        )}
        {canPass && (
          <Alert severity="info" icon={false} sx={{ mt: 2 }}
            action={<Button color="inherit" size="small" variant="outlined" onClick={() => { setPassFor(d.functionId); setInfo(null); }}>{tx('Pay ₹{{n}}', { n: d.passPrice })}</Button>}>
            <Typography variant="body2" fontWeight={700}>{tx('Only one function this year?')}</Typography>
            <Typography variant="body2">{tx('Pay once for this function: unlimited entries, and DigiMoi stays open for 97 days from your registration.')}</Typography>
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={() => setInfo(null)}>{tx('Close')}</Button>
        <Button variant="contained" component={RouterLink} to={mahal ? '/checkout?product=mahal' : premiumOnly ? '/checkout?product=moitech&plan=premium&cycle=yearly' : '/checkout?product=moitech'} onClick={() => setInfo(null)}>{tx(premiumOnly && !mahal ? 'Choose Premium' : 'Choose a plan')}</Button>
      </DialogActions>
    </Dialog>
    </>
  );
};

/** Moitech dashboard banner: trial days and receipts left, or that new entries are paused. Hidden on paid plans with time left. */
export const MoitechPlanBanner = () => {
  const tx = useTx();
  const [s, setS] = useState(null);
  useEffect(() => {
    getPlanStatus().then((r) => r.ok && typeof r.data?.plan === 'string' && setS(r.data));
  }, []);
  if (!s) return null;
  const blocked = !s.canAddReceipts || !s.canAddEntries;
  const endingSoon = s.accessEnd && new Date(s.accessEnd) - Date.now() < 15 * 86400000;
  if (s.paid && !blocked && s.daysLeft > 7 && !endingSoon) return null;

  let text;
  if (blocked) text = s.reason === 'receipt_limit' ? tx('Free receipts used up') : tx(s.reason === 'plan_ended' ? 'Your plan has ended' : 'Your free trial has ended');
  else if (s.paid) text = tx('Your plan ends in {{n}} days.', { n: s.daysLeft });
  else if (s.grace) text = tx('Free until {{date}}. Choose a plan to keep using DigiMoi after that.', { date: new Date(s.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) });
  else text = tx('Free trial: {{n}} days left · {{used}} of {{limit}} receipts used', { n: s.daysLeft, used: s.receipts, limit: s.receiptLimit });

  return (
    <Alert
      severity={blocked ? 'error' : 'info'}
      icon={<WorkspacePremiumOutlinedIcon />}
      sx={{ mb: 2 }}
      action={<Button color="inherit" size="small" component={RouterLink} to="/pricing?product=moitech">{tx(s.paid ? 'Renew now' : 'Choose a plan')}</Button>}
    >
      <Box component="span" sx={{ fontWeight: 600 }}>{text}</Box>
      {blocked && <Typography variant="body2">{tx('New entries are paused. Your saved receipts and reports stay as they are.')}</Typography>}
      {s.accessEnd && !s.locked && new Date(s.accessEnd) - Date.now() < 15 * 86400000 && (
        <Typography variant="body2">
          {tx('DigiMoi stays open until {{date}}. After that it is locked until you pay ₹149 a month or choose a yearly plan.', { date: new Date(s.accessEnd).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) })}
        </Typography>
      )}
      {!blocked && !s.paid && s.receiptLimit > 0 && (
        <Stack sx={{ mt: 0.75, maxWidth: 320 }}><LinearProgress variant="determinate" value={Math.min(100, (s.receipts / s.receiptLimit) * 100)} /></Stack>
      )}
    </Alert>
  );
};

/**
 * Mahal dashboard banner: free month days left (from 7 days before the end), or that new bookings are paused.
 * Hidden on a paid plan with more than 7 days left (PlanReminder covers paid plans).
 */
export const MahalPlanBanner = () => {
  const tx = useTx();
  const [p, setP] = useState(null);
  useEffect(() => {
    getMahalPlan().then((r) => r.ok && setP(r.data));
  }, []);
  if (!p || p.paid || (!p.ended && p.daysLeft > 7)) return null;
  const date = new Date(p.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return (
    <Alert
      severity={p.ended ? 'error' : 'warning'}
      sx={{ mb: 2 }}
      action={p.isOwner && <Button color="inherit" size="small" component={RouterLink} to="/checkout?product=mahal">{tx('Choose a plan')}</Button>}
    >
      {p.ended
        ? tx('Your free month has ended. Choose a plan to add or confirm bookings. Everything else keeps working.')
        : tx('Your free month ends on {{date}}. Choose a plan to keep adding bookings.', { date })}
    </Alert>
  );
};
