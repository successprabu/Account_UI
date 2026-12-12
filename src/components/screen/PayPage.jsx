import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Container, Stack, Typography } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useTx } from '../../language/site';
import { getPayInfo, payDone } from '../../api/moiPlus';
import { reportPaymentFailure } from '../../api/autoPay';
import { loadCheckout } from '../../api/mahalOps';
import { PASS_TERMS } from '../billing/moiPlans';

const inr = (v) => Number(v).toLocaleString('en-IN');

/**
 * /pay/:orderId?t=… — the app opens this in the phone's browser to pay for a DigiMoi plan or function pass (the app
 * itself has no payment window). The secret t in the link stands in for signing in.
 */
const PayPage = () => {
  const tx = useTx();
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') || '';
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [invoiceUrl, setInvoiceUrl] = useState('');
  const completed = useRef(false);

  useEffect(() => {
    getPayInfo(orderId, t).then((r) => {
      if (!r.ok) setError(r.message || 'This payment link is not valid.');
      else {
        setInfo(r.data);
        if (r.data?.invoiceUrl) setInvoiceUrl(r.data.invoiceUrl);
        if (r.data?.status === 'Paid') setDone(r.data.plan === 'Pass' ? 'Pass is active for this function. You can keep adding entries.' : 'Your plan is now active.');
      }
    });
  }, [orderId, t]);

  const pay = async () => {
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
      order_id: info.orderId,
      amount: info.amount,
      currency: info.currency || 'INR',
      name: 'MySuccess',
      description: [info.title, info.detail].filter(Boolean).join(' · '),
      prefill: { name: info.name || '', contact: info.phone || '' },
      theme: { color: '#6366F1' },
      handler: async (res) => {
        completed.current = true;
        const v = await payDone({ orderId: info.orderId, t, paymentId: res.razorpay_payment_id, signature: res.razorpay_signature });
        setBusy(false);
        if (v.ok) {
          setDone(v.message);
          if (v.data?.invoiceUrl) setInvoiceUrl(v.data.invoiceUrl);
        }
        else setError(v.message);
      },
      modal: {
        ondismiss: () => {
          setBusy(false);
          if (!completed.current) reportPaymentFailure({ orderId: info.orderId, cancelled: true });
        },
      },
    });
    rz.on?.('payment.failed', (resp) => {
      const e = resp?.error || {};
      reportPaymentFailure({ orderId: info.orderId, paymentId: e.metadata?.payment_id, reason: [e.description, e.reason].filter(Boolean).join(' · ') });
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
                <Typography variant="overline" color="text.secondary">{tx('Payment')}</Typography>
                <Typography variant="h5" fontWeight={800}>{tx(info.title)}</Typography>
                {info.detail && <Typography color="text.secondary">{tx(info.detail)}</Typography>}
                <Typography variant="h3" fontWeight={800} sx={{ mt: 1 }}>₹{inr(info.rupees)}</Typography>
                {info.name && <Typography variant="body2" color="text.secondary">{info.name} · {info.phone}</Typography>}
              </Box>
              {done ? (
                <Alert severity="success" icon={<CheckCircleIcon />}>
                  <Typography fontWeight={700}>{tx(done)}</Typography>
                  <Typography variant="body2">{tx('You can go back to the app now.')}</Typography>
                  {invoiceUrl && (
                    <Button size="small" sx={{ mt: 1 }} variant="outlined" color="success" href={invoiceUrl}>{tx('Download invoice')}</Button>
                  )}
                </Alert>
              ) : (
                <>
                  {info.plan === 'Pass' && (
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>{tx('How the ₹299 Function Pass works')}</Typography>
                      <Box component="ol" sx={{ m: 0, pl: 2.5, '& li': { mb: 0.5 } }}>
                        {PASS_TERMS.map((x) => <Typography component="li" variant="body2" key={x}>{tx(x)}</Typography>)}
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{tx('You agreed to these in the app before coming here.')}</Typography>
                    </Box>
                  )}
                  <Button size="large" variant="contained" onClick={pay} disabled={busy || !info.key} startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <LockIcon />}>
                    {tx('Pay ₹{{n}}', { n: inr(info.rupees) })}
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

export default PayPage;
