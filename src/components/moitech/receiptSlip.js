import { brandLine } from './brand';
/**
 * Moi receipt slips for small thermal printers (58 mm or 80 mm roll).
 * The slip is a tiny HTML page printed through the browser, so Tamil and the other scripts print
 * correctly on any printer the computer or phone can print to (USB thermal printers, or on Android
 * the RawBT / printer-maker print service for Bluetooth printers).
 */

const KEY = 'digimoi-slip';

export const DEFAULT_SLIP = { auto: false, width: 58 };

export const readSlipSettings = () => {
  try {
    return { ...DEFAULT_SLIP, ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
  } catch {
    return { ...DEFAULT_SLIP };
  }
};

export const saveSlipSettings = (s) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: the setting lasts for this page only */
  }
};

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const when = (d) => {
  const x = d ? new Date(d) : new Date();
  return (isNaN(x.getTime()) ? new Date() : x).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

/**
 * The slip page. `entry` is the saved receipt; `fn` the function (name, persons, date, hall);
 * `labels` the words in the user's language.
 */
/** brand: Premium print line { name, phone, line } shown at the foot instead of MySuccess (optional). */
export const slipHtml = (entry, fn, width = 58, labels = {}, brand = null) => {
  const L = {
    title: 'Moi receipt',
    no: 'No.',
    name: 'Name',
    village: 'Village',
    old: 'Old',
    new: 'New',
    total: 'Total',
    paid: 'Paid by',
    cash: 'Cash',
    online: 'Online',
    thanks: 'Thank you for your blessings',
    ...labels,
  };
  const mm = width === 80 ? 80 : 58;
  const no = entry?.id ? `#${entry.id}` : entry?.clientRef ? `#${String(entry.clientRef).slice(-6).toUpperCase()}` : '';
  const fullName = [entry?.initial, entry?.name].filter(Boolean).join('. ');
  const row = (k, v, strong) => `<tr><td>${esc(k)}</td><td class="r${strong ? ' b' : ''}">${esc(v)}</td></tr>`;
  const fnDate = fn?.functionDate ? new Date(fn.functionDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(L.title)} ${esc(no)}</title>
<style>
@page { size: ${mm}mm auto; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { width: ${mm}mm; padding: 3mm ${mm === 80 ? 4 : 2.5}mm 6mm; font-family: 'Noto Sans Tamil', 'Latha', 'Nirmala UI', Arial, sans-serif; font-size: ${mm === 80 ? 13 : 11.5}px; color: #000; line-height: 1.35; }
.c { text-align: center; }
.fn { font-weight: 800; font-size: 1.2em; }
.muted { font-size: 0.9em; }
hr { border: 0; border-top: 1px dashed #000; margin: 2mm 0; }
table { width: 100%; border-collapse: collapse; }
td { padding: 0.4mm 0; vertical-align: top; }
.r { text-align: right; }
.b { font-weight: 800; }
.total td { font-size: 1.35em; font-weight: 800; padding-top: 1mm; }
.name { font-size: 1.15em; font-weight: 800; word-break: break-word; }
</style></head><body>
${fn?.functionName ? `<div class="c fn">${esc(fn.functionName)}</div>` : ''}
${fn?.funPersionNames ? `<div class="c">${esc(fn.funPersionNames)}</div>` : ''}
${fnDate || fn?.mahalName ? `<div class="c muted">${esc([fnDate, fn?.mahalName].filter(Boolean).join(' · '))}</div>` : ''}
<hr>
<table><tr><td class="b">${esc(L.title)}</td><td class="r">${esc(no)}</td></tr></table>
<div class="muted">${esc(when(entry?.createdDt))}</div>
<hr>
<div class="name">${esc(fullName)}</div>
${entry?.villageName ? `<div>${esc(entry.villageName)}</div>` : ''}
<hr>
<table>
${Number(entry?.oldAmount) ? row(L.old, money(entry.oldAmount)) : ''}
${Number(entry?.newAmount) ? row(L.new, money(entry.newAmount)) : ''}
<tr class="total"><td>${esc(L.total)}</td><td class="r">${esc(money(entry?.amount))}</td></tr>
${row(L.paid, entry?.payMode === 'Online' ? L.online : L.cash)}
</table>
<hr>
<div class="c b">🙏 ${esc(L.thanks)}</div>
<div class="c muted" style="margin-top:2mm">${brand?.name ? esc(brandLine(brand)) : 'DigiMoi · mysuccessai.in'}</div>
</body></html>`;
};

/** Prints the slip through a hidden frame (the browser's print window opens; choose the slip printer once). */
export const printSlip = (entry, fn, { width = 58, labels, brand = null } = {}) => {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(frame);
  const doc = frame.contentWindow?.document;
  if (!doc) {
    frame.remove();
    return false;
  }
  doc.open();
  doc.write(slipHtml(entry, fn, width, labels, brand));
  doc.close();
  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    frame.remove();
  };
  const go = () => {
    // Some browsers return from print() before the print window closes, so remove the frame afterwards.
    frame.contentWindow.addEventListener('afterprint', () => setTimeout(remove, 500));
    setTimeout(remove, 60000);
    frame.contentWindow.focus();
    frame.contentWindow.print();
  };
  // Give the page a moment to lay out (fonts) before printing.
  setTimeout(go, 250);
  return true;
};
