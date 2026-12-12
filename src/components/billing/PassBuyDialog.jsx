import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  Radio, RadioGroup, Stack, Typography,
} from '@mui/material';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import { useTx } from '../../language/site';
import { buyFunctionPass, getMoiPlans } from '../../api/moiPlus';
import { notify } from '../ui';
import { MOI_PRICES, PASS_TERMS } from './moiPlans';

const showDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/**
 * Buy the ₹299 one-function pass: choose the function, read how the pass works, tick that you agree, then pay with
 * Razorpay. functionId preselects a function (from the limit message or the function list). onDone(true) after a pass
 * switches on.
 */
const PassBuyDialog = ({ open, functionId = 0, onClose, onDone }) => {
  const tx = useTx();
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [pick, setPick] = useState(0);
  const [agree, setAgree] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAgree(false);
    setError('');
    setInfo(null);
    getMoiPlans().then((r) => {
      if (!r.ok) { setError(r.message); return; }
      setInfo(r.data);
      const can = (r.data?.functions || []).filter((f) => !f.passActive);
      setPick(can.some((f) => f.id === functionId) ? functionId : can[0]?.id || 0);
    });
  }, [open, functionId]);

  const fns = (info?.functions || []).filter((f) => !f.passActive);
  const chosen = fns.find((f) => f.id === pick);
  const price = info?.prices?.pass || MOI_PRICES.pass;

  const pay = async () => {
    setPaying(true);
    const r = await buyFunctionPass(pick, true);
    setPaying(false);
    if (r.ok) {
      notify.success(tx(r.message || 'Pass is active for this function. You can keep adding entries.'));
      onDone?.(true);
      onClose?.();
    } else if (!r.cancelled) notify.error(tx(r.message || 'Payment could not start. Please try again.'));
  };

  return (
    <Dialog open={!!open} onClose={paying ? undefined : onClose} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <ConfirmationNumberOutlinedIcon color="primary" />
        {tx('Function Pass')} · ₹{price}
      </DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error">{tx(error)}</Alert>}
        {!info && !error && <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>}
        {info && info.active && (
          <Alert severity="success">{tx('Your plan already covers all your functions. No pass is needed.')}</Alert>
        )}
        {info && !info.active && !info.owner && (
          <Alert severity="info">{tx('Only the account owner can buy a pass.')}</Alert>
        )}
        {info && !info.active && info.owner && fns.length === 0 && (
          <Alert severity="info" action={<Button color="inherit" size="small" component={RouterLink} to="/function" onClick={onClose}>{tx('Add function')}</Button>}>
            {tx('Add your function first, then buy the pass for it.')}
          </Alert>
        )}
        {info && !info.active && info.owner && info.passAvailable === false && (
          <Alert severity="warning" action={<Button color="inherit" size="small" component={RouterLink} to="/checkout?product=moitech" onClick={onClose}>{tx('Choose a plan')}</Button>}>
            {tx('The pass covers the first 97 days from registration, and they have passed for this account. Pay ₹149 a month or choose a yearly plan.')}
          </Alert>
        )}
        {info && !info.active && info.owner && info.passAvailable !== false && fns.length > 0 && (
          <Stack spacing={2}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>{tx('Which function is the pass for?')}</Typography>
              <RadioGroup value={pick} onChange={(e) => setPick(Number(e.target.value))}>
                {fns.map((f) => (
                  <FormControlLabel
                    key={f.id}
                    value={f.id}
                    control={<Radio />}
                    label={(
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{f.functionName}</Typography>
                        <Typography variant="caption" color="text.secondary">{showDate(f.functionDate)}{f.trial ? ` · ${tx('Free trial function')}` : ''}</Typography>
                      </Box>
                    )}
                  />
                ))}
              </RadioGroup>
              {chosen && (
                <Alert severity="info" icon={false} sx={{ mt: 1 }}>
                  {tx('The pass keeps DigiMoi open until {{date}} (97 days from your registration). After that: ₹149 a month or a yearly plan.', { date: showDate(chosen.passEnds) })}
                </Alert>
              )}
            </Box>
            <Box>
              <Typography variant="subtitle2" gutterBottom>{tx('How the ₹299 Function Pass works')}</Typography>
              <Box component="ol" sx={{ m: 0, pl: 2.5, '& li': { mb: 0.75 } }}>
                {PASS_TERMS.map((x) => (
                  <Typography component="li" variant="body2" key={x}>{tx(x)}</Typography>
                ))}
              </Box>
            </Box>
            <FormControlLabel
              control={<Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} />}
              label={<Typography variant="body2" fontWeight={600}>{tx('I have read how the pass works and I agree.')}</Typography>}
            />
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={paying}>{tx('Close')}</Button>
        {info && !info.active && info.owner && info.passAvailable !== false && fns.length > 0 && (
          <Button variant="contained" disabled={!agree || !pick || paying} onClick={pay} startIcon={paying ? <CircularProgress size={16} color="inherit" /> : null}>
            {tx('Pay ₹{{n}}', { n: price })}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default PassBuyDialog;
