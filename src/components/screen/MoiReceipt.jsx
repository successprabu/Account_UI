import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Alert, Box, Button, Card, Chip, Container, Divider, Skeleton, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AppHeader from '../common/AppHeader';
import { getReceipt } from '../../api/family';
import { rupees } from '../moitech/shared';
import { useTx } from '../../language/site';
import { track } from '../../utils/analytics';

// Every link from a guest's receipt says where the visitor came from, so new sign-ups from receipts can be counted.
const UTM = 'utm_source=moi_receipt&utm_medium=whatsapp&utm_campaign=thank_you';
const GOLD = '#b8860b';

const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
const stamp = (d) => (d ? new Date(String(d).endsWith('Z') ? d : `${d}Z`).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');

/** Public: a guest's digital moi receipt, opened from the family's WhatsApp thank-you. */
const MoiReceipt = () => {
  const tx = useTx();
  const { token } = useParams();
  const [r, setR] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Moi receipt · DigiMoi';
    // Private link: keep it out of search results.
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    let live = true;
    getReceipt(token).then((res) => {
      if (!live) return;
      if (res.ok) {
        setR(res.data);
        track('moi_receipt_view');
      } else setError(tx(res.message || 'This receipt link is not valid.'));
    });
    return () => {
      live = false;
      meta.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const share = () => {
    const text = `${tx('My moi receipt')}: ${r.functionName}\n${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  return (
    <>
      <AppHeader />
      <Container maxWidth="sm" sx={{ py: { xs: 3, md: 5 } }}>
        {error && <Alert severity="warning">{error}</Alert>}
        {!r && !error && <Skeleton variant="rounded" height={420} />}
        {r && (
          <Stack spacing={2.5}>
            <Card
              component={motion.div}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="moi-receipt"
              sx={{ overflow: 'hidden', border: `1px solid ${alpha(GOLD, 0.35)}` }}
            >
              <Box sx={{ px: 3, py: 3, textAlign: 'center', color: '#fff', background: 'linear-gradient(135deg, #0a1128 0%, #1c2a5c 100%)' }}>
                <Typography sx={{ fontSize: 34, lineHeight: 1 }}>🙏</Typography>
                <Typography variant="h5" component="h1" fontWeight={800} sx={{ mt: 1 }}>{r.functionName}</Typography>
                {r.funPersionNames && <Typography sx={{ opacity: 0.9 }}>{r.funPersionNames}</Typography>}
                <Typography variant="body2" sx={{ opacity: 0.8, mt: 0.5 }}>{[day(r.functionDate), r.mahalName].filter(Boolean).join(' · ')}</Typography>
              </Box>

              <Box sx={{ px: 3, py: 3 }}>
                <Typography variant="overline" color="text.secondary">{tx('Moi received with thanks from')}</Typography>
                <Typography variant="h5" fontWeight={800}>{r.name}</Typography>
                {r.villageName && <Typography color="text.secondary">{r.villageName}</Typography>}

                <Box sx={{ my: 2.5, py: 2, textAlign: 'center', borderRadius: 2, bgcolor: alpha(GOLD, 0.08), border: `1px dashed ${alpha(GOLD, 0.5)}` }}>
                  <Typography variant="caption" color="text.secondary">{tx('Moi')}</Typography>
                  <Typography sx={{ fontSize: 40, fontWeight: 800, color: GOLD, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{rupees(r.amount)}</Typography>
                  {(Number(r.oldAmount) > 0 && Number(r.newAmount) > 0) && (
                    <Typography variant="body2" color="text.secondary">
                      {tx('Old')} {rupees(r.oldAmount)} + {tx('New')} {rupees(r.newAmount)}
                    </Typography>
                  )}
                </Box>

                <Stack direction="row" justifyContent="space-between" sx={{ py: 0.5 }}>
                  <Typography color="text.secondary">{tx('Receipt no.')}</Typography>
                  <Typography fontWeight={700}>#{r.receiptNo}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" sx={{ py: 0.5 }}>
                  <Typography color="text.secondary">{tx('Recorded on')}</Typography>
                  <Typography fontWeight={700}>{stamp(r.createdDt)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" sx={{ py: 0.5 }}>
                  <Typography color="text.secondary">{tx('Paid by')}</Typography>
                  <Typography fontWeight={700}>{r.payMode === 'Online' ? tx('Online') : tx('Cash')}</Typography>
                </Stack>

                {r.funMessage && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography sx={{ fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>“{r.funMessage}”</Typography>
                  </>
                )}

                <Divider sx={{ my: 2 }} />
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                  <Chip size="small" icon={<VerifiedOutlinedIcon />} label={tx('Recorded with DigiMoi')} sx={{ color: GOLD, borderColor: alpha(GOLD, 0.4) }} variant="outlined" />
                </Stack>
              </Box>
            </Card>

            <Stack direction="row" spacing={1} justifyContent="center" className="no-print">
              <Button startIcon={<PrintOutlinedIcon />} onClick={() => window.print()}>{tx('Save or print')}</Button>
              <Button startIcon={<WhatsAppIcon />} color="success" onClick={share}>{tx('Share')}</Button>
            </Stack>

            <Card className="no-print" sx={{ p: 3, textAlign: 'center', bgcolor: alpha(GOLD, 0.06), border: `1px solid ${alpha(GOLD, 0.3)}`, boxShadow: 'none' }}>
              <Typography variant="h6" fontWeight={800}>{tx('Have a function coming up?')}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                {tx('Record every moi on your phone like this family did: Tamil names, live totals, reports and a thank-you to every guest. Free for 7 days.')}
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="center">
                <Button variant="contained" endIcon={<ArrowForwardIcon />} href={`/purchase?${UTM}`} onClick={() => track('moi_receipt_cta', { cta: 'try_free' })}>
                  {tx('Try DigiMoi free')}
                </Button>
                <Button href={`/services?${UTM}`} onClick={() => track('moi_receipt_cta', { cta: 'learn_more' })}>{tx('See how it works')}</Button>
              </Stack>
            </Card>
          </Stack>
        )}
      </Container>
      <style>{'@media print { header, .no-print { display: none !important; } .moi-receipt { box-shadow: none !important; } }'}</style>
    </>
  );
};

export default MoiReceipt;
