import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Chip, Stack, TextField, Typography } from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { useTx } from '../../language/site';
import { forgetPrintBrand, getBrand, saveBrand } from '../../api/moiPlus';
import { notify } from '../ui';
import { brandLine } from '../moitech/brand';

/** Premium: the account's own name and phone printed at the foot of slips, the moi book and thank-you cards. */
const BrandCard = () => {
  const tx = useTx();
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', line: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getBrand().then((r) => {
      if (!r.ok) return;
      setInfo(r.data);
      const b = r.data?.saved;
      if (b) setForm({ name: b.name || '', phone: b.phone || '', line: b.line || '' });
    });
  }, []);
  if (!info) return null;

  const save = async () => {
    setSaving(true);
    const r = await saveBrand(form);
    setSaving(false);
    if (r.ok) {
      forgetPrintBrand();
      notify.success(tx(r.message || 'Saved'));
    } else notify.error(tx(r.message));
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
          <PrintOutlinedIcon color="primary" />
          <Typography variant="h6" fontWeight={800} sx={{ flex: 1 }}>{tx('Your name on prints')}</Typography>
          <Chip size="small" color="warning" label={tx('Premium')} />
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {tx('Printers, organisers and halls: your name and phone print at the foot of receipt slips, the moi book and thank-you cards, instead of MySuccess.')}
        </Typography>
        {!info.premium ? (
          <Alert severity="info" action={<Button color="inherit" size="small" component={RouterLink} to="/checkout?product=moitech&plan=premium&cycle=yearly">{tx('Choose Premium')}</Button>}>
            {tx('This comes with the Premium plan.')}
          </Alert>
        ) : !info.canEdit ? (
          <Alert severity="info">{tx('Only the account owner can change this.')}</Alert>
        ) : (
          <Stack spacing={2}>
            <TextField label={tx('Name to print (shop, hall or your name)')} value={form.name} onChange={set('name')} inputProps={{ maxLength: 80 }} fullWidth />
            <TextField label={tx('Phone (optional)')} value={form.phone} onChange={set('phone')} inputProps={{ maxLength: 20, inputMode: 'tel' }} fullWidth />
            <TextField label={tx('Short line (optional), e.g. Wedding cards and printing')} value={form.line} onChange={set('line')} inputProps={{ maxLength: 120 }} fullWidth />
            {form.name.trim() && (
              <Box sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1, textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary">{tx('Prints as')}</Typography>
                <Typography variant="body2" fontWeight={700}>{brandLine({ name: form.name.trim(), phone: form.phone.trim(), line: form.line.trim() })}</Typography>
              </Box>
            )}
            <Stack direction="row" spacing={1.5}>
              <Button variant="contained" onClick={save} disabled={saving}>{tx('Save')}</Button>
              {info.saved && <Button color="error" disabled={saving} onClick={() => { setForm({ name: '', phone: '', line: '' }); saveBrand({ name: '' }).then((r) => { forgetPrintBrand(); if (r.ok) notify.success(tx(r.message)); else notify.error(tx(r.message)); }); }}>{tx('Remove')}</Button>}
            </Stack>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

export default BrandCard;
