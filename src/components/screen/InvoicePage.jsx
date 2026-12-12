import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { useTx } from '../../language/site';
import { getInvoice } from '../../api/autoPay';

const inr = (v) => Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '');

/**
 * /invoice/:orderId?t=… — our invoice for a paid plan or pass (MySuccess as seller). Print or save as PDF from the
 * browser. The secret t in the link stands in for signing in (links come from My plan, the pay page and the app).
 */
const InvoicePage = () => {
  const tx = useTx();
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const [inv, setInv] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getInvoice(orderId, params.get('t') || '').then((r) => (r.ok ? setInv(r.data) : setError(r.message || 'This invoice link is not valid.')));
  }, [orderId, params]);

  if (error) return <Container maxWidth="sm" sx={{ py: 8 }}><Alert severity="error">{tx(error)}</Alert></Container>;
  if (!inv) return <Box sx={{ py: 10, textAlign: 'center' }}><CircularProgress /></Box>;

  const cell = { p: 1.25, borderBottom: '1px solid #e5e7eb', textAlign: 'left', verticalAlign: 'top' };
  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 6 }, '@media print': { py: 0 } }}>
      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2, '@media print': { display: 'none' } }}>
        <Button variant="contained" startIcon={<PrintOutlinedIcon />} onClick={() => window.print()}>{tx('Print or save as PDF')}</Button>
      </Stack>
      <Box sx={{ bgcolor: '#fff', color: '#111827', p: { xs: 2.5, sm: 5 }, border: '1px solid #e5e7eb', borderRadius: 2, '@media print': { border: 0, p: 0 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="h5" fontWeight={800}>{inv.seller.name}</Typography>
            <Typography variant="body2">{inv.seller.address}</Typography>
            {inv.seller.gstin && <Typography variant="body2">GSTIN: {inv.seller.gstin}</Typography>}
            <Typography variant="body2">{inv.seller.email} · {inv.seller.phone}</Typography>
            <Typography variant="body2">{inv.seller.website}</Typography>
          </Box>
          <Box sx={{ textAlign: { sm: 'right' } }}>
            <Typography variant="h5" fontWeight={800} sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>{tx(inv.title)}</Typography>
            <Typography variant="body2"><b>{tx('Invoice no.')}</b> {inv.number}</Typography>
            <Typography variant="body2"><b>{tx('Date')}</b> {day(inv.date)}</Typography>
          </Box>
        </Stack>

        <Box sx={{ mt: 4 }}>
          <Typography variant="overline" color="text.secondary">{tx('Billed to')}</Typography>
          <Typography fontWeight={700}>{inv.buyer.name || '—'}</Typography>
          <Typography variant="body2">{inv.buyer.phone}</Typography>
        </Box>

        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', mt: 3, fontSize: 14, '& th': { ...cell, fontWeight: 700, bgcolor: '#f9fafb' }, '& td': cell }}>
          <thead>
            <tr>
              <th>{tx('Description')}</th>
              {inv.sac && <th>SAC</th>}
              <th style={{ textAlign: 'right' }}>{tx('Amount')} (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{tx(inv.item)}</td>
              {inv.sac && <td>{inv.sac}</td>}
              <td style={{ textAlign: 'right' }}>{inr(inv.gstRate ? inv.taxable : inv.amount)}</td>
            </tr>
            {inv.gstRate > 0 && (
              <tr>
                <td colSpan={inv.sac ? 2 : 1}>{tx('GST @ {{rate}}%', { rate: inv.gstRate })}</td>
                <td style={{ textAlign: 'right' }}>{inr(inv.gst)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={inv.sac ? 2 : 1}><b>{tx('Total paid')}</b></td>
              <td style={{ textAlign: 'right' }}><b>₹{inr(inv.amount)}</b></td>
            </tr>
          </tbody>
        </Box>

        <Box sx={{ mt: 3, fontSize: 13, color: '#4b5563' }}>
          <Typography variant="body2">{tx('Paid by')}: {tx(inv.paidBy)}{inv.paymentId && inv.paymentId !== 'manual' ? ` · ${tx('Payment ID')}: ${inv.paymentId}` : ''}</Typography>
          {inv.gstRate > 0 && <Typography variant="body2">{tx('Prices include GST.')}</Typography>}
          <Typography variant="body2" sx={{ mt: 2 }}>{tx('This is a computer-generated invoice and needs no signature.')}</Typography>
          <Typography variant="body2">{tx('Thank you for choosing MySuccess.')}</Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default InvoicePage;
