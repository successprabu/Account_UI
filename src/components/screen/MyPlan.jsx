import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Divider, Stack, Typography,
} from '@mui/material';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import { cancelAutoPay, myInvoices } from '../../api/autoPay';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { useTx } from '../../language/site';
import { notify } from '../ui';
import { autoPayIsOn, planName, productFor, renewLink, usePlanInfo } from '../billing/planInfo';
import BrandCard from '../billing/BrandCard';
import PassBuyDialog from '../billing/PassBuyDialog';
import { getMoiPlans } from '../../api/moiPlus';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';

/** Paid plans and passes of this product, each with its invoice (print or save as PDF). */
const Invoices = ({ product }) => {
  const tx = useTx();
  const [rows, setRows] = useState(null);
  useEffect(() => { myInvoices(product).then((r) => setRows(r.ok ? r.data || [] : [])); }, [product]);
  if (!rows || !rows.length) return null;
  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
          <ReceiptLongOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={800}>{tx('Payments and invoices')}</Typography>
        </Stack>
        <Divider />
        {rows.map((r) => (
          <Stack key={r.orderId} direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ sm: 'center' }} sx={{ py: 1.25, borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>{tx(r.item)}</Typography>
              <Typography variant="body2" color="text.secondary">{r.number} · {fmtDate(r.date)} · ₹{Number(r.amount).toLocaleString('en-IN')}</Typography>
            </Box>
            <Button size="small" variant="outlined" href={r.url} target="_blank" rel="noopener">{tx('Invoice')}</Button>
          </Stack>
        ))}
      </CardContent>
    </Card>
  );
};

/** DigiMoi: how long the account stays open, and the data-keeping rule. */
const AccessCard = () => {
  const tx = useTx();
  const [info, setInfo] = useState(null);
  useEffect(() => { getMoiPlans().then((r) => setInfo(r.ok ? r.data : null)); }, []);
  if (!info?.accessEnd) return null;
  return (
    <Alert severity={info.locked ? 'error' : 'info'} sx={{ mt: 3 }}>
      <Typography fontWeight={700}>
        {tx(info.locked ? 'DigiMoi access ended on {{date}}' : 'DigiMoi is open until {{date}}', { date: fmtDate(info.accessEnd) })}
      </Typography>
      <Typography variant="body2">
        {tx('After it ends, DigiMoi is locked on web and mobile until you renew (₹149 a month or a yearly plan). Renew within 3 months of the end date, by {{date}}, otherwise your data will not be kept.', { date: fmtDate(info.keepDataUntil) })}
      </Typography>
    </Alert>
  );
};

/** DigiMoi: each function's cover (₹299 pass, free trial) and a button to buy a pass. Hidden on a paid plan. */
const FunctionPasses = () => {
  const tx = useTx();
  const [info, setInfo] = useState(null);
  const [open, setOpen] = useState(false);
  const load = () => getMoiPlans().then((r) => setInfo(r.ok ? r.data : null));
  useEffect(() => { load(); }, []);
  if (!info || info.active || !(info.functions || []).length) return null;
  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
          <ConfirmationNumberOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={800} sx={{ flex: 1 }}>{tx('Function passes')}</Typography>
        </Stack>
        <Divider />
        {info.functions.map((f) => (
          <Stack key={f.id} direction="row" justifyContent="space-between" spacing={2} sx={{ py: 1 }}>
            <Typography sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{f.functionName}</Typography>
            <Typography fontWeight={700} textAlign="right">
              {f.passActive ? tx('Pass till {{date}}', { date: fmtDate(f.passUntil) }) : tx(f.trial ? 'Free trial function' : 'No pass')}
            </Typography>
          </Stack>
        ))}
        {info.owner && (
          <Button sx={{ mt: 1.5 }} variant="outlined" color="error" startIcon={<ConfirmationNumberOutlinedIcon />} onClick={() => setOpen(true)}>
            {tx('Buy ₹{{n}} pass', { n: info.prices?.pass || 299 })}
          </Button>
        )}
      </CardContent>
      <PassBuyDialog open={open} onClose={() => setOpen(false)} onDone={load} />
    </Card>
  );
};

const readUser = () => {
  try { return JSON.parse(localStorage.getItem('user')) || {}; } catch (e) { return {}; }
};
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

/** Owner's plan: what they have, when it ends, AutoPay, and buttons to renew. */
const MyPlan = () => {
  const tx = useTx();
  const product = productFor(readUser().userType);
  const { loading, sub, autoPay, days, reload, payIssue } = usePlanInfo({ force: true });
  const [stopping, setStopping] = useState(false);
  const auto = autoPayIsOn(autoPay);
  const ended = days !== null && days < 0;

  const stop = async () => {
    setStopping(true);
    const r = await cancelAutoPay(product);
    setStopping(false);
    if (r.ok) {
      notify.success(tx('AutoPay stopped. Your plan stays on until the end of this period.'));
      reload();
    } else notify.error(r.message || tx('Could not stop AutoPay. Please try again.'));
  };

  const row = (label, value) => (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 1 }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography fontWeight={700} textAlign="right">{value}</Typography>
    </Stack>
  );

  let status = <Chip size="small" label={tx('No plan yet')} />;
  if (sub && ended) status = <Chip size="small" color="error" label={tx('Ended')} />;
  else if (sub && days !== null && days <= 7) status = <Chip size="small" color="warning" label={tx('Ends soon')} />;
  else if (sub) status = <Chip size="small" color="success" label={tx('Active')} />;

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto' }}>
      <Typography variant="h5" fontWeight={800}>{tx('My plan & billing')}</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>{tx('See your plan, renew it, or turn on AutoPay so it renews by itself.')}</Typography>
      {payIssue?.paymentId && (
        <Alert severity="warning" sx={{ mb: 2, wordBreak: 'break-word' }}>
          {tx('We received your payment but could not switch your plan on yet. Please contact support with this payment id:')} <b>{payIssue.paymentId}</b>
        </Alert>
      )}

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}><CircularProgress /></Box>
      ) : (
        <Card>
          <CardContent>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <WorkspacePremiumOutlinedIcon color="primary" />
              <Typography variant="h6" fontWeight={800} sx={{ flex: 1 }}>{sub ? tx(planName(sub.plan)) : tx('No plan yet')}</Typography>
              {status}
            </Stack>
            <Divider />
            {row(tx('Billing'), sub ? tx(sub.billingCycle === 'yearly' ? 'Yearly' : 'Monthly') : '—')}
            {row(ended ? tx('Ended on') : tx('Valid till'), fmtDate(sub?.endDate))}
            {sub && days !== null && !ended && row(tx('Days left'), days)}
            {row(tx('AutoPay'), auto ? tx('On') : tx('Off'))}

            {auto && (
              <Alert severity="success" icon={<AutorenewIcon />} sx={{ mt: 2 }}>
                {tx('AutoPay is on. Your plan renews by itself.')}
              </Alert>
            )}
            {!auto && ended && <Alert severity="error" sx={{ mt: 2 }}>{tx('Your plan has ended. Renew now to keep using all features.')}</Alert>}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3 }}>
              {!auto && (
                <>
                  <Button variant="contained" startIcon={<CreditCardIcon />} component={RouterLink} to={renewLink(product, sub, 'once')}>{tx('Renew now')}</Button>
                  <Button variant="outlined" startIcon={<AutorenewIcon />} component={RouterLink} to={renewLink(product, sub, 'auto')}>{tx('Turn on AutoPay')}</Button>
                </>
              )}
              {auto && <Button color="error" variant="outlined" disabled={stopping} onClick={stop}>{tx('Stop AutoPay')}</Button>}
              <Button component={RouterLink} to={`/pricing?product=${product}`}>{tx('See all plans')}</Button>
            </Stack>
          </CardContent>
        </Card>
      )}
      {product === 'moitech' && !loading && (
        <>
          <AccessCard />
          <FunctionPasses />
          <BrandCard />
        </>
      )}
      {!loading && <Invoices product={product} />}
    </Box>
  );
};

export default MyPlan;
