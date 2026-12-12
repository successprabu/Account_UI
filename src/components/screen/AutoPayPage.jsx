import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Container, Stack, Typography } from '@mui/material';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useTx } from '../../language/site';
import { call } from '../../api/mahal';
import { loadCheckout } from '../../api/mahalOps';

const inr = (v) => Number(v).toLocaleString('en-IN');

/**
 * /pay/autopay/:subscriptionId?t=… — the app opens this in the phone's browser to turn on AutoPay (a Razorpay
 * subscription) for a plan. The secret t in the link stands in for signing in.
 */
const AutoPayPage = () => {
  const tx = useTx();
  const { subscriptionId } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') || '';
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    call({ method: 'get', url: 'AutoPay/PayInfo', params: { subscriptionId, t } }).then((r) => {
      if (!r.ok) setError(r.message || 'This payment link is not valid.');
      else {
        setInfo(r.data);
        if (r.data?.done) setDone(true);
      }
    });
  }, [subscriptionId, t]);

  const start = async () => {
    setBusy(true);
    setError('');
    const Razorpay = await loadCheckout();
    if (!Razorpay) {
      setBusy(false);
      setError('Could not open the payment window. Check your connection and try again.');
      return;
    }
    const rz = new Razorpay({
      key: info.key,
      subscription_id: info.subscriptionId,
      name: 'MySuccess',
      description: `${info.title} · ${info.cycle === 'yearly' ? 'Yearly' : 'Monthly'} AutoPay`,
      prefill: { name: info.name || '', contact: info.phone || '' },
      theme: { color: '#6366F1' },
      handler: async (res) => {
        const v = await call({
          method: 'post',
          url: 'AutoPay/PayDone',
          data: { subscriptionId: info.subscriptionId, t, paymentId: res.razorpay_payment_id, signature: res.razorpay_signature },
        });
        setBusy(false);
        if (v.ok) setDone(true);
        else setError(v.message);
      },
      modal: { ondismiss: () => setBusy(false) },
    });
    rz.open();
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 4, md: 8 } }}>
      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          {!info && !error && <Box sx={{ textAlign: 'center', py: 6 }}><CircularProgress /></Box>}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{tx(error)}</Alert>}
          {info && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="overline" color="text.secondary">AutoPay</Typography>
                <Typography variant="h5" fontWeight={800}>{tx(info.title)}</Typography>
                <Typography variant="h3" fontWeight={800} sx={{ mt: 1 }}>
                  ₹{inr(info.rupees)} <Typography component="span" color="text.secondary">{tx(info.cycle === 'yearly' ? '/year' : '/month')}</Typography>
                </Typography>
                {info.name && <Typography variant="body2" color="text.secondary">{info.name} · {info.phone}</Typography>}
              </Box>
              {done ? (
                <Alert severity="success" icon={<CheckCircleIcon />}>
                  <Typography fontWeight={700}>{tx('AutoPay is on. Your plan renews by itself.')}</Typography>
                  <Typography variant="body2">{tx('You can go back to the app now.')}</Typography>
                </Alert>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary">
                    {tx('Razorpay takes this amount now and then every {{period}} until you stop AutoPay. You can stop it anytime from My plan; the plan stays on until the end of the period you paid for.', { period: tx(info.cycle === 'yearly' ? 'year' : 'month') })}
                  </Typography>
                  <Button size="large" variant="contained" onClick={start} disabled={busy || !info.key} startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />}>
                    {tx('Turn on AutoPay')}
                  </Button>
                  <Typography variant="caption" color="text.secondary" textAlign="center">{tx(' Secure payment powered by Razorpay')}</Typography>
                </>
              )}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default AutoPayPage;
