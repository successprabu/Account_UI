import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, InputAdornment, MenuItem, Skeleton, Stack,
  TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ElectricBoltOutlinedIcon from '@mui/icons-material/ElectricBoltOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { listMyMahals, listPayments, recordRefund, saveCharges } from '../../api/mahal';
import { notify } from '../ui';
import { useTx } from '../../language/site';
import { fmtDate, rupees } from './shared';
import { hallMessage, printReceipt, waLink } from './hallMessages';

/**
 * Payments and final settlement for one booking:
 * PaymentsList – every payment and refund with its receipt number (print or send each receipt);
 * CancelDialog – cancel or decline with a reason and the money given back now;
 * RefundDialog – a refund recorded later; ChargesDialog – the final bill after the event (electricity by meter, …).
 */

export const PAY_METHODS = ['Cash', 'UPI', 'Bank transfer', 'Card', 'Cheque'];
const money = (v) => Math.round((Number(v) || 0) * 100) / 100;
const num = (v) => String(v ?? '').replace(/[^\d.]/g, '');
const appLang = () => ((document.documentElement.lang || localStorage.getItem('appLanguage') || 'en').startsWith('ta') ? 'ta' : 'en');

/** What a booking adds up to: bill (rent − discount + extras), paid in, refunded, kept after cancelling. */
export const totalsOf = (b) => {
  const bill = money(b?.totalAmount) - money(b?.discount) + money(b?.extraAmount);
  const paid = money(b?.paid ?? money(b?.advance) + money(b?.rcdAmount));
  const refunded = money(b?.refundAmount);
  return { bill, paid, refunded, kept: Math.max(0, paid - refunded), refundable: Math.max(0, paid - refunded) };
};

// The owner's halls, fetched once per page visit, for receipts (name, address, phone) and the electricity unit price.
let hallsPromise = null;
const loadHalls = () => {
  if (!hallsPromise) hallsPromise = listMyMahals().then((r) => (r.ok ? r.data || [] : [])).catch(() => []);
  return hallsPromise;
};
export const useHall = (mahalId) => {
  const [hall, setHall] = useState(null);
  useEffect(() => {
    let live = true;
    loadHalls().then((list) => live && setHall(list.find((m) => m.id === mahalId) || null));
    return () => {
      live = false;
    };
  }, [mahalId]);
  return hall;
};
/** Call after saving hall settings so receipts and the final bill use the new values. */
export const forgetHalls = () => {
  hallsPromise = null;
};

/* ------------------------------------------------------------------ payments list */

export const PaymentsList = ({ booking, reloadKey }) => {
  const tx = useTx();
  const hall = useHall(booking.mahalId);
  const [data, setData] = useState(null);

  useEffect(() => {
    let live = true;
    listPayments(booking.id).then((r) => live && setData(r.ok ? r.data : { items: [], error: r.message }));
    return () => {
      live = false;
    };
  }, [booking.id, reloadKey]);

  if (!data) return <Skeleton variant="rounded" height={64} sx={{ mt: 1.5 }} />;
  if (data.error) return null;
  const items = data.items || [];
  if (!items.length && !(data.unlogged > 0)) return null;

  const print = (p) => {
    if (!printReceipt(p, booking, hall)) notify.error(tx('Allow pop-ups for this site to open the invoice.'));
  };
  const share = (p) => window.open(waLink(booking.primary_phone, hallMessage('receipt', { p, b: booking, hall }, appLang())), '_blank', 'noopener,noreferrer');

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="overline" color="text.secondary">{tx('Payments and receipts')}</Typography>
      <Stack spacing={0.75}>
        {data.unlogged > 0 && (
          <Stack direction="row" justifyContent="space-between" sx={{ px: 1.25, py: 0.75, borderRadius: 1.5, bgcolor: 'action.hover' }}>
            <Typography variant="body2" color="text.secondary">{tx('Paid earlier')}</Typography>
            <Typography variant="body2" fontWeight={700}>{rupees(data.unlogged)}</Typography>
          </Stack>
        )}
        <AnimatePresence initial={false}>
          {items.map((p, i) => {
            const refund = p.kind === 'Refund';
            return (
              <Stack
                key={p.id}
                component={motion.div}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ px: 1.25, py: 0.75, borderRadius: 1.5, border: 1, borderColor: refund ? 'error.light' : 'divider', bgcolor: refund ? 'rgba(239,68,68,0.05)' : 'transparent' }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} color={refund ? 'error.main' : 'text.primary'}>
                    {refund ? '− ' : ''}{rupees(p.amount)}
                    <Typography component="span" variant="caption" color="text.secondary"> · {tx(refund ? 'Refund' : 'Payment')}{p.payMethod ? ` · ${p.payMethod}` : ''}{p.online ? ` · ${tx('Online')}` : ''}</Typography>
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap display="block">
                    {p.receiptNo} · {fmtDate(p.date, true)}{p.note ? ` · ${p.note}` : ''}
                  </Typography>
                </Box>
                <Tooltip title={tx('Print receipt')}><IconButton size="small" onClick={() => print(p)} aria-label={tx('Print receipt')}><PrintOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title={tx('Send receipt on WhatsApp')}><IconButton size="small" color="success" onClick={() => share(p)} aria-label={tx('Send receipt on WhatsApp')}><WhatsAppIcon fontSize="small" /></IconButton></Tooltip>
              </Stack>
            );
          })}
        </AnimatePresence>
      </Stack>
    </Box>
  );
};

/* ------------------------------------------------------------------ cancel or decline, with refund */

export const CancelDialog = ({ open, booking, status, busy, onClose, onConfirm }) => {
  const tx = useTx();
  const [reason, setReason] = useState('');
  const [refund, setRefund] = useState('');
  const [method, setMethod] = useState('Cash');
  const t = totalsOf(booking);
  const decline = status === 'Rejected';

  useEffect(() => {
    if (open) {
      setReason('');
      setRefund('');
      setMethod('Cash');
    }
  }, [open]);

  const amount = money(refund);
  const tooMuch = amount > t.refundable;
  const keep = Math.max(0, t.refundable - amount);

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tx(decline ? 'Decline this request?' : 'Cancel this booking?')}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={2}
          label={tx(decline ? 'Reason, e.g. dates not free' : 'Reason for cancelling')}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          helperText={tx('The customer sees this when they check their booking.')}
          sx={{ mt: 1 }}
          inputProps={{ maxLength: 300 }}
        />
        {t.refundable > 0 && (
          <Box sx={{ mt: 2.5, p: 2, borderRadius: 2, border: 1, borderColor: 'divider' }}>
            <Typography fontWeight={700}>{tx('Money paid: {{amount}}', { amount: rupees(t.refundable) })}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{tx('Enter what you give back now. Leave it empty if you keep everything or will refund later.')}</Typography>
            <Stack direction="row" spacing={1.5}>
              <TextField
                label={tx('Refund now')}
                value={refund}
                onChange={(e) => setRefund(num(e.target.value))}
                error={tooMuch}
                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                inputProps={{ inputMode: 'decimal' }}
                sx={{ flex: 1 }}
              />
              <TextField select label={tx('Paid by')} value={method} onChange={(e) => setMethod(e.target.value)} sx={{ width: 140 }} disabled={!(amount > 0)}>
                {PAY_METHODS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </TextField>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip size="small" label={tx('Full refund')} onClick={() => setRefund(String(t.refundable))} variant="outlined" />
              <Chip size="small" label={tx('Half')} onClick={() => setRefund(String(money(t.refundable / 2)))} variant="outlined" />
              <Chip size="small" label={tx('No refund')} onClick={() => setRefund('')} variant="outlined" />
            </Stack>
            <Alert severity={tooMuch ? 'error' : 'info'} icon={false} sx={{ mt: 1.5 }}>
              {tooMuch ? tx('The refund cannot be more than what was paid.') : tx('The hall keeps {{amount}} as the cancellation charge.', { amount: rupees(keep) })}
            </Alert>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>{tx('Back')}</Button>
        <Button
          color="error"
          variant="contained"
          disabled={busy || reason.trim().length < 3 || tooMuch}
          onClick={() => onConfirm(reason.trim(), amount > 0 ? { amount, method } : undefined)}
        >
          {tx(decline ? 'Decline' : 'Cancel booking')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

/* ------------------------------------------------------------------ refund later */

export const RefundDialog = ({ open, booking, onClose, onDone }) => {
  const tx = useTx();
  const t = totalsOf(booking);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (open) {
      setAmount(t.refundable ? String(t.refundable) : '');
      setNote('');
      setErr('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const save = async () => {
    setBusy(true);
    const res = await recordRefund(booking.id, money(amount), method, note.trim());
    setBusy(false);
    if (res.ok) {
      notify.success(tx(res.message || 'Refund recorded.'));
      onDone(res.data);
    } else setErr(tx(res.message));
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tx('Record refund')}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{tx('Left to refund: {{amount}}', { amount: rupees(t.refundable) })}</Typography>
        <Stack spacing={2}>
          <TextField autoFocus label={tx('Amount refunded')} value={amount} onChange={(e) => setAmount(num(e.target.value))} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} inputProps={{ inputMode: 'decimal' }} />
          <TextField select label={tx('Paid by')} value={method} onChange={(e) => setMethod(e.target.value)}>
            {PAY_METHODS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
          <TextField label={tx('Note (optional)')} value={note} onChange={(e) => setNote(e.target.value)} inputProps={{ maxLength: 200 }} />
          {err && <Alert severity="error">{err}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>{tx('Close')}</Button>
        <Button variant="contained" color="error" disabled={busy || !(money(amount) > 0) || money(amount) > t.refundable} onClick={save}>{tx('Save')}</Button>
      </DialogActions>
    </Dialog>
  );
};

/* ------------------------------------------------------------------ final bill after the event */

const PRESETS = [
  { name: 'Electricity (EB)', meter: true },
  { name: 'Generator', qtyLabel: 'Hours' },
  { name: 'Extra hours', qtyLabel: 'Hours' },
  { name: 'Cleaning' },
  { name: 'Damage / breakage' },
  { name: 'Other' },
];
const blank = (name, meter, rate) => ({ key: Math.random().toString(36).slice(2), name, meter, qty: meter ? '' : '1', rate: rate ? String(rate) : '', meterFrom: '', meterTo: '', note: '' });
const lineQty = (l) => (l.meter ? Math.max(0, money(l.meterTo) - money(l.meterFrom)) : money(l.qty));
const lineAmount = (l) => money(lineQty(l) * money(l.rate));

export const ChargesDialog = ({ open, booking, onClose, onDone }) => {
  const tx = useTx();
  const hall = useHall(booking?.mahalId);
  const [lines, setLines] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open || !booking) return;
    setErr('');
    setLines(
      (booking.extraCharges || []).map((c) => ({
        key: Math.random().toString(36).slice(2),
        name: c.name,
        meter: c.meterFrom != null && c.meterTo != null,
        qty: c.qty != null ? String(c.qty) : '1',
        rate: c.rate != null ? String(c.rate) : '',
        meterFrom: c.meterFrom != null ? String(c.meterFrom) : '',
        meterTo: c.meterTo != null ? String(c.meterTo) : '',
        note: c.note || '',
      })),
    );
  }, [open, booking]);

  const total = useMemo(() => lines.reduce((s, l) => s + lineAmount(l), 0), [lines]);
  const set = (key, k) => (e) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, [k]: k === 'name' || k === 'note' ? e.target.value : num(e.target.value) } : l)));
  const add = (p) => setLines((ls) => [...ls, blank(p.name === 'Other' ? '' : tx(p.name), !!p.meter, p.meter ? hall?.ebUnitRate : null)]);
  const remove = (key) => setLines((ls) => ls.filter((l) => l.key !== key));

  const save = async () => {
    setBusy(true);
    setErr('');
    const res = await saveCharges(
      booking.id,
      lines.filter((l) => l.name.trim()).map((l) => ({
        name: l.name.trim(),
        qty: l.meter ? undefined : money(l.qty),
        rate: money(l.rate),
        meterFrom: l.meter ? money(l.meterFrom) : undefined,
        meterTo: l.meter ? money(l.meterTo) : undefined,
        note: l.note.trim() || undefined,
      })),
    );
    setBusy(false);
    if (res.ok) {
      notify.success(tx(res.message));
      onDone(res.data);
    } else setErr(tx(res.message));
  };

  const bill = totalsOf(booking).bill - money(booking?.extraAmount) + total;

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{tx('Final bill after the event')}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {tx('Add what is charged after the event: electricity by meter reading, generator, extra hours, cleaning or damage. It is added to the balance and the invoice.')}
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
          {PRESETS.map((p) => (
            <Chip key={p.name} icon={p.meter ? <ElectricBoltOutlinedIcon /> : <AddIcon />} label={tx(p.name)} onClick={() => add(p)} color={p.meter ? 'warning' : 'default'} variant="outlined" />
          ))}
        </Stack>

        <Stack spacing={1.5}>
          <AnimatePresence initial={false}>
            {lines.map((l) => (
              <Box key={l.key} component={motion.div} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} sx={{ p: 1.5, borderRadius: 2, border: 1, borderColor: l.meter ? 'warning.light' : 'divider' }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <TextField size="small" label={tx('Charge')} value={l.name} onChange={set(l.key, 'name')} sx={{ flex: 1 }} inputProps={{ maxLength: 60 }} />
                  <Typography fontWeight={800} sx={{ minWidth: 90, textAlign: 'right' }}>{rupees(lineAmount(l))}</Typography>
                  <IconButton size="small" onClick={() => remove(l.key)} aria-label={tx('Remove')}><DeleteOutlineIcon fontSize="small" /></IconButton>
                </Stack>
                <Stack direction="row" spacing={1} sx={{ mt: 1.25 }} flexWrap="wrap" useFlexGap>
                  {l.meter ? (
                    <>
                      <TextField size="small" label={tx('Opening reading')} value={l.meterFrom} onChange={set(l.key, 'meterFrom')} inputProps={{ inputMode: 'decimal' }} sx={{ width: 140 }} />
                      <TextField size="small" label={tx('Closing reading')} value={l.meterTo} onChange={set(l.key, 'meterTo')} inputProps={{ inputMode: 'decimal' }} sx={{ width: 140 }}
                        error={l.meterTo !== '' && l.meterFrom !== '' && money(l.meterTo) < money(l.meterFrom)} />
                      <TextField size="small" label={tx('₹ per unit')} value={l.rate} onChange={set(l.key, 'rate')} inputProps={{ inputMode: 'decimal' }} sx={{ width: 110 }} />
                      <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>{tx('{{n}} units', { n: lineQty(l) })}</Typography>
                    </>
                  ) : (
                    <>
                      <TextField size="small" label={tx('Qty')} value={l.qty} onChange={set(l.key, 'qty')} inputProps={{ inputMode: 'decimal' }} sx={{ width: 90 }} />
                      <TextField size="small" label={tx('Rate (₹)')} value={l.rate} onChange={set(l.key, 'rate')} inputProps={{ inputMode: 'decimal' }} sx={{ width: 130 }} />
                      <TextField size="small" label={tx('Note (optional)')} value={l.note} onChange={set(l.key, 'note')} inputProps={{ maxLength: 120 }} sx={{ flex: 1, minWidth: 140 }} />
                    </>
                  )}
                </Stack>
              </Box>
            ))}
          </AnimatePresence>
          {!lines.length && <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 2 }}>{tx('No extra charges. Tap a button above to add one.')}</Typography>}
        </Stack>

        <Stack direction="row" justifyContent="space-between" sx={{ mt: 2.5, p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
          <Box>
            <Typography variant="body2" color="text.secondary">{tx('Extra charges')}</Typography>
            <Typography fontWeight={800}>{rupees(total)}</Typography>
          </Box>
          <Box textAlign="right">
            <Typography variant="body2" color="text.secondary">{tx('New balance')}</Typography>
            <Typography fontWeight={800} color="warning.main">{rupees(Math.max(0, bill - totalsOf(booking).paid))}</Typography>
          </Box>
        </Stack>
        {!hall?.ebUnitRate && lines.some((l) => l.meter) && (
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>{tx('Tip: save your price per unit in My mahals → Billing so it fills in by itself.')}</Typography>
        )}
        {err && <Alert severity="error" sx={{ mt: 2 }}>{err}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={busy}>{tx('Close')}</Button>
        <Button variant="contained" onClick={save} disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>{tx('Save final bill')}</Button>
      </DialogActions>
    </Dialog>
  );
};
