import { useEffect, useRef, useState } from 'react';
import { Box, Button, Card, FormControlLabel, Grid, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useTx } from '../../language/site';
import { COVER_CSS, SYMBOLS, coverHtml, defaultCover } from './moiCover';

const key = (functionId) => `moiCover:${functionId}`;

/** Cover details for this function, kept on this device. */
export const readCover = (functionId, fn) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key(functionId)));
    if (saved) return { ...defaultCover(fn), ...saved };
  } catch (e) {
    /* ignore */
  }
  return defaultCover(fn);
};

/** Shrinks a chosen photo to a 600px JPEG data URL (small enough to keep on the device). */
const shrinkPhoto = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const side = 600;
      const s = Math.min(1, side / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * s);
      canvas.height = Math.round(img.height * s);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('no canvas'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      return resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

export const useCoverLabels = () => {
  const tx = useTx();
  return {
    book: tx('Moi book'),
    groom: tx('Groom'),
    bride: tx('Bride'),
    weds: tx('weds'),
    hosts: tx('With best compliments from'),
    givers: tx('Givers'),
    villages: tx('Villages'),
    total: tx('Total moi'),
  };
};

const SYMBOL_LABEL = { pillaiyar: 'உ', lamp: '🪔', om: 'ஓம்', cross: '✝', crescent: '☪', none: '—' };

/**
 * Front page of the printed Moi book: the couple (or family), date and venue with a gold frame, a
 * symbol and an optional photo. Shows a live preview; `onChange` gets the cover and whether it is on.
 */
const MoiCoverCard = ({ functionId, fn, totals, value, onChange }) => {
  const tx = useTx();
  const labels = useCoverLabels();
  const file = useRef(null);
  const [cover, setCover] = useState(value);

  useEffect(() => setCover(value), [value]);

  const update = (patch) => {
    const next = { ...cover, ...patch };
    setCover(next);
    onChange(next);
    try {
      localStorage.setItem(key(functionId), JSON.stringify(next));
    } catch (e) {
      /* storage full: the cover still prints, it is just not remembered */
    }
  };
  const set = (k) => (e) => update({ [k]: e.target.value });

  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      update({ photo: await shrinkPhoto(f) });
    } catch (err) {
      /* not a picture */
    }
  };

  const preview = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0} ${COVER_CSS} .moi-cover{height:1123px}</style></head><body>${coverHtml(cover, labels, totals)}</body></html>`;

  return (
    <Card sx={{ p: 2, mb: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
        <Box>
          <Typography fontWeight={800}>{tx('Front page')}</Typography>
          <Typography variant="body2" color="text.secondary">{tx('The first page of the printed moi book: names, date and venue with a decorated frame.')}</Typography>
        </Box>
        <FormControlLabel control={<Switch checked={cover.enabled !== false} onChange={(e) => update({ enabled: e.target.checked })} />} label={tx('Add')} />
      </Stack>
      {cover.enabled !== false && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={7}>
            <Grid container spacing={1.5}>
              <Grid item xs={12}><TextField fullWidth size="small" label={tx('Function')} value={cover.title} onChange={set('title')} placeholder={tx('e.g. Wedding')} /></Grid>
              <Grid item xs={6}><TextField fullWidth size="small" label={tx('Groom')} value={cover.groom} onChange={set('groom')} /></Grid>
              <Grid item xs={6}><TextField fullWidth size="small" label={tx('Bride')} value={cover.bride} onChange={set('bride')} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth size="small" label={tx('Date')} value={cover.date} onChange={set('date')} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth size="small" label={tx('Venue')} value={cover.venue} onChange={set('venue')} /></Grid>
              <Grid item xs={12}><TextField fullWidth size="small" label={tx('With best compliments from')} value={cover.hosts} onChange={set('hosts')} placeholder={tx('e.g. Family names')} /></Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{tx('Symbol at the top')}</Typography>
                <ToggleButtonGroup size="small" exclusive value={cover.symbol} onChange={(e, v) => v && update({ symbol: v })} aria-label={tx('Symbol at the top')}>
                  {SYMBOLS.map((s) => (
                    <ToggleButton key={s} value={s} sx={{ minWidth: 48, fontSize: 18 }} aria-label={s}>
                      {SYMBOL_LABEL[s]}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Grid>
              <Grid item xs={12}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button size="small" startIcon={<AddPhotoAlternateOutlinedIcon />} onClick={() => file.current?.click()}>
                    {cover.photo ? tx('Change photo') : tx('Add couple photo')}
                  </Button>
                  {cover.photo && <Button size="small" color="inherit" startIcon={<DeleteOutlineIcon />} onClick={() => update({ photo: '' })}>{tx('Remove photo')}</Button>}
                  <FormControlLabel control={<Switch size="small" checked={!!cover.showTotals} onChange={(e) => update({ showTotals: e.target.checked })} />} label={tx('Show totals')} />
                  <Button size="small" color="inherit" startIcon={<RestartAltIcon />} onClick={() => update({ ...defaultCover(fn), enabled: true })}>{tx('Reset')}</Button>
                </Stack>
                <input ref={file} type="file" accept="image/*" hidden onChange={pick} />
              </Grid>
            </Grid>
          </Grid>
          <Grid item xs={12} md={5}>
            <Box sx={{ width: 318, height: 449, mx: 'auto', overflow: 'hidden', borderRadius: 1, boxShadow: 2, bgcolor: '#fff' }}>
              <iframe title={tx('Front page')} srcDoc={preview} style={{ width: 794, height: 1123, border: 0, transform: 'scale(0.4)', transformOrigin: '0 0' }} />
            </Box>
          </Grid>
        </Grid>
      )}
    </Card>
  );
};

export default MoiCoverCard;
