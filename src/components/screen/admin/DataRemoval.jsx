import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Container, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
import { listDataRetention, removeAccountData } from '../../../api/dataRetention';
import { notify } from '../../ui';
import { useTx } from '../../../language/site';

const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/**
 * Super admin: DigiMoi accounts whose data-keeping period is over (6 months after their access ended; customers are
 * told 3 months). Nothing is removed until the super admin presses Remove for an account and types its mobile number.
 */
const DataRemoval = () => {
  const tx = useTx();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [pick, setPick] = useState(null);
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await listDataRetention();
    if (r.ok) setData(r.data);
    else {
      setError(tx(r.message));
      setData({ due: [], coming: [], history: [] });
    }
  }, [tx]);
  useEffect(() => { load(); }, [load]);

  const remove = async () => {
    setBusy(true);
    const r = await removeAccountData(pick.id, confirm.trim());
    setBusy(false);
    if (!r.ok) return notify.error(tx(r.message));
    notify.success(tx(r.message));
    setPick(null);
    setConfirm('');
    load();
    return undefined;
  };

  const table = (rows, canRemove) => (
    <Box sx={{ overflowX: 'auto' }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{tx('Account')}</TableCell>
            <TableCell>{tx('Access ended')}</TableCell>
            <TableCell>{tx('Told to renew by')}</TableCell>
            <TableCell>{tx('Can remove from')}</TableCell>
            <TableCell align="right">{tx('Functions')}</TableCell>
            <TableCell align="right">{tx('Entries')}</TableCell>
            <TableCell align="right">{tx('Helpers')}</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((a) => (
            <TableRow key={a.id}>
              <TableCell><b>{a.name}</b><br /><Typography variant="caption" color="text.secondary">{a.phone}</Typography></TableCell>
              <TableCell>{day(a.accessEnd)}</TableCell>
              <TableCell>{day(a.toldUntil)}</TableCell>
              <TableCell>{day(a.removeFrom)}</TableCell>
              <TableCell align="right">{a.functions}</TableCell>
              <TableCell align="right">{a.entries}</TableCell>
              <TableCell align="right">{a.helpers}</TableCell>
              <TableCell align="right">
                {canRemove && (
                  <Button size="small" color="error" variant="outlined" startIcon={<DeleteForeverOutlinedIcon />} onClick={() => { setPick(a); setConfirm(''); }}>
                    {tx('Remove data')}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800}>{tx('DigiMoi data removal')}</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {tx('Customers are told to renew within 3 months of the end date. Data is kept for 6 months; after that the account is listed here. Nothing is removed until you press Remove data. The login, payments and invoices always stay.')}
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!data ? <Skeleton height={240} /> : (
        <Stack spacing={3}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="h6" fontWeight={700}>{tx('Ready to remove')}</Typography>
                <Chip size="small" color={data.due.length ? 'error' : 'default'} label={data.due.length} />
              </Stack>
              {data.due.length ? table(data.due, true) : <Typography color="text.secondary">{tx('No account is past the 6-month period.')}</Typography>}
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="h6" fontWeight={700}>{tx('In the next 30 days')}</Typography>
                <Chip size="small" label={data.coming.length} />
              </Stack>
              {data.coming.length ? table(data.coming, false) : <Typography color="text.secondary">{tx('None.')}</Typography>}
            </CardContent>
          </Card>
          {data.history?.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>{tx('Removed')}</Typography>
                {data.history.map((h) => (
                  <Typography variant="body2" key={h.id} sx={{ py: 0.5 }}>
                    {day(h.removedDt)} · <b>{h.name}</b> ({h.phone}) · {h.summary} · {tx('by')} {h.removedBy}
                  </Typography>
                ))}
              </CardContent>
            </Card>
          )}
        </Stack>
      )}

      <Dialog open={!!pick} onClose={busy ? undefined : () => setPick(null)} maxWidth="xs" fullWidth>
        <DialogTitle>{tx('Remove this account’s DigiMoi data?')}</DialogTitle>
        <DialogContent>
          {pick && (
            <Stack spacing={1.5}>
              <Alert severity="error">
                {tx('{{f}} functions, {{e}} entries and {{h}} helper logins of {{name}} will be deleted for good. This cannot be undone.', { f: pick.functions, e: pick.entries, h: pick.helpers, name: pick.name })}
              </Alert>
              <TextField
                label={tx('Type the mobile number {{phone}} to confirm', { phone: pick.phone })}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                inputProps={{ inputMode: 'numeric' }}
                autoFocus
                fullWidth
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPick(null)} disabled={busy}>{tx('Cancel')}</Button>
          <Button color="error" variant="contained" disabled={busy || confirm.trim() !== pick?.phone} onClick={remove}>{tx('Remove data')}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DataRemoval;
