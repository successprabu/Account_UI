import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Alert, Box, Button, Card, Chip, Container, Dialog, DialogContent, DialogTitle, Grid, IconButton, LinearProgress, Skeleton, Stack, Tab, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, Typography,
} from '@mui/material';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from 'recharts';
import CloseIcon from '@mui/icons-material/Close';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { getConCosts, getConHistory, getConParties, getConPartyLedger, getConProjects } from '../../../api/construction';
import { exportExcel } from '../../moitech/reportExport';
import { rupees } from '../../mahal/shared';
import { useTx } from '../../../language/site';

const ORANGE = '#ea580c';
const PARTS = [
  { key: 'labour', label: 'Labour', color: ORANGE },
  { key: 'materials', label: 'Materials', color: '#475569' },
  { key: 'subcontract', label: 'Subcontractors', color: '#7c3aed' },
  { key: 'expenses', label: 'Other expenses', color: '#0ea5e9' },
];
const pctColor = (p) => (p == null ? 'default' : p >= 100 ? 'error' : p >= 80 ? 'warning' : 'success');
const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const when = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const Tile = ({ label, value, color, index }) => (
  <Card component={motion.div} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
    sx={{ p: 2, height: '100%', borderTop: 3, borderColor: color }}>
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography variant="h5" fontWeight={800} sx={{ mt: 0.5, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
  </Card>
);

/**
 * Construction owner on the website: every site's spending against its budget, what is owed to subcontractors and
 * suppliers, today's site numbers and who changed what, with Excel downloads. Entries are made in the Android app.
 */
const ConstructionDashboard = () => {
  const tx = useTx();
  const [tab, setTab] = useState('sites');
  const [projects, setProjects] = useState(null);
  const [costs, setCosts] = useState(null);
  const [error, setError] = useState('');
  const [site, setSite] = useState(null); // one site's cost detail
  const [partyType, setPartyType] = useState('Subcontractor');
  const [parties, setParties] = useState(null);
  const [ledger, setLedger] = useState(null);
  const [history, setHistory] = useState(null);

  const load = useCallback(async () => {
    setError('');
    const [p, c] = await Promise.all([getConProjects(), getConCosts()]);
    if (!p.ok || !c.ok) setError((!p.ok ? p.message : c.message) || tx('Could not load. Please try again.'));
    setProjects(p.ok ? p.data : { projects: [], totals: {} });
    setCosts(c.ok ? c.data : { sites: [], totals: {} });
  }, [tx]);
  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (tab !== 'dues') return;
    setParties(null);
    getConParties(partyType).then((r) => setParties(r.ok ? r.data : { items: [], totals: {} }));
  }, [tab, partyType]);
  useEffect(() => {
    if (tab !== 'history' || history) return;
    getConHistory(undefined, 90).then((r) => setHistory(r.ok ? r.data : []));
  }, [tab, history]);

  const openSite = async (s) => {
    setSite({ name: s.name, loading: true });
    const r = await getConCosts(s.id);
    setSite(r.ok ? r.data : { name: s.name, error: r.message });
  };
  const openLedger = async (name) => {
    setLedger({ name, loading: true });
    const r = await getConPartyLedger(partyType, name);
    setLedger(r.ok ? r.data : { name, error: r.message });
  };

  const t = projects?.totals || {};
  const ct = costs?.totals || {};
  const chart = useMemo(() => (costs?.sites || []).map((s) => ({
    name: s.name.length > 14 ? `${s.name.slice(0, 13)}…` : s.name,
    ...Object.fromEntries(PARTS.map((p) => [tx(p.label), s[p.key]])),
  })), [costs, tx]);

  const excel = () => {
    exportExcel({
      fileName: 'construction-sites.xlsx',
      sheetName: tx('Sites'),
      columns: [
        { key: 'name', label: tx('Site') }, { key: 'status', label: tx('Status') }, { key: 'progressPct', label: tx('Work done %') },
        { key: 'budget', label: tx('Budget') }, ...PARTS.map((p) => ({ key: p.key, label: tx(p.label) })), { key: 'spent', label: tx('Spent') },
        { key: 'budgetPct', label: tx('% of budget') }, { key: 'left', label: tx('Left') },
      ],
      rows: costs.sites,
      totals: { label: tx('Total'), values: { budget: ct.budget, labour: ct.labour, materials: ct.materials, subcontract: ct.subcontract, expenses: ct.expenses, spent: ct.spent } },
    });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" fontWeight={800}>🏗️ {tx('Your construction sites')}</Typography>
          <Typography color="text.secondary">{tx('Spending against budget, dues and changes. Site entries are made in the Android app.')}</Typography>
        </Box>
        <IconButton onClick={load} aria-label={tx('Refresh')}><RefreshIcon /></IconButton>
      </Stack>
      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[
          [tx('Active sites'), t.activeProjects ?? '–', ORANGE],
          [tx('Workers on site today'), t.workersToday ?? '–', '#16a34a'],
          [tx('Spent on all sites'), costs ? rupees(ct.spent) : '–', '#dc2626'],
          [tx('Total budget'), costs ? rupees(ct.budget) : '–', '#475569'],
          [tx('Sites over budget'), ct.overBudget ?? '–', ct.overBudget ? '#dc2626' : '#16a34a'],
          [tx('Reports to approve'), t.reportsToApprove ?? '–', '#0ea5e9'],
        ].map(([label, value, color], i) => (
          <Grid item xs={6} md={2} key={label}><Tile label={label} value={value} color={color} index={i} /></Grid>
        ))}
      </Grid>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 2 }} variant="scrollable">
        <Tab value="sites" label={`📊 ${tx('Sites and costs')}`} />
        <Tab value="dues" label={`🤝 ${tx('Subcontractors and suppliers')}`} />
        <Tab value="history" label={`🕘 ${tx('Change history')}`} />
      </Tabs>

      {tab === 'sites' && (!costs ? <Skeleton variant="rounded" height={320} /> : costs.sites.length === 0 ? (
        <Alert severity="info">{tx('No projects yet. Add your first project in the Android app.')}</Alert>
      ) : (
        <>
          <Card sx={{ p: 2, mb: 2 }}>
            <Stack direction="row" alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="h6" fontWeight={700} sx={{ flex: 1 }}>{tx('Where the money went')}</Typography>
              <Button startIcon={<FileDownloadOutlinedIcon />} onClick={excel}>{tx('Excel')}</Button>
            </Stack>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={chart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(v) => (v >= 100000 ? `${Math.round(v / 100000)}L` : v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                  <ChartTooltip formatter={(v) => rupees(v)} />
                  <Legend />
                  {PARTS.map((p) => <Bar key={p.key} dataKey={tx(p.label)} stackId="a" fill={p.color} />)}
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Card>
          <TableContainer component={Card}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{tx('Site')}</TableCell>
                  <TableCell align="right">{tx('Work done %')}</TableCell>
                  <TableCell align="right">{tx('Budget')}</TableCell>
                  <TableCell align="right">{tx('Spent')}</TableCell>
                  <TableCell sx={{ minWidth: 160 }}>{tx('% of budget')}</TableCell>
                  <TableCell align="right">{tx('Left')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {costs.sites.map((s) => (
                  <TableRow key={s.id} hover sx={{ cursor: 'pointer' }} onClick={() => openSite(s)}>
                    <TableCell><Typography fontWeight={700}>{s.name}</Typography></TableCell>
                    <TableCell align="right">{s.progressPct}%</TableCell>
                    <TableCell align="right">{s.budget ? rupees(s.budget) : '–'}</TableCell>
                    <TableCell align="right">{rupees(s.spent)}</TableCell>
                    <TableCell>
                      {s.budgetPct == null ? '–' : (
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <LinearProgress variant="determinate" value={Math.min(100, s.budgetPct)} color={pctColor(s.budgetPct)} sx={{ flex: 1, height: 8, borderRadius: 4 }} />
                          <Chip size="small" color={pctColor(s.budgetPct)} label={`${s.budgetPct}%`} />
                        </Stack>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ color: s.left < 0 ? 'error.main' : undefined }}>{s.left == null ? '–' : rupees(s.left)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      ))}

      {tab === 'dues' && (
        <>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            {['Subcontractor', 'Supplier'].map((k) => (
              <Chip key={k} label={tx(k === 'Subcontractor' ? 'Subcontractors' : 'Suppliers')} color={partyType === k ? 'primary' : 'default'} onClick={() => setPartyType(k)} />
            ))}
          </Stack>
          {!parties ? <Skeleton variant="rounded" height={240} /> : parties.items.length === 0 ? (
            <Alert severity="info">{tx('Nothing owed yet.')}</Alert>
          ) : (
            <TableContainer component={Card}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{tx('Name')}</TableCell>
                    <TableCell>{tx('Sites')}</TableCell>
                    <TableCell align="right">{tx(partyType === 'Subcontractor' ? 'Billed' : 'Bought')}</TableCell>
                    <TableCell align="right">{tx('Paid')}</TableCell>
                    <TableCell align="right">{tx('Still to pay')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {parties.items.map((p) => (
                    <TableRow key={p.name} hover sx={{ cursor: 'pointer' }} onClick={() => openLedger(p.name)}>
                      <TableCell><Typography fontWeight={700}>{p.name}</Typography></TableCell>
                      <TableCell>{p.sites.join(', ')}</TableCell>
                      <TableCell align="right">{rupees(p.billed)}</TableCell>
                      <TableCell align="right">{rupees(p.paid)}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800, color: p.due > 0 ? 'error.main' : 'success.main' }}>{rupees(p.due)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={2}><b>{tx('Total')}</b></TableCell>
                    <TableCell align="right"><b>{rupees(parties.totals.billed)}</b></TableCell>
                    <TableCell align="right"><b>{rupees(parties.totals.paid)}</b></TableCell>
                    <TableCell align="right"><b>{rupees(parties.totals.due)}</b></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}

      {tab === 'history' && (!history ? <Skeleton variant="rounded" height={240} /> : history.length === 0 ? (
        <Alert severity="info">{tx('No changes in the last 90 days.')}</Alert>
      ) : (
        <TableContainer component={Card}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{tx('When')}</TableCell>
                <TableCell>{tx('Site')}</TableCell>
                <TableCell>{tx('Change')}</TableCell>
                <TableCell>{tx('By')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((h) => (
                <TableRow key={h.id}>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{when(h.changedAt)}</TableCell>
                  <TableCell>{h.site || '–'}</TableCell>
                  <TableCell><b>{h.entity} · {h.action}</b>{h.detail ? ` – ${h.detail}` : ''}</TableCell>
                  <TableCell>{h.by}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ))}

      <Dialog open={!!site} onClose={() => setSite(null)} fullWidth maxWidth="md">
        <DialogTitle sx={{ pr: 6 }}>
          📊 {site?.project?.name || site?.name}
          <IconButton onClick={() => setSite(null)} sx={{ position: 'absolute', right: 8, top: 8 }} aria-label={tx('Close')}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent>
          {site?.loading ? <Skeleton variant="rounded" height={240} /> : site?.error ? <Alert severity="warning">{site.error}</Alert> : site && (
            <>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                {PARTS.map((p, i) => <Grid item xs={6} md={3} key={p.key}><Tile label={tx(p.label)} value={rupees(site[p.key])} color={p.color} index={i} /></Grid>)}
              </Grid>
              <Typography sx={{ mb: 1 }}>
                <b>{tx('Spent')}: {rupees(site.spent)}</b>
                {site.project.budget ? ` · ${tx('Budget')} ${rupees(site.project.budget)} · ${site.budgetPct}%` : ''} · {tx('Work done %')} {site.project.progressPct}%
              </Typography>
              <Box sx={{ height: 240, mb: 2 }}>
                <ResponsiveContainer>
                  <BarChart data={site.months.map((m) => ({ name: new Date(`${m.month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'short' }), ...Object.fromEntries(PARTS.map((p) => [tx(p.label), m[p.key]])) }))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <ChartTooltip formatter={(v) => rupees(v)} />
                    <Legend />
                    {PARTS.map((p) => <Bar key={p.key} dataKey={tx(p.label)} stackId="a" fill={p.color} />)}
                  </BarChart>
                </ResponsiveContainer>
              </Box>
              <Grid container spacing={2}>
                {[[tx('Materials'), site.topMaterials.map((m) => [m.material, m.amount])],
                  [tx('Subcontractors'), site.bySubcontractor.map((m) => [m.name, m.amount])],
                  [tx('Other expenses'), site.byCategory.map((m) => [tx(m.category), m.amount])]].map(([title, rows]) => (
                  <Grid item xs={12} md={4} key={title}>
                    <Typography fontWeight={700} sx={{ mb: 0.5 }}>{title}</Typography>
                    {rows.length === 0 ? <Typography color="text.secondary">–</Typography> : rows.map(([n, v]) => (
                      <Stack key={n} direction="row" justifyContent="space-between"><span>{n}</span><b>{rupees(v)}</b></Stack>
                    ))}
                  </Grid>
                ))}
              </Grid>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!ledger} onClose={() => setLedger(null)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ pr: 6 }}>
          {ledger?.name}
          <IconButton onClick={() => setLedger(null)} sx={{ position: 'absolute', right: 8, top: 8 }} aria-label={tx('Close')}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent>
          {ledger?.loading ? <Skeleton variant="rounded" height={200} /> : ledger?.error ? <Alert severity="warning">{ledger.error}</Alert> : ledger && (
            <>
              <Typography sx={{ mb: 1 }}>
                {tx(partyType === 'Subcontractor' ? 'Billed' : 'Bought')} {rupees(ledger.billed)} · {tx('Paid')} {rupees(ledger.paid)} · <b>{tx('Still to pay')} {rupees(ledger.due)}</b>
              </Typography>
              <Table size="small">
                <TableBody>
                  {ledger.lines.map((l) => (
                    <TableRow key={`${l.kind}-${l.id}`}>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{day(l.date)}</TableCell>
                      <TableCell>{l.kind === 'payment' ? `💸 ${tx('Paid')} · ${l.text}` : l.text}{l.site ? ` · ${l.site}` : ''}</TableCell>
                      <TableCell align="right" sx={{ color: l.paid ? 'success.main' : undefined }}>{l.paid ? `− ${rupees(l.paid)}` : rupees(l.billed)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default ConstructionDashboard;
