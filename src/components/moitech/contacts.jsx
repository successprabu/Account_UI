import { useMemo, useRef, useState } from 'react';
import { Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItemButton, ListItemIcon, ListItemText, TextField } from '@mui/material';
import ContactPhoneOutlinedIcon from '@mui/icons-material/ContactPhoneOutlined';
import { useTx } from '../../language/site';
import { notify } from '../ui';

/**
 * Pick people from the phone's contacts instead of typing them.
 * Chrome on Android has a contact picker; elsewhere a contacts file (.vcf, exported from the phone
 * or Google Contacts) can be chosen instead.
 */

export const canPickContacts = () => typeof navigator !== 'undefined' && 'contacts' in navigator && 'ContactsManager' in window;

/** Indian mobile numbers as 10 digits; other numbers as given (digits and a leading +). */
export const cleanPhone = (raw) => {
  const s = String(raw || '').replace(/[^\d+]/g, '');
  const d = s.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  if (d.length === 10) return d;
  return s;
};

const unfold = (text) => text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');

const decodeQp = (v) =>
  v.replace(/=([0-9A-F]{2})/gi, (_, h) => `%${h}`).replace(/%(?![0-9A-F]{2})/gi, '%25');

const value = (line) => {
  const i = line.indexOf(':');
  if (i < 0) return '';
  const head = line.slice(0, i).toUpperCase();
  let v = line.slice(i + 1).trim();
  if (head.includes('QUOTED-PRINTABLE')) {
    try {
      v = decodeURIComponent(decodeQp(v));
    } catch {
      /* keep as is */
    }
  }
  return v.replace(/\\,/g, ',').replace(/\\;/g, ';');
};

/** Contacts from a .vcf file: [{ name, phone }] (one entry per person, first mobile number). */
export const parseVcf = (text) => {
  const out = [];
  for (const card of unfold(text).split(/BEGIN:VCARD/i).slice(1)) {
    const lines = card.split('\n');
    let name = '';
    let phone = '';
    for (const line of lines) {
      const key = line.split(/[;:]/)[0].toUpperCase();
      if (key === 'FN' && !name) name = value(line);
      else if (key === 'N' && !name) name = value(line).split(';').filter(Boolean).reverse().join(' ').trim();
      else if (key === 'TEL' && !phone) phone = cleanPhone(value(line));
    }
    if (name || phone) out.push({ name: name || phone, phone });
  }
  return out;
};

/** Opens the phone's contact picker. Resolves to [{ name, phone }] (empty if cancelled). */
export const pickContacts = async (multiple) => {
  const picked = await navigator.contacts.select(['name', 'tel'], { multiple });
  return (picked || [])
    .map((c) => ({ name: (c.name && c.name[0]) || '', phone: cleanPhone(c.tel && c.tel[0]) }))
    .filter((c) => c.name || c.phone);
};

/**
 * "From contacts" button. On phones with a contact picker it opens it; otherwise it asks for a
 * contacts file. Calls onPick with the chosen people.
 */
export const ContactPickButton = ({ multiple = false, onPick, size = 'small', variant = 'text', label }) => {
  const tx = useTx();
  const file = useRef(null);
  const picker = canPickContacts();
  const [fromVcf, setFromVcf] = useState(null);
  const [q, setQ] = useState('');
  const [chosen, setChosen] = useState({});
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (fromVcf || []).map((c, i) => ({ ...c, i })).filter((c) => !s || `${c.name} ${c.phone}`.toLowerCase().includes(s)).slice(0, 200);
  }, [fromVcf, q]);
  const closeChooser = () => {
    setFromVcf(null);
    setQ('');
    setChosen({});
  };

  const open = async () => {
    if (!picker) {
      file.current?.click();
      return;
    }
    try {
      const list = await pickContacts(multiple);
      if (list.length) onPick(list);
    } catch {
      // Picker refused (permission): fall back to a contacts file.
      file.current?.click();
    }
  };

  const fromFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const list = parseVcf(await f.text());
    if (!list.length) {
      notify.error(tx('No contacts found in this file.'));
      return;
    }
    if (list.length === 1) onPick(list);
    else setFromVcf(list);
  };

  const choose = (c) => {
    if (!multiple) {
      onPick([{ name: c.name, phone: c.phone }]);
      closeChooser();
    } else setChosen((x) => ({ ...x, [c.i]: !x[c.i] }));
  };
  const picked = Object.keys(chosen).filter((k) => chosen[k]);

  return (
    <>
      <Button size={size} variant={variant} startIcon={<ContactPhoneOutlinedIcon />} onClick={open}>
        {label || tx('From contacts')}
      </Button>
      <input ref={file} type="file" accept=".vcf,text/vcard,text/x-vcard" hidden onChange={fromFile} data-testid="vcf-input" />
      <Dialog open={!!fromVcf} onClose={closeChooser} fullWidth maxWidth="xs">
        <DialogTitle>{tx('Choose from contacts')}</DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <TextField fullWidth size="small" autoFocus placeholder={tx('Search name or number')} value={q} onChange={(e) => setQ(e.target.value)} sx={{ p: 1.5 }} />
          <List dense sx={{ maxHeight: 380, overflowY: 'auto' }}>
            {shown.map((c) => (
              <ListItemButton key={c.i} onClick={() => choose(c)}>
                {multiple && (
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Checkbox edge="start" size="small" checked={!!chosen[c.i]} tabIndex={-1} disableRipple />
                  </ListItemIcon>
                )}
                <ListItemText primary={c.name} secondary={c.phone} />
              </ListItemButton>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeChooser}>{tx('Cancel')}</Button>
          {multiple && (
            <Button
              variant="contained"
              disabled={!picked.length}
              onClick={() => {
                onPick(picked.map((k) => fromVcf[k]));
                closeChooser();
              }}
            >
              {tx('Add {{n}}', { n: picked.length })}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};
