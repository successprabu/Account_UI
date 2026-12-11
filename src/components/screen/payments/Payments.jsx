import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { EmptyState, StatusChip, notify } from '../../ui';
import { adminActivatePlan, listPaymentOrders, scanPayments } from '../../../api/autoPay';

// Order status on the server → tab and label.
const TABS = [
  { id: 'Captured', label: 'Needs attention' },
  { id: 'Created', label: 'Started' },
  { id: 'Paid', label: 'Success' },
  { id: 'Failed', label: 'Failed' },
  { id: '', label: 'All' },
];
const STATUS = {
  Captured: { label: 'Paid, plan not on', tone: 'error' },
  Created: { label: 'Started', tone: 'info' },
  Paid: { label: 'Success', tone: 'success' },
  Failed: { label: 'Failed', tone: 'warning' },
  Cancelled: { label: 'Cancelled', tone: 'neutral' },
};

const parseUtc = (v) => (v ? new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? v : `${v}Z`) : null);
const when = (v) => parseUtc(v)?.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) || '';
const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

/** Switch the plan on for one order: checks Razorpay first; "Activate anyway" with a note when paid another way. */
const ActivateDialog = ({ order, onClose, onDone }) => {
  const [busy, setBusy] = useState(false);
  const [needForce, setNeedForce] = useState(false);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setNeedForce(false);
    setNote('');
    setMessage('');
  }, [order]);

  if (!order) return null;
  const run = async (force) => {
    setBusy(true);
    setMessage('');
    const r = await adminActivatePlan(order.orderId, force, note);
    setBusy(false);
    if (r.ok) {
      notify.success(r.message || 'Plan switched on');
      onDone();
      return;
    }
    if (r.data?.needForce) setNeedForce(true);
    setMessage(r.message);
  };

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Switch the plan on</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={0.75} sx={{ mb: 2 }}>
          <Typography><b>{order.customerName || order.primary_phone}</b> · {order.primary_phone}</Typography>
          <Typography color="text.secondary">
            {order.product} {cap(order.plan)} · {cap(order.billingCycle)} · {inr(order.amount)}
          </Typography>
          <Typography variant="body2" color="text.secondary">Order {order.orderId}{order.paymentId ? ` · Payment ${order.paymentId}` : ''}</Typography>
          {order.failReason && <Typography variant="body2" color="warning.dark">{order.failReason}</Typography>}
        </Stack>
        <Typography variant="body2" sx={{ mb: needForce ? 2 : 0 }}>
          We check Razorpay first. If the money was taken, the plan is switched on for one {order.billingCycle === 'yearly' ? 'year' : 'month'} from today.
        </Typography>
        {needForce && (
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="How did the customer pay? *"
            placeholder="e.g. UPI to our account, reference 412345678901"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            helperText="Saved with the order, so you can see later why it was switched on."
          />
        )}
        {message && <Alert severity="warning" sx={{ mt: 2, wordBreak: 'break-word' }}>{message}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        {needForce ? (
          <Button variant="contained" color="warning" disabled={busy || note.trim().length < 3} onClick={() => run(true)} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>
            Activate anyway
          </Button>
        ) : (
          <Button variant="contained" disabled={busy} onClick={() => run(false)} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>
            Check and switch on
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

/** Super admin: every plan payment (started, success, failed, cancelled) and the ones that need attention. */
const Payments = () => {
  const [tab, setTab] = useState('Captured');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [data, setData] = useState({ items: [], total: 0, counts: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [activating, setActivating] = useState(null);
  const timer = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await listPaymentOrders({ status: tab, search: query, page: page + 1, pageSize });
    setLoading(false);
    if (r.ok) {
      setError('');
      setData({ items: r.data?.items || [], total: r.data?.total || 0, counts: r.data?.counts || {} });
    } else setError(r.message);
  }, [tab, query, page, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setQuery(search.trim());
      setPage(0);
    }, 350);
    return () => clearTimeout(timer.current);
  }, [search]);

  const scan = async () => {
    setScanning(true);
    const r = await scanPayments();
    setScanning(false);
    if (r.ok) {
      notify.success(r.message);
      if (r.data?.found) setTab('Captured');
      load();
    } else notify.error(r.message);
  };

  const c = data.counts || {};
  const countFor = (id) => (id === '' ? Object.values(c).reduce((a, b) => a + b, 0) : id === 'Failed' ? (c.Failed || 0) + (c.Cancelled || 0) : c[id] || 0);

  return (
    <Box sx={{ py: { xs: 2.5, md: 3 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ mb: 2.5 }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 22, md: 26 } }}>
            Payments
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Every plan payment: started, success, failed or cancelled. "Needs attention" = money taken but the plan is not on.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Ask Razorpay about unpaid orders of the last 30 days">
            <span>
              <Button variant="outlined" size="small" startIcon={scanning ? <CircularProgress size={14} /> : <TravelExploreIcon />} onClick={scan} disabled={scanning}>
                Check with Razorpay
              </Button>
            </span>
          </Tooltip>
          <Button variant="outlined" color="inherit" size="small" startIcon={<RefreshIcon />} onClick={load} disabled={loading}>
            Refresh
          </Button>
        </Stack>
      </Stack>

      {countFor('Captured') > 0 && tab !== 'Captured' && (
        <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={() => { setTab('Captured'); setPage(0); }}>Show</Button>}>
          {countFor('Captured')} payment(s) were received but the plan is not on.
        </Alert>
      )}

      <Card>
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} spacing={1.5} sx={{ px: 2, pt: 1, pb: { xs: 2, md: 1 }, borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(0); }} variant="scrollable" allowScrollButtonsMobile sx={{ flex: 1, minHeight: 44 }}>
            {TABS.map((t) => (
              <Tab
                key={t.id || 'all'}
                value={t.id}
                sx={{ minHeight: 44 }}
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <span>{t.label}</span>
                    <Badge color={t.id === 'Captured' && countFor(t.id) > 0 ? 'error' : 'default'} badgeContent={countFor(t.id)} max={9999} showZero sx={{ '& .MuiBadge-badge': { position: 'static', transform: 'none' } }} />
                  </Stack>
                }
              />
            ))}
          </Tabs>
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search phone, name, order or payment id"
            sx={{ maxWidth: { md: 320 } }}
            inputProps={{ 'aria-label': 'Search payments' }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          />
        </Stack>

        {error && <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>}

        <TableContainer sx={{ border: 0, borderRadius: 0 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Plan</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && data.items.length === 0 &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    {Array.from({ length: 6 }).map((__, j) => <TableCell key={j}><Skeleton /></TableCell>)}
                  </TableRow>
                ))}
              {data.items.map((o) => {
                const st = STATUS[o.status] || { label: o.status, tone: 'neutral' };
                return (
                  <TableRow key={o.orderId} hover sx={{ '& td': { verticalAlign: 'top' } }}>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{when(o.createdDt)}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{o.customerName || '—'}</Typography>
                      <Typography variant="caption" color="text.secondary">{o.primary_phone}</Typography>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, whiteSpace: 'nowrap' }}>
                      {o.product} {cap(o.plan)} · {cap(o.billingCycle)}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap', fontWeight: 700 }}>{inr(o.amount)}</TableCell>
                    <TableCell sx={{ maxWidth: 320 }}>
                      <StatusChip label={st.label} tone={st.tone} />
                      {o.failReason && (
                        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.5, wordBreak: 'break-word' }}>
                          {o.failReason}
                        </Typography>
                      )}
                      {o.paymentId && <Typography variant="caption" color="text.secondary" component="p">{o.paymentId}</Typography>}
                    </TableCell>
                    <TableCell align="right">
                      {o.status !== 'Paid' && (
                        <Button size="small" variant={o.status === 'Captured' ? 'contained' : 'text'} color={o.status === 'Captured' ? 'error' : 'primary'} onClick={() => setActivating(o)}>
                          Switch plan on
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {!loading && !error && data.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} sx={{ border: 0 }}>
                    <EmptyState
                      compact
                      icon={<PaymentsOutlinedIcon />}
                      title={tab === 'Captured' ? 'Nothing needs attention' : 'No payments here'}
                      description={tab === 'Captured' ? 'Use Check with Razorpay to look for missed payments.' : 'Payments appear here as customers pay.'}
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <Divider />
        <TablePagination
          component="div"
          count={data.total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(e) => { setPageSize(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[25, 50, 100]}
        />
      </Card>

      <ActivateDialog order={activating} onClose={() => setActivating(null)} onDone={() => { setActivating(null); load(); }} />
    </Box>
  );
};

export default Payments;
