import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, Avatar, Box, Button, Card, CardActionArea, CardContent, Checkbox, Chip, Container, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, IconButton, Menu, MenuItem, Skeleton, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VolumeOffOutlinedIcon from '@mui/icons-material/VolumeOffOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import CloseIcon from '@mui/icons-material/Close';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SendIcon from '@mui/icons-material/Send';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import {
  liveActivity, liveBeat, liveBuyHours, liveComment, liveDeleteComment, liveEnd, liveHours, liveList, liveMine, liveOnAir, liveReact,
  liveReport, liveStart,
} from '../../../api/live';
import { notify } from '../../ui';
import { useTx } from '../../../language/site';
import HlsPlayer from './HlsPlayer';

export const REACTIONS = [
  { kind: 'like', emoji: '👍' },
  { kind: 'love', emoji: '❤️' },
  { kind: 'pray', emoji: '🙏' },
];
export const MAX_AT_ONCE = 4;

const since = (d) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(d).getTime()) / 60000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
const userType = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))?.userType || '';
  } catch (e) {
    return '';
  }
};

/** One live video being watched: player, reactions and comments (refreshed every 4 seconds). */
export const LiveTile = ({ id, muted, onUnmute, onClose, compact }) => {
  const tx = useTx();
  const [a, setA] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [menu, setMenu] = useState(null);
  const listRef = useRef(null);

  const load = useCallback(async () => {
    const r = await liveActivity(id);
    if (r.ok) { setA(r.data); setError(''); } else setError(tx(r.message));
  }, [id, tx]);
  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => { listRef.current?.scrollTo?.(0, listRef.current.scrollHeight); }, [a?.comments?.length]);

  const act = async (p) => {
    const r = await p;
    if (r.ok) setA(r.data); else notify.error(tx(r.message));
  };
  const send = async (e) => {
    e?.preventDefault();
    if (!text.trim()) return;
    const r = await liveComment(id, text);
    if (r.ok) { setA(r.data); setText(''); } else notify.error(tx(r.message));
  };

  if (error && !a) return <Alert severity="warning" action={onClose && <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>}>{error}</Alert>;
  if (!a) return <Skeleton variant="rounded" height={compact ? 260 : 420} />;
  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ position: 'relative', bgcolor: '#000', aspectRatio: '16 / 9' }}>
        {a.status === 'live' && a.playbackUrl
          ? <HlsPlayer src={a.playbackUrl} muted={muted} />
          : <Stack sx={{ position: 'absolute', inset: 0, color: '#fff' }} alignItems="center" justifyContent="center">
              <Typography>{a.status === 'ended' ? tx('This live video has ended.') : tx('Starting soon…')}</Typography>
            </Stack>}
        <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 8, left: 8 }}>
          {a.status === 'live' && <Chip size="small" color="error" label={tx('LIVE')} />}
          <Chip size="small" icon={<VisibilityOutlinedIcon />} label={a.viewers} sx={{ bgcolor: 'rgba(0,0,0,.55)', color: '#fff' }} />
        </Stack>
        <Stack direction="row" sx={{ position: 'absolute', top: 4, right: 4 }}>
          <Tooltip title={muted ? tx('Turn sound on here') : tx('Sound is on')}>
            <IconButton size="small" sx={{ color: '#fff' }} onClick={onUnmute}>{muted ? <VolumeOffOutlinedIcon /> : <VolumeUpOutlinedIcon />}</IconButton>
          </Tooltip>
          {onClose && <IconButton size="small" sx={{ color: '#fff' }} onClick={onClose} aria-label={tx('Close')}><CloseIcon /></IconButton>}
        </Stack>
      </Box>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, pb: '12px !important' }}>
        <Stack direction="row" alignItems="flex-start" spacing={1}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontWeight={800} noWrap>{a.title}</Typography>
            <Typography variant="body2" color="text.secondary" noWrap>{a.name}{a.place ? ` · ${a.place}` : ''} · {tx(a.reason)}</Typography>
          </Box>
          <IconButton size="small" onClick={(e) => setMenu(e.currentTarget)} aria-label={tx('More')}><MoreVertIcon /></IconButton>
          <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
            <MenuItem onClick={async () => { setMenu(null); const r = await liveReport(id, ''); notify[r.ok ? 'success' : 'error'](tx(r.message)); }}>{tx('Report this video')}</MenuItem>
            {a.canEnd && a.status !== 'ended' && (
              <MenuItem onClick={async () => { setMenu(null); if (window.confirm(tx('End this live video for everyone?'))) { const r = await liveEnd(id); notify[r.ok ? 'success' : 'error'](tx(r.message)); load(); } }}>
                {tx('End live video')}
              </MenuItem>
            )}
          </Menu>
        </Stack>
        <Stack direction="row" spacing={1}>
          {REACTIONS.map((x) => (
            <Button key={x.kind} size="small" variant={a.myReaction === x.kind ? 'contained' : 'outlined'} onClick={() => act(liveReact(id, x.kind))} sx={{ minWidth: 0, borderRadius: 5 }}>
              {x.emoji} {a.reactions?.[x.kind] || 0}
            </Button>
          ))}
        </Stack>
        <Box ref={listRef} sx={{ flex: 1, minHeight: compact ? 80 : 140, maxHeight: compact ? 140 : 260, overflowY: 'auto', bgcolor: 'action.hover', borderRadius: 2, p: 1 }}>
          {a.comments.length === 0 && <Typography variant="body2" color="text.secondary">{tx('No comments yet. Say something nice!')}</Typography>}
          {a.comments.map((c) => (
            <Stack key={c.id} direction="row" spacing={1} alignItems="flex-start" sx={{ py: 0.25 }}>
              <Typography variant="body2" sx={{ flex: 1 }}><b>{c.name}</b> {c.text}</Typography>
              {c.canDelete && <IconButton size="small" onClick={() => act(liveDeleteComment(c.id))} aria-label={tx('Remove')}><DeleteOutlineIcon fontSize="inherit" /></IconButton>}
            </Stack>
          ))}
        </Box>
        {a.status !== 'ended' && (
          <Stack component="form" direction="row" spacing={1} onSubmit={send}>
            <TextField size="small" fullWidth placeholder={tx('Write a comment')} value={text} onChange={(e) => setText(e.target.value)} inputProps={{ maxLength: 300 }} />
            <IconButton type="submit" color="primary" aria-label={tx('Send')}><SendIcon /></IconButton>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

/** Live hours: balance and buying more (opens the pay page). */
const BuyHours = ({ open, onClose, hours }) => {
  const tx = useTx();
  const [busy, setBusy] = useState(0);
  const buy = async (n) => {
    setBusy(n);
    const r = await liveBuyHours(n);
    setBusy(0);
    if (!r.ok) return notify.error(tx(r.message));
    window.location.assign(r.data.payUrl);
    return undefined;
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tx('Buy live hours')}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" gutterBottom>
          {tx('₹{{n}} per live hour. Only the minutes you are on air are used; what is left stays for next time.', { n: hours?.pricePerHour })}
        </Typography>
        <Stack spacing={1}>
          {(hours?.packs || []).map((p) => (
            <Button key={p.hours} variant="outlined" size="large" disabled={!!busy} onClick={() => buy(p.hours)}>
              {tx('{{h}} hours · ₹{{a}}', { h: p.hours, a: p.amount.toLocaleString('en-IN') })}
            </Button>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>{tx('Cancel')}</Button></DialogActions>
    </Dialog>
  );
};

/** Going live: title, then the camera page (100ms) inside the page, with Go live and End. */
const GoLive = ({ onChange }) => {
  const tx = useTx();
  const [hours, setHours] = useState(null);
  const [mine, setMine] = useState(null);
  const [title, setTitle] = useState('');
  const [buy, setBuy] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [h, m] = await Promise.all([liveHours(), liveMine()]);
    if (h.ok) setHours(h.data);
    if (m.ok) setMine(m.data);
  }, []);
  useEffect(() => { load(); }, [load]);
  // While the camera screen is open: keep the video alive and refresh its status.
  useEffect(() => {
    if (!mine?.id) return undefined;
    const t = setInterval(async () => {
      const r = await liveBeat(mine.id);
      if (r.ok && r.data) {
        if (r.data.status === 'ended') { setMine(null); onChange?.(); load(); } else setMine(r.data);
      }
    }, 20000);
    return () => clearInterval(t);
  }, [mine?.id, load, onChange]);

  const start = async () => {
    setBusy(true);
    const r = await liveStart({ title });
    setBusy(false);
    if (!r.ok) {
      if (r.data?.code === 'live_hours') setBuy(true);
      return notify.error(tx(r.message));
    }
    setMine(r.data);
    onChange?.();
    return undefined;
  };
  const onAir = async () => {
    const r = await liveOnAir(mine.id);
    notify[r.ok ? 'success' : 'error'](tx(r.message));
    if (r.ok) { setMine(r.data); onChange?.(); }
  };
  const end = async () => {
    if (!window.confirm(tx('End your live video?'))) return;
    const r = await liveEnd(mine.id);
    notify[r.ok ? 'success' : 'error'](tx(r.message));
    setMine(null);
    onChange?.();
    load();
  };

  if (!hours?.canStream) return null;
  const left = mine?.minutesLeft ?? hours.minutesLeft;
  return (
    <Card sx={{ mb: 3, borderLeft: 4, borderColor: 'error.main' }}>
      <CardContent>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ mb: 1.5 }}>
          <Typography variant="h6" fontWeight={800}>🔴 {tx('Go live')}</Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={tx('{{h}} h {{m}} min left', { h: Math.floor(Math.max(0, left) / 60), m: Math.max(0, left) % 60 })} color={left < 10 ? 'warning' : 'default'} />
            <Button size="small" variant="outlined" onClick={() => setBuy(true)}>{tx('Buy live hours')}</Button>
          </Stack>
        </Stack>
        {!hours.ready && <Alert severity="info">{tx('Live video is being set up. You can go live soon.')}</Alert>}
        {hours.ready && !mine && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField size="small" fullWidth label={tx('Title')} placeholder={tx('Arun–Kavi wedding, Madurai')} value={title} onChange={(e) => setTitle(e.target.value)} inputProps={{ maxLength: 150 }} />
            <Button variant="contained" color="error" startIcon={<VideocamOutlinedIcon />} disabled={busy || title.trim().length < 3} onClick={start}>{tx('Start')}</Button>
          </Stack>
        )}
        {mine && (
          <Stack spacing={1.5}>
            <Alert severity={mine.status === 'live' ? 'success' : 'info'}>
              {mine.status === 'live'
                ? tx('You are live. {{n}} watching now.', { n: mine.viewers })
                : tx('Allow the camera and microphone below, join, then press Go live (on the camera screen or here).')}
            </Alert>
            {mine.broadcastUrl && (
              <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 10', bgcolor: '#000', borderRadius: 2, overflow: 'hidden' }}>
                <iframe title={tx('Camera')} src={mine.broadcastUrl} allow="camera; microphone; autoplay; fullscreen; display-capture" style={{ border: 0, width: '100%', height: '100%' }} />
              </Box>
            )}
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {mine.status !== 'live' && <Button variant="contained" color="error" onClick={onAir}>{tx('Go live')}</Button>}
              {mine.broadcastUrl && <Button startIcon={<OpenInNewIcon />} href={mine.broadcastUrl} target="_blank" rel="noopener">{tx('Open camera in a new tab')}</Button>}
              <Button color="inherit" variant="outlined" onClick={end}>{tx('End live video')}</Button>
            </Stack>
          </Stack>
        )}
      </CardContent>
      <BuyHours open={buy} onClose={() => setBuy(false)} hours={hours} />
    </Card>
  );
};

/**
 * Live videos: live videos of people related to you (contacts, moi records, Mahal bookings, same district), watch one
 * or up to 4 together, react and comment. DigiMoi and Mahal owners can go live with live hours.
 */
const LivePage = () => {
  const tx = useTx();
  const [list, setList] = useState(null);
  const [picked, setPicked] = useState([]);
  const [watching, setWatching] = useState([]);
  const [sound, setSound] = useState(0);

  const load = useCallback(async () => {
    const r = await liveList();
    setList(r.ok ? r.data.items : []);
  }, []);
  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_AT_ONCE ? p : [...p, id]));
  const watch = (ids) => { setWatching(ids); setSound(ids[0]); window.scrollTo?.({ top: 0, behavior: 'smooth' }); };
  const cols = watching.length === 1 ? 12 : 6;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800}>{tx('Live')}</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {tx('Live videos of people you know: your contacts, your moi records, Mahal bookings and your district. Watch one, or up to 4 together.')}
      </Typography>
      {['AU', 'MU'].includes(userType()) && <GoLive onChange={load} />}

      {watching.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="h6" fontWeight={700}>{tx('Watching {{n}}', { n: watching.length })}</Typography>
            <Button onClick={() => setWatching([])}>{tx('Close all')}</Button>
          </Stack>
          <Grid container spacing={2}>
            {watching.map((id) => (
              <Grid item xs={12} md={cols} key={id}>
                <LiveTile id={id} compact={watching.length > 1} muted={sound !== id} onUnmute={() => setSound(id)}
                  onClose={() => setWatching((w) => w.filter((x) => x !== id))} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="h6" fontWeight={700}>{tx('Live now')}</Typography>
        {picked.length > 0 && (
          <Button variant="contained" onClick={() => { watch(picked); setPicked([]); }}>{tx('Watch {{n}} together', { n: picked.length })}</Button>
        )}
      </Stack>
      {!list ? <Skeleton variant="rounded" height={160} /> : list.length === 0 ? (
        <Alert severity="info">{tx('No one you know is live right now. When someone goes live, it shows here.')}</Alert>
      ) : (
        <Grid container spacing={2}>
          {list.map((v) => (
            <Grid item xs={12} sm={6} md={4} key={v.id}>
              <Card variant="outlined" sx={{ position: 'relative', borderColor: picked.includes(v.id) ? 'primary.main' : undefined }}>
                <Checkbox checked={picked.includes(v.id)} onChange={() => toggle(v.id)} disabled={!picked.includes(v.id) && picked.length >= MAX_AT_ONCE}
                  sx={{ position: 'absolute', top: 4, right: 4, zIndex: 1 }} inputProps={{ 'aria-label': tx('Pick to watch together') }} />
                <CardActionArea onClick={() => watch([v.id])}>
                  <CardContent>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar sx={{ bgcolor: v.status === 'live' ? 'error.main' : 'grey.500' }}>{(v.name || '?')[0]}</Avatar>
                      <Box sx={{ minWidth: 0, pr: 4 }}>
                        <Typography fontWeight={800} noWrap>{v.title}</Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>{v.name}{v.place ? ` · ${v.place}` : ''}</Typography>
                      </Box>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
                      {v.status === 'live' ? <Chip size="small" color="error" label={`${tx('LIVE')} · ${since(v.since)}`} /> : <Chip size="small" label={tx('Starting')} />}
                      <Chip size="small" variant="outlined" label={tx(v.reason)} />
                      <Chip size="small" variant="outlined" icon={<VisibilityOutlinedIcon />} label={v.viewers} />
                      {v.reports > 0 && <Chip size="small" color="warning" label={tx('{{n}} reports', { n: v.reports })} />}
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default LivePage;
