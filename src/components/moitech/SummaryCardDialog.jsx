import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, Switch } from '@mui/material';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { auth, call } from '../../api/mahal';
import { useTx } from '../../language/site';
import { track } from '../../utils/analytics';

/** Totals for the card (API: Family/Summary). */
export const getSummary = (functionId) => call({ method: 'get', url: 'Family/Summary', params: { functionId }, headers: auth() });

const W = 1080;
const H = 1350;
const NAVY = '#0a1128';
const GOLD = '#d4a83a';
const IVORY = '#fbf7ee';
const FONT = "'Noto Sans Tamil', 'Latha', 'Nirmala UI', 'Inter', Arial, sans-serif";

const inr = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;
const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

/** Shrinks the font until the text fits the width. */
const fit = (ctx, text, max, size, weight = 800) => {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${FONT}`;
    s -= 2;
  } while (ctx.measureText(text).width > max && s > 18);
};

/**
 * Draws the summary card. `L` holds the words in the user's language; `showAmounts` false hides money
 * (some families share the guest count but not the total).
 */
export const drawSummary = (canvas, d, L, showAmounts = true) => {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const fn = d.function || {};

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, NAVY);
  bg.addColorStop(1, '#1c2a5c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 50, W - 100, H - 100);

  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = `600 34px ${FONT}`;
  ctx.fillText('🙏', W / 2, 140);
  ctx.fillStyle = IVORY;
  fit(ctx, fn.functionName || L.title, W - 200, 64);
  ctx.fillText(fn.functionName || L.title, W / 2, 220);
  if (fn.funPersionNames) {
    ctx.fillStyle = GOLD;
    fit(ctx, fn.funPersionNames, W - 200, 42, 600);
    ctx.fillText(fn.funPersionNames, W / 2, 285);
  }
  ctx.fillStyle = 'rgba(251,247,238,0.75)';
  ctx.font = `500 30px ${FONT}`;
  ctx.fillText([day(fn.functionDate), fn.mahalName].filter(Boolean).join('  ·  '), W / 2, 340);

  const box = (x, y, w, h, label, value, big) => {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = 'rgba(212,168,58,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 24);
    else ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(251,247,238,0.7)';
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText(label, x + w / 2, y + 52);
    ctx.fillStyle = big ? GOLD : IVORY;
    fit(ctx, value, w - 40, big ? 86 : 60);
    ctx.fillText(value, x + w / 2, y + (big ? 140 : 128));
  };

  let y = 400;
  if (showAmounts) {
    box(110, y, W - 220, 180, L.total, inr(d.total), true);
    y += 210;
  }
  const half = (W - 220 - 30) / 2;
  box(110, y, half, 160, L.guests, Number(d.guests || 0).toLocaleString('en-IN'));
  box(110 + half + 30, y, half, 160, L.villages, Number(d.villages || 0).toLocaleString('en-IN'));
  y += 190;
  const gold = Number(d.goldGrams) > 0
    ? `${Number(d.goldGrams).toLocaleString('en-IN', { maximumFractionDigits: 3 })} g · ${d.goldGifts}`
    : null;
  if (showAmounts && Number(d.online) > 0) {
    // Cash, online and gold share one row when all three are there, so the top villages still fit.
    const n = gold ? 3 : 2;
    const w = (W - 220 - 30 * (n - 1)) / n;
    box(110, y, w, 160, L.cash, inr(d.cash));
    box(110 + w + 30, y, w, 160, L.online, inr(d.online));
    if (gold) box(110 + 2 * (w + 30), y, w, 160, L.gold, gold);
    y += 190;
  } else if (gold) {
    box(110, y, W - 220, 150, L.gold, gold);
    y += 180;
  }

  // As many top villages as fit above the thank-you line (the header takes 50px, each row 46px).
  const room = Math.floor((H - 200 - (y + 80)) / 46) + 1;
  const top = room > 0 ? (d.topVillages || []).slice(0, Math.min(5, room)) : [];
  if (top.length) {
    ctx.textAlign = 'left';
    ctx.fillStyle = GOLD;
    ctx.font = `700 32px ${FONT}`;
    ctx.fillText(L.topVillages, 120, y + 30);
    y += 50;
    top.forEach((v, i) => {
      ctx.fillStyle = IVORY;
      fit(ctx, `${i + 1}. ${v.village}`, 600, 32, 600);
      ctx.textAlign = 'left';
      ctx.fillText(`${i + 1}. ${v.village}`, 120, y + 30);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(251,247,238,0.8)';
      ctx.font = `500 30px ${FONT}`;
      ctx.fillText(L.guestsCount.replace('{{n}}', v.guests), W - 120, y + 30);
      y += 46;
    });
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = IVORY;
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText(L.thanks, W / 2, H - 150);
  ctx.fillStyle = GOLD;
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText('DigiMoi · mysuccessai.in', W / 2, H - 95);
};

/** Function-day summary card: a picture to share on WhatsApp / Status, with the DigiMoi name at the bottom. */
const SummaryCardDialog = ({ open, onClose, functionId }) => {
  const tx = useTx();
  const canvas = useRef(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showAmounts, setShowAmounts] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setData(null);
    setError('');
    if (!functionId) {
      setError(tx('Choose one of your functions first.'));
      return;
    }
    getSummary(functionId).then((r) => (r.ok ? setData(r.data) : setError(tx(r.message))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, functionId]);

  useEffect(() => {
    if (!data || !canvas.current) return;
    const L = {
      title: tx('Moi summary'),
      total: tx('Total moi'),
      guests: tx('Guests'),
      villages: tx('Villages'),
      cash: tx('Cash'),
      online: tx('Online'),
      gold: tx('Gold'),
      topVillages: tx('Top villages'),
      guestsCount: tx('{{n}} guests'),
      thanks: tx('Thank you all for your blessings'),
    };
    // Wait for the web fonts so Tamil text draws in the right font.
    const draw = () => drawSummary(canvas.current, data, L, showAmounts);
    if (document.fonts?.ready) document.fonts.ready.then(draw);
    else draw();
  }, [data, showAmounts, tx]);

  const blob = () => new Promise((res) => canvas.current.toBlob(res, 'image/png'));
  const fileName = `moi-summary-${functionId}.png`;

  const download = async () => {
    const b = await blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    track('summary_card', { action: 'download' });
  };

  const share = async () => {
    setBusy(true);
    try {
      const file = new File([await blob()], fileName, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: 'DigiMoi · mysuccessai.in' });
        track('summary_card', { action: 'share' });
      } else await download();
    } catch {
      /* closed the share window */
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{tx('Function summary card')}</DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="warning">{error}</Alert>}
        {!data && !error && (
          <Stack alignItems="center" sx={{ py: 6 }}>
            <CircularProgress />
          </Stack>
        )}
        <Box sx={{ display: data ? 'block' : 'none' }}>
          <canvas ref={canvas} data-testid="summary-canvas" style={{ width: '100%', height: 'auto', borderRadius: 12, display: 'block' }} />
          <FormControlLabel sx={{ mt: 1 }} control={<Switch checked={showAmounts} onChange={(e) => setShowAmounts(e.target.checked)} />} label={tx('Show amounts')} />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tx('Close')}</Button>
        <Button startIcon={<DownloadOutlinedIcon />} disabled={!data} onClick={download}>{tx('Download')}</Button>
        <Button variant="contained" color="success" startIcon={<ShareOutlinedIcon />} disabled={!data || busy} onClick={share}>{tx('Share')}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default SummaryCardDialog;
