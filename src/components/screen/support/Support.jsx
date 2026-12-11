import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Card, CircularProgress, Grid, MenuItem, Skeleton, Stack, TextField, Typography } from '@mui/material';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { EmptyState, PageHeader, StatusChip, notify } from '../../ui';
import { CONTACT } from '../../public/products';
import { STATUS_TONE, SUPPORT_TYPES, closeSupportRequest, createSupportRequest, fmtDate, mySupportRequests, supportOptions } from '../../../api/support';

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || {};
  } catch (e) {
    return {};
  }
};

const EMPTY = { typeId: '', title: '', description: '', contactNumber: '' };

/** Help & support for signed-in customers: raise a request and follow the team's replies. */
const Support = () => {
  const { t } = useTranslation();
  const user = useMemo(readUser, []);
  const [form, setForm] = useState({ ...EMPTY, contactNumber: user.primary_phone || '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [closing, setClosing] = useState(null);
  // false only when the API's premium-only switch is on and this account has no paid plan
  const [canRaise, setCanRaise] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await mySupportRequests();
    setLoading(false);
    if (res.ok) {
      setLoadError('');
      setItems(res.data || []);
    } else {
      setLoadError(res.message);
    }
  }, []);

  useEffect(() => {
    load();
    supportOptions().then((res) => {
      if (res.ok && res.data && res.data.canRaise === false) setCanRaise(false);
    });
  }, [load]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: '' }));
  };

  const validate = () => {
    const er = {};
    if (!form.typeId) er.typeId = t('supportTypeRequired', { defaultValue: 'Please choose what it is about.' });
    if (form.title.trim().length < 5) er.title = t('supportTitleShort', { defaultValue: 'Please write a short subject (at least 5 letters).' });
    if (form.description.trim().length < 10) er.description = t('supportDescShort', { defaultValue: 'Please describe the problem in a few words.' });
    const digits = form.contactNumber.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) er.contactNumber = t('supportPhoneInvalid', { defaultValue: 'Please enter a valid phone number.' });
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    const res = await createSupportRequest({ ...form, title: form.title.trim(), description: form.description.trim(), contactNumber: form.contactNumber.trim() });
    setSending(false);
    if (res.ok) {
      notify.success(res.message || t('supportSent', { defaultValue: 'Request sent. Our team will contact you soon.' }));
      setForm({ ...EMPTY, contactNumber: form.contactNumber });
      load();
    } else {
      notify.error(res.message);
    }
  };

  const close = async (id) => {
    setClosing(id);
    const res = await closeSupportRequest(id);
    setClosing(null);
    if (res.ok) {
      notify.success(t('supportClosed', { defaultValue: 'Request closed' }));
      load();
    } else {
      notify.error(res.message);
    }
  };

  return (
    <Box sx={{ py: { xs: 2.5, md: 3 } }}>
      <PageHeader
        title={t('helpSupport', { defaultValue: 'Help & support' })}
        subtitle={t('helpSupportHint', { defaultValue: 'Tell us what went wrong or what you need. Our team replies here, usually within one working day.' })}
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          {!canRaise ? (
            <Card sx={{ p: { xs: 2, md: 3 } }}>
              <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                {t('supportPremiumTitle', { defaultValue: 'Support requests are for paid plans' })}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('supportPremiumHint', { defaultValue: 'Upgrade your plan to raise requests here, or call or WhatsApp us any time.' })}
              </Typography>
              {['AU', 'MU'].includes(user.userType) && (
                <Button variant="contained" component={RouterLink} to="/my-plan">
                  {t('seePlans', { defaultValue: 'See plans' })}
                </Button>
              )}
            </Card>
          ) : (
          <Card component="form" onSubmit={submit} noValidate sx={{ p: { xs: 2, md: 3 } }}>
            <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
              {t('newSupportRequest', { defaultValue: 'New support request' })}
            </Typography>
            <Stack spacing={2}>
              <TextField
                select
                label={t('supportType', { defaultValue: 'What is it about?' })}
                value={form.typeId}
                onChange={set('typeId')}
                error={!!errors.typeId}
                helperText={errors.typeId}
                required
              >
                {SUPPORT_TYPES.map((o) => (
                  <MenuItem key={o.id} value={o.id}>
                    {t(`supportType${o.id}`, { defaultValue: o.name })}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label={t('supportSubject', { defaultValue: 'Subject' })}
                value={form.title}
                onChange={set('title')}
                error={!!errors.title}
                helperText={errors.title || t('supportSubjectHint', { defaultValue: 'For example: Receipt not printing' })}
                inputProps={{ maxLength: 150 }}
                required
              />
              <TextField
                label={t('supportDescription', { defaultValue: 'Describe the problem' })}
                value={form.description}
                onChange={set('description')}
                error={!!errors.description}
                helperText={errors.description || t('supportDescriptionHint', { defaultValue: 'What did you do, what happened, and which screen it was on.' })}
                multiline
                minRows={4}
                maxRows={10}
                inputProps={{ maxLength: 4000 }}
                required
              />
              <TextField
                label={t('supportContact', { defaultValue: 'Phone number to call you on' })}
                value={form.contactNumber}
                onChange={set('contactNumber')}
                error={!!errors.contactNumber}
                helperText={errors.contactNumber}
                inputProps={{ inputMode: 'tel', maxLength: 16 }}
                required
              />
              <Box>
                <Button type="submit" variant="contained" disabled={sending} startIcon={sending ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />}>
                  {t('sendRequest', { defaultValue: 'Send request' })}
                </Button>
              </Box>
            </Stack>
          </Card>
          )}
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ p: { xs: 2, md: 3 }, height: '100%' }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
              <SupportAgentOutlinedIcon color="primary" />
              <Typography variant="h5" component="h2">
                {t('needUrgentHelp', { defaultValue: 'Need help right now?' })}
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('urgentHelpHint', { defaultValue: 'Call or WhatsApp us: {{hours}}', hours: CONTACT.hours })}
            </Typography>
            <Stack spacing={1}>
              <Button variant="outlined" color="inherit" startIcon={<PhoneOutlinedIcon />} href={`tel:${CONTACT.phoneTel}`} sx={{ justifyContent: 'flex-start' }}>
                {CONTACT.phoneDisplay}
              </Button>
              <Button variant="outlined" color="success" startIcon={<WhatsAppIcon />} href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" sx={{ justifyContent: 'flex-start' }}>
                WhatsApp
              </Button>
              <Button variant="outlined" color="inherit" startIcon={<MailOutlineIcon />} href={`mailto:${CONTACT.supportEmail}`} sx={{ justifyContent: 'flex-start', textTransform: 'none' }}>
                {CONTACT.supportEmail}
              </Button>
            </Stack>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 1.5 }}>
        {t('yourRequests', { defaultValue: 'Your requests' })}
      </Typography>
      {loadError && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={load}>{t('retry', { defaultValue: 'Retry' })}</Button>}>
          {loadError}
        </Alert>
      )}
      {loading && items.length === 0 && (
        <Stack spacing={1.5}>
          <Skeleton variant="rounded" height={96} />
          <Skeleton variant="rounded" height={96} />
        </Stack>
      )}
      {!loading && !loadError && items.length === 0 && (
        <Card>
          <EmptyState compact icon={<SupportAgentOutlinedIcon />} title={t('noSupportRequests', { defaultValue: 'No requests yet' })} description={t('noSupportRequestsHint', { defaultValue: 'Requests you send will appear here with our replies.' })} />
        </Card>
      )}
      <Stack spacing={1.5}>
        {items.map((r) => (
          <Card key={r.id} variant="outlined" sx={{ p: 2 }} data-testid="support-item">
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  {r.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  #{r.id} · {t(`supportType${r.typeId}`, { defaultValue: r.type })} · {fmtDate(r.createdDt)}
                  {r.createdBy ? ` · ${r.createdBy}` : ''}
                </Typography>
              </Box>
              <StatusChip label={t(`supportStatus${r.statusId}`, { defaultValue: r.status })} tone={STATUS_TONE[r.status]} />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>
              {r.description}
            </Typography>
            {r.reply && (
              <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 1.5, bgcolor: 'action.hover', borderLeft: 3, borderColor: 'primary.main' }}>
                <Typography variant="caption" color="text.secondary">
                  {t('supportTeamReply', { defaultValue: 'Reply from MySuccess support' })}
                  {r.updatedDt ? ` · ${fmtDate(r.updatedDt)}` : ''}
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>
                  {r.reply}
                </Typography>
              </Box>
            )}
            {r.statusId !== 4 && (
              <Box sx={{ mt: 1.5 }}>
                <Button size="small" color="inherit" startIcon={closing === r.id ? <CircularProgress size={14} color="inherit" /> : <CheckCircleOutlineIcon />} onClick={() => close(r.id)} disabled={closing === r.id}>
                  {r.statusId === 3 ? t('supportSolvedClose', { defaultValue: 'Solved, close it' }) : t('supportCloseRequest', { defaultValue: 'Close request' })}
                </Button>
              </Box>
            )}
          </Card>
        ))}
      </Stack>
    </Box>
  );
};

export default Support;
