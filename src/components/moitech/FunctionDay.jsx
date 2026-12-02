import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Alert, Box, Button, Collapse, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, ToggleButton, ToggleButtonGroup,
  Tooltip, Typography,
} from '@mui/material';
import CloudOffOutlinedIcon from '@mui/icons-material/CloudOffOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import { useTx } from '../../language/site';
import { rupees } from './shared';
import { discard, useOfflineQueue } from './offlineQueue';

/**
 * DigiMoi on the function day: which side is collecting (bride / groom), the duplicate warning,
 * entries waiting to be sent when there is no internet, and counting the notes at handover.
 */

/** The function's two side names, or [] when it has one counter. */
export const sidesOf = (fn) => (fn?.sideNames ? fn.sideNames.split('|').map((s) => s.trim()).filter(Boolean).slice(0, 2) : []);

/** The side this counter collects for, remembered per function on this device (a helper usually stays on one side). */
export const useSide = (fn) => {
  const sides = useMemo(() => sidesOf(fn), [fn]);
  const key = fn?.id ? `moiSide:${fn.id}` : null;
  const [side, setSide] = useState('');
  useEffect(() => {
    if (!key) return;
    const saved = localStorage.getItem(key) || '';
    setSide(sides.includes(saved) ? saved : '');
  }, [key, sides]);
  const pick = (s) => {
    setSide(s);
    if (key) localStorage.setItem(key, s);
  };
  return { sides, side, setSide: pick };
};

export const SidePicker = ({ sides, value, onChange, error }) => {
  const tx = useTx();
  if (!sides.length) return null;
  return (
    <Box>
      <Typography variant="caption" color={error ? 'error' : 'text.secondary'} sx={{ fontWeight: 600 }}>
        {tx('Collecting for')}
      </Typography>
      <ToggleButtonGroup exclusive fullWidth value={value || null} onChange={(_, v) => v && onChange(v)} sx={{ mt: 0.5 }} color="primary">
        {sides.map((s, i) => (
          <ToggleButton key={s} value={s} sx={{ py: 1.1, fontWeight: 700, borderColor: error ? 'error.main' : undefined }}>
            {i === 0 ? '💐 ' : '🤵 '}{s}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {error && <Typography variant="caption" color="error">{tx('Choose which side this moi is for.')}</Typography>}
    </Box>
  );
};

/** The server sends times in UTC without a zone mark; read them as UTC so they show in local time. */
const time = (d) => {
  if (!d) return '';
  const s = String(d);
  const at = new Date(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
  return at.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
};

export const DuplicateDialog = ({ dup, onCancel, onSaveAnyway }) => {
  const tx = useTx();
  return (
    <Dialog open={!!dup} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <ContentCopyOutlinedIcon color="warning" /> {tx('Already entered?')}
      </DialogTitle>
      <DialogContent>
        <Typography>{tx('The same name, village and amount is already in this function:')}</Typography>
        {dup && (
          <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
            <Typography fontWeight={700}>{[dup.initial, dup.name].filter(Boolean).join('. ')} · {dup.villageName}</Typography>
            <Typography variant="h6" fontWeight={800}>{rupees(dup.amount)}</Typography>
            <Typography variant="body2" color="text.secondary">
              {tx('Entered at {{time}}', { time: time(dup.createdDt) })}{dup.createdByName ? ` · ${dup.createdByName}` : ''}{dup.side ? ` · ${dup.side}` : ''}
            </Typography>
          </Box>
        )}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{tx('Save again only if this person really gave moi twice.')}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onSaveAnyway} color="warning">{tx('Save again')}</Button>
        <Button variant="contained" onClick={onCancel} autoFocus>{tx('Do not save')}</Button>
      </DialogActions>
    </Dialog>
  );
};

/** Entries saved on this device while offline: how many are waiting, send now, and any the server refused. */
export const OfflineBanner = () => {
  const tx = useTx();
  const { items, count, busy, syncNow } = useOfflineQueue();
  const [open, setOpen] = useState(false);
  const failed = items.filter((i) => i.error);
  const total = items.reduce((s, i) => s + (Number(i.payload.amount) || 0), 0);

  return (
    <AnimatePresence>
      {count > 0 && (
        <Box component={motion.div} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} sx={{ mb: 2.5 }}>
          <Alert
            severity={failed.length ? 'error' : 'warning'}
            icon={<CloudOffOutlinedIcon />}
            action={
              <Stack direction="row" spacing={1}>
                <Button color="inherit" size="small" onClick={() => setOpen((v) => !v)}>{tx(open ? 'Hide' : 'Show')}</Button>
                <Button color="inherit" size="small" variant="outlined" startIcon={<CloudUploadOutlinedIcon />} disabled={busy} onClick={() => void syncNow()}>
                  {tx(busy ? 'Sending…' : 'Send now')}
                </Button>
              </Stack>
            }
          >
            <b>{tx('{{n}} entries saved on this device ({{amount}})', { n: count, amount: rupees(total) })}</b>
            <div>{tx('No internet. They are sent automatically when the connection is back. Do not clear this browser.')}</div>
          </Alert>
          <Collapse in={open}>
            <Stack spacing={0.75} sx={{ mt: 1 }}>
              {items.map((i) => (
                <Stack key={i.payload.clientRef} direction="row" alignItems="center" spacing={1} sx={{ px: 1.5, py: 0.75, borderRadius: 1.5, border: 1, borderColor: i.error ? 'error.light' : 'divider' }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {[i.payload.initial, i.payload.name].filter(Boolean).join('. ')} · {i.payload.villageName} · {rupees(i.payload.amount)}
                    </Typography>
                    <Typography variant="caption" color={i.error ? 'error' : 'text.secondary'}>{i.error ? tx(i.error) : `${tx('Saved at')} ${time(i.savedAt)}`}</Typography>
                  </Box>
                  {i.error && (
                    <Tooltip title={tx('Remove')}>
                      <IconButton size="small" onClick={() => discard(i.payload.clientRef)} aria-label={tx('Remove')}><DeleteOutlineIcon fontSize="small" /></IconButton>
                    </Tooltip>
                  )}
                </Stack>
              ))}
              {failed.length > 0 && <Typography variant="caption" color="text.secondary">{tx('Entries the server refused stay here so you can fix them by hand, then remove them.')}</Typography>}
            </Stack>
          </Collapse>
        </Box>
      )}
    </AnimatePresence>
  );
};

/** Moi per side (bride / groom) on the dashboard, with each side's share of the total. */
export const SideTotals = ({ bySide }) => {
  const tx = useTx();
  if (!bySide?.length) return null;
  const all = bySide.reduce((s, x) => s + (Number(x.amount) || 0), 0) || 1;
  const colors = ['#ec4899', '#6366f1', '#94a3b8'];
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="overline" color="text.secondary">{tx('Moi by side')}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: `repeat(${Math.min(bySide.length, 3)}, 1fr)` }, gap: 2, mt: 0.5 }}>
        {bySide.map((x, i) => (
          <Box key={x.side} component={motion.div} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            sx={{ p: 2, borderRadius: 3, border: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography fontWeight={700} sx={{ color: colors[i] || colors[2] }}>{x.side === 'Not marked' ? tx('Not marked') : x.side}</Typography>
            <Typography variant="h5" fontWeight={800}>{rupees(x.amount)}</Typography>
            <Typography variant="body2" color="text.secondary">{tx('{{n}} entries', { n: x.count })}</Typography>
            <Box sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: 'action.hover', overflow: 'hidden' }}>
              <Box component={motion.div} initial={{ width: 0 }} animate={{ width: `${(Number(x.amount) / all) * 100}%` }} transition={{ duration: 0.8 }} sx={{ height: '100%', bgcolor: colors[i] || colors[2] }} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

/* ------------------------------------------------------------------ counting notes at handover */

export const NOTES = [500, 200, 100, 50, 20, 10];
export const countTotal = (c) => NOTES.reduce((s, n) => s + n * (Number(c?.[n]) || 0), 0) + (Number(c?.coins) || 0);

/** Notes counted at handover: ₹500 × n … plus coins; the total goes into the handover amount. */
export const CashCount = ({ value, onChange, expected }) => {
  const tx = useTx();
  const total = countTotal(value);
  const diff = total - (expected || 0);
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value.replace(/\D/g, '').slice(0, 5) });

  return (
    <Box sx={{ p: 2, borderRadius: 2, border: 1, borderColor: 'divider' }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
        <CalculateOutlinedIcon color="primary" />
        <Typography fontWeight={700}>{tx('Count the notes')}</Typography>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' }, gap: 1.25 }}>
        {NOTES.map((n) => (
          <TextField
            key={n}
            size="small"
            label={`₹${n} ×`}
            value={value?.[n] ?? ''}
            onChange={set(n)}
            inputProps={{ inputMode: 'numeric' }}
            helperText={Number(value?.[n]) ? rupees(n * Number(value[n])) : ' '}
          />
        ))}
        <TextField size="small" label={tx('Coins (₹)')} value={value?.coins ?? ''} onChange={set('coins')} inputProps={{ inputMode: 'numeric' }} helperText=" " />
      </Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1, p: 1.25, borderRadius: 1.5, bgcolor: diff === 0 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.12)' }}>
        <Box>
          <Typography variant="caption" color="text.secondary">{tx('Counted')}</Typography>
          <Typography fontWeight={800}>{rupees(total)}</Typography>
        </Box>
        {expected != null && total > 0 && (
          <Typography fontWeight={700} color={diff === 0 ? 'success.main' : 'warning.dark'}>
            {diff === 0 ? `✓ ${tx('Matches')}` : diff < 0 ? tx('Short by {{amount}}', { amount: rupees(-diff) }) : tx('Extra {{amount}}', { amount: rupees(diff) })}
          </Typography>
        )}
      </Stack>
    </Box>
  );
};
