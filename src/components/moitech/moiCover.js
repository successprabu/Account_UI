/**
 * Front page of the printed Moi book: the function, the couple (or the family hosting it), date and
 * venue, with a gold frame, a religious symbol of the family's choice and an optional couple photo.
 * Plain HTML/CSS/SVG so it prints the same from the browser and from the app's PDF.
 * The mobile app has the same file (src/utils/moiCover.ts): keep both in step.
 */

export const SYMBOLS = ['pillaiyar', 'lamp', 'om', 'cross', 'crescent', 'none'];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GOLD = '#a87b1f';

/** "Arun & Priya", "Arun weds Priya", "அருண் மற்றும் பிரியா" → ["Arun", "Priya"]. */
export const splitCouple = (names) => {
  const parts = String(names || '')
    .split(/\s*(?:&|\+|\bweds\b|\bwith\b|\band\b|மற்றும்|திருமணம்|–|—|,|\/|\s-\s)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length >= 2 ? [parts[0], parts[1]] : [parts[0] || '', ''];
};

const longDay = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '');

/** Starting values for the cover, from the function. */
export const defaultCover = (fn = {}) => {
  const [groom, bride] = splitCouple(fn.funPersionNames);
  return {
    title: fn.functionName || '',
    groom,
    bride,
    date: longDay(fn.functionDate),
    venue: fn.mahalName || '',
    hosts: '',
    symbol: 'pillaiyar',
    photo: '',
    showTotals: true,
  };
};

const symbolSvg = (symbol) => {
  switch (symbol) {
    case 'pillaiyar':
      return `<div class="sym-text" style="font-size:54px">உ</div>`;
    case 'om':
      return `<div class="sym-text" style="font-size:40px">ஓம்</div>`;
    case 'lamp':
      // Kuthuvilakku (brass lamp) with three flames.
      return `<svg width="70" height="86" viewBox="0 0 70 86" aria-hidden="true">
        <g fill="${GOLD}">
          <path d="M35 4c3 5 4 8 0 12c-4-4-3-7 0-12z" fill="#e8a317"/>
          <path d="M14 24c2.5 4 3 6.5 0 9.5c-3-3-2.5-5.5 0-9.5z" fill="#e8a317"/>
          <path d="M56 24c2.5 4 3 6.5 0 9.5c-3-3-2.5-5.5 0-9.5z" fill="#e8a317"/>
          <path d="M8 36h54c-3 6-13 9-27 9S11 42 8 36z"/>
          <rect x="31" y="16" width="8" height="20" rx="3"/>
          <rect x="32" y="45" width="6" height="22"/>
          <ellipse cx="35" cy="56" rx="9" ry="4"/>
          <path d="M20 80c0-8 7-13 15-13s15 5 15 13z"/>
          <rect x="16" y="79" width="38" height="5" rx="2"/>
        </g></svg>`;
    case 'cross':
      return `<svg width="46" height="70" viewBox="0 0 46 70" aria-hidden="true"><path fill="${GOLD}" d="M19 2h8v18h17v8H27v40h-8V28H2v-8h17z"/></svg>`;
    case 'crescent':
      return `<svg width="70" height="70" viewBox="0 0 70 70" aria-hidden="true"><path fill="${GOLD}" d="M40 6a29 29 0 1 0 0 58a24 24 0 1 1 0-58z"/><path fill="${GOLD}" d="M52 22l2.6 7.6h8l-6.5 4.7l2.5 7.7l-6.6-4.8l-6.5 4.8l2.5-7.7l-6.5-4.7h8z"/></svg>`;
    default:
      return '';
  }
};

// Gold corner ornament (a paisley-like flourish), turned for each corner.
const corner = (rot, pos) => `<svg class="corner" style="${pos};transform:rotate(${rot}deg)" width="110" height="110" viewBox="0 0 110 110" aria-hidden="true">
  <g fill="none" stroke="${GOLD}" stroke-width="2">
    <path d="M14 62c0-26 22-48 48-48" stroke-width="1.5"/>
    <path d="M22 70c0-26 22-48 48-48" stroke-width="1"/>
    <path d="M24 46c0-13 10-22 22-22c-2 8-8 13-15 14c-4 1-6 4-7 8z" fill="${GOLD}" fill-opacity="0.25"/>
    <circle cx="20" cy="20" r="4" fill="${GOLD}"/>
    <circle cx="34" cy="14" r="2" fill="${GOLD}"/><circle cx="14" cy="34" r="2" fill="${GOLD}"/>
  </g></svg>`;

export const COVER_CSS = `
  .moi-cover{position:relative;height:271mm;page-break-after:always;break-after:page;display:flex;flex-direction:column;align-items:center;
    justify-content:center;text-align:center;padding:22mm 18mm;box-sizing:border-box;background:#fffaf0;
    font-family:"Noto Serif Tamil","Noto Sans Tamil","Latha","Nirmala UI",Georgia,serif;color:#3b2a10}
  .moi-cover .frame{position:absolute;inset:6mm;border:2.5px solid ${GOLD};border-radius:4px}
  .moi-cover .frame2{position:absolute;inset:9mm;border:1px solid ${GOLD};border-radius:2px}
  .moi-cover .corner{position:absolute}
  .moi-cover .sym-text{color:${GOLD};font-weight:700;line-height:1}
  .moi-cover .kicker{color:${GOLD};font-size:15px;font-weight:700;margin-top:10px}
  .moi-cover .title{font-size:30px;font-weight:800;margin:6px 0 2px}
  .moi-cover .divider{width:60%;height:14px;margin:10px auto;background:
    linear-gradient(${GOLD},${GOLD}) center/100% 1px no-repeat}
  .moi-cover .divider span{display:inline-block;background:#fffaf0;padding:0 10px;color:${GOLD};font-size:14px;line-height:14px}
  .moi-cover .photo{width:150px;height:150px;border-radius:50%;object-fit:cover;border:4px solid ${GOLD};margin:8px auto 10px;display:block}
  .moi-cover .names{display:flex;flex-direction:column;align-items:center;gap:4px;margin:8px 0}
  .moi-cover .role{font-size:13px;color:#7a5a1a}
  .moi-cover .name{font-size:34px;font-weight:800;color:#6b1d1d;line-height:1.15}
  .moi-cover .weds{font-size:22px;color:${GOLD};margin:2px 0}
  .moi-cover .when{font-size:17px;font-weight:700;margin-top:12px}
  .moi-cover .where{font-size:15px;margin-top:4px}
  .moi-cover .hosts{font-size:14px;margin-top:14px;color:#4b3a1a}
  .moi-cover .totals{display:flex;gap:10mm;justify-content:center;margin-top:16px;font-size:13px}
  .moi-cover .totals b{display:block;font-size:20px;color:#6b1d1d}
  .moi-cover .brand{position:absolute;bottom:13mm;left:0;right:0;font-size:10px;color:#8a7650}
`;

/**
 * The cover page HTML. `c` from defaultCover (edited by the family); `labels` the fixed words in
 * the user's language; `totals` { givers, villages, amount } shown when c.showTotals.
 */
export const coverHtml = (c, labels = {}, totals = null) => {
  const L = { book: 'Moi book', groom: 'Groom', bride: 'Bride', weds: 'weds', hosts: 'With best compliments from', givers: 'Givers', villages: 'Villages', total: 'Total moi', ...labels };
  const couple = c.groom && c.bride;
  const single = !couple && (c.groom || c.bride);
  const amount = totals ? `₹${Math.round(Number(totals.amount) || 0).toLocaleString('en-IN')}` : '';
  return `<section class="moi-cover">
    <div class="frame"></div><div class="frame2"></div>
    ${corner(0, 'top:10mm;left:10mm')}${corner(90, 'top:10mm;right:10mm')}${corner(180, 'bottom:10mm;right:10mm')}${corner(270, 'bottom:10mm;left:10mm')}
    ${symbolSvg(c.symbol)}
    <div class="kicker">${esc(L.book)}</div>
    ${c.title ? `<div class="title">${esc(c.title)}</div>` : ''}
    <div class="divider"><span>❖</span></div>
    ${c.photo ? `<img class="photo" src="${esc(c.photo)}" alt="">` : ''}
    ${couple ? `<div class="names">
        <div class="role">${esc(L.groom)}</div><div class="name">${esc(c.groom)}</div>
        <div class="weds">❦ ${esc(L.weds)} ❦</div>
        <div class="role">${esc(L.bride)}</div><div class="name">${esc(c.bride)}</div>
      </div>` : single ? `<div class="names"><div class="name">${esc(c.groom || c.bride)}</div></div>` : ''}
    <div class="divider"><span>✦</span></div>
    ${c.date ? `<div class="when">${esc(c.date)}</div>` : ''}
    ${c.venue ? `<div class="where">${esc(c.venue)}</div>` : ''}
    ${c.hosts ? `<div class="hosts">${esc(L.hosts)}<br><b>${esc(c.hosts)}</b></div>` : ''}
    ${c.showTotals && totals ? `<div class="totals"><div><b>${Number(totals.givers || 0).toLocaleString('en-IN')}</b>${esc(L.givers)}</div>
      <div><b>${Number(totals.villages || 0).toLocaleString('en-IN')}</b>${esc(L.villages)}</div><div><b>${amount}</b>${esc(L.total)}</div></div>` : ''}
    <div class="brand">DigiMoi · mysuccessai.in</div>
  </section>`;
};
