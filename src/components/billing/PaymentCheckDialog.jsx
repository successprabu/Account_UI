import { useState } from 'react';
import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { recheckPayment } from '../../api/autoPay';

/** Super admin: paste a Razorpay payment id to see what happened to it, and switch its plan on if it was missed. */
const PaymentCheckDialog = ({ open, onClose }) => {
  const [id, setId] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const check = async () => {
    setBusy(true);
    setResult(null);
    const r = await recheckPayment(id.trim());
    setBusy(false);
    setResult({ ok: r.ok, lines: r.data?.steps || [r.message] });
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Check a payment</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Paste the Razorpay payment id (it starts with pay_). If the money was taken but the plan did not switch on, it is switched on now.
        </Typography>
        <TextField fullWidth autoFocus label="Payment id" placeholder="pay_…" value={id} onChange={(e) => setId(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && id.trim() && check()} />
        {result && (
          <Alert severity={result.ok ? 'success' : 'warning'} sx={{ mt: 2, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {result.lines.join('\n')}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>Close</Button>
        <Button variant="contained" onClick={check} disabled={busy || !id.trim()} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>
          Check
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentCheckDialog;
