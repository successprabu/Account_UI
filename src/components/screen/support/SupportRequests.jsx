import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  MenuItem,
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
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import { EmptyState, StatusChip, notify } from '../../ui';
import { STATUS_TONE, SUPPORT_STATUSES, fmtDate, getSupportRequest, listSupportRequests, updateSupportRequest } from '../../../api/support';

const TABS = [...SUPPORT_STATUSES, { id: 0, name: 'All' }];

const waDigits = (phone) => {
  const d = (phone || '').replace(/\D/g, '');
  return d.length === 10 ? `91${d}` : d;
};

/** Side panel: the request, who raised it, and the status + reply form. */
const RequestDetail = ({ id, onClose, onChanged }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [r, setR] = useState(null);
  const [statusId, setStatusId] = useState(1);
  const [reply, setReply] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await getSupportRequest(id);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setR(res.data);
    setStatusId(res.data?.statusId || 1);
    setReply(res.data?.reply || '');
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    const res = await updateSupportRequest(id, statusId, reply.trim());
    setSaving(false);
    if (res.ok) {
      notify.success(res.message || 'Saved');
      await load();
      onChanged();
    } else {
      notify.error(res.message);
    }
  };

  const callOn = r?.contactNumber || r?.accountPhone;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2.5, py: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h5" component="h2" noWrap>
            {r ? r.title : 'Support request'}
          </Typography>
          {r && (
            <Typography variant="caption" color="text.secondary">
              #{r.id} · {r.product} · {r.type} · {fmtDate(r.createdDt)}
            </Typography>
          )}
        </Box>
        {r && <StatusChip label={r.status} tone={STATUS_TONE[r.status]} />}
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
        {loading && !r && (
          <Stack spacing={1.5}>
            <Skeleton height={28} />
            <Skeleton variant="rounded" height={140} />
          </Stack>
        )}
        {error && <Alert severity="error">{error}</Alert>}
        {r && (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="subtitle2">{r.accountName}</Typography>
              <Typography variant="caption" color="text.secondary">
                Raised by {r.createdBy || r.accountName} · account phone {r.accountPhone}
              </Typography>
            </Box>
            {callOn && (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button size="small" variant="outlined" color="inherit" startIcon={<PhoneOutlinedIcon />} href={`tel:${callOn.replace(/\s/g, '')}`}>
                  {callOn}
                </Button>
                <Button size="small" variant="outlined" color="success" startIcon={<WhatsAppIcon />} href={`https://wa.me/${waDigits(callOn)}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </Button>
              </Stack>
            )}
            <Card variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
              <Typography variant="caption" color="text.secondary">
                Problem
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>{r.description}</Typography>
            </Card>
            {(r.attendDt || r.updatedBy) && (
              <Typography variant="caption" color="text.secondary">
                {r.attendDt ? `Picked up ${fmtDate(r.attendDt)}` : ''}
                {r.updatedBy ? ` · last change by ${r.updatedBy}, ${fmtDate(r.updatedDt)}` : ''}
              </Typography>
            )}
          </Stack>
        )}
      </Box>

      {r && (
        <Box sx={{ p: 2.5, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Stack spacing={1.5}>
            <TextField select size="small" label="Status" value={statusId} onChange={(e) => setStatusId(Number(e.target.value))} sx={{ maxWidth: 220 }}>
              {SUPPORT_STATUSES.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              multiline
              minRows={3}
              maxRows={8}
              label="Reply to the customer"
              placeholder="The customer sees this on their Help & support page"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              inputProps={{ maxLength: 4000 }}
            />
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="caption" color="text.secondary">
                App users also get a notification.
              </Typography>
              <Button variant="contained" onClick={save} disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveOutlinedIcon />}>
                Save
              </Button>
            </Stack>
          </Stack>
        </Box>
      )}
    </Box>
  );
};

/** Super-admin inbox for support requests raised from the app. */
const SupportRequests = () => {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up('md'));
  const [tab, setTab] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [data, setData] = useState({ items: [], total: 0, counts: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const timer = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await listSupportRequests({ statusId: tab || undefined, search: query, page: page + 1, pageSize });
    setLoading(false);
    if (res.ok) {
      setError('');
      setData({ items: res.data?.items || [], total: res.data?.total || 0, counts: res.data?.counts || {} });
    } else {
      setError(res.message);
    }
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

  const total = useMemo(() => Object.values(data.counts || {}).reduce((a, b) => a + b, 0), [data.counts]);
  const countFor = (t) => (t.id === 0 ? total : data.counts?.[t.name] || 0);

  return (
    <Box sx={{ py: { xs: 2.5, md: 3 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ mb: 2.5 }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 22, md: 26 } }}>
            Support requests
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Requests customers raise from Help &amp; support in the app. Change the status and reply here.
          </Typography>
        </Box>
        <Button variant="outlined" color="inherit" size="small" startIcon={<RefreshIcon />} onClick={load} disabled={loading}>
          Refresh
        </Button>
      </Stack>

      <Card>
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} spacing={1.5} sx={{ px: 2, pt: 1, pb: { xs: 2, md: 1 }, borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tab}
            onChange={(_, v) => {
              setTab(v);
              setPage(0);
            }}
            variant="scrollable"
            allowScrollButtonsMobile
            sx={{ flex: 1, minHeight: 44 }}
          >
            {TABS.map((t) => (
              <Tab
                key={t.id}
                value={t.id}
                sx={{ minHeight: 44 }}
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <span>{t.name}</span>
                    <Badge color={t.id === 1 && countFor(t) > 0 ? 'primary' : 'default'} badgeContent={countFor(t)} max={999} showZero sx={{ '& .MuiBadge-badge': { position: 'static', transform: 'none' } }} />
                  </Stack>
                }
              />
            ))}
          </Tabs>
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search #id, name, phone or text"
            sx={{ maxWidth: { md: 320 } }}
            inputProps={{ 'aria-label': 'Search support requests' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </Stack>

        {error && (
          <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={load}>Retry</Button>}>
            {error}
          </Alert>
        )}

        <TableContainer sx={{ border: 0, borderRadius: 0 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Customer</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Product · type</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Raised</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && data.items.length === 0 &&
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    {Array.from({ length: 5 }).map((__, j) => (
                      <TableCell key={j} sx={j === 1 ? { display: { xs: 'none', md: 'table-cell' } } : undefined}>
                        <Skeleton />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              {data.items.map((r) => (
                <TableRow key={r.id} hover onClick={() => setOpenId(r.id)} sx={{ cursor: 'pointer', '& td': { fontWeight: r.statusId === 1 ? 600 : 400 } }}>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Typography variant="body2" fontWeight="inherit">
                      {r.accountName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={400}>
                      {r.contactNumber}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, whiteSpace: 'nowrap' }}>
                    {r.product} · {r.type}
                  </TableCell>
                  <TableCell sx={{ maxWidth: 380 }}>
                    <Typography variant="body2" fontWeight="inherit" noWrap>
                      #{r.id} {r.title}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtDate(r.createdDt)}</TableCell>
                  <TableCell>
                    <StatusChip label={r.status} tone={STATUS_TONE[r.status]} />
                  </TableCell>
                </TableRow>
              ))}
              {!loading && !error && data.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} sx={{ border: 0 }}>
                    <EmptyState
                      compact
                      icon={<SupportAgentOutlinedIcon />}
                      title={query ? 'No matching requests' : tab === 1 ? 'No open requests' : 'Nothing here yet'}
                      description={query ? 'Try a different search.' : 'Requests from Help & support in the app will appear here.'}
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
          onRowsPerPageChange={(e) => {
            setPageSize(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 20, 50]}
        />
      </Card>

      <Drawer anchor="right" open={openId != null} onClose={() => setOpenId(null)} PaperProps={{ sx: { width: wide ? 520 : '100%' } }}>
        {openId != null && <RequestDetail id={openId} onClose={() => setOpenId(null)} onChanged={load} />}
      </Drawer>
    </Box>
  );
};

export default SupportRequests;
