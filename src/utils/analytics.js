import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Google Analytics 4 for the website, plus a title and description for each public page.
 * The gtag script is loaded in index.html; everything here is a no-op when it is missing (tests, ad blockers).
 * Private links (moi, live totals, invitations) are reported without their token, and query strings are never sent.
 */

export const GA_ID = 'G-XSPBHR3HSZ';

const gtag = (...args) => {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') window.gtag(...args);
};

const PRIVATE = [
  [/^\/(moi|live|invite)\/[^/]+/, '/$1/:token'],
  [/^\/purchase\/[^/]+/, '/purchase/:id'],
];

/** The path as we report it: no query string, no private tokens. */
export const cleanPath = (pathname) => PRIVATE.reduce((p, [re, to]) => p.replace(re, to), pathname || '/');

const location = (path) => `${window.location.origin}${path}`;

/** Send an event, e.g. track('sign_up', { method: 'digimoi' }). */
export const track = (name, params = {}) => {
  if (typeof window === 'undefined') return;
  gtag('event', name, { page_location: location(cleanPath(window.location.pathname)), ...params });
};

/* ------------------------------------------------------------------ page titles and descriptions */

const DEFAULT_TITLE = 'My Success';
const DEFAULT_DESCRIPTION =
  'MySuccess helps businesses modernize, go digital and grow with AI. DigiMoi, Mahal Management and School ERP in six languages.';

export const PAGE_META = {
  '/': [
    'MySuccess Technologies | Mahal Management, School ERP & DigiMoi Software',
    'Simple software for marriage halls, schools and families: Mahal Management hall booking, School Website with ERP and DigiMoi moi accounting, in six Indian languages.',
  ],
  '/services': [
    'Products | Mahal Management, School ERP, DigiMoi & Custom Software',
    'See our products working: online marriage hall booking, school website with ERP, DigiMoi moi and function accounting, and custom software with AI.',
  ],
  '/pricing': ['Pricing | MySuccess Technologies', 'Plans for Mahal Management, School ERP and DigiMoi. Start free, then pay by UPI, card or net banking.'],
  '/mahals': [
    'Book a Marriage Hall Online | Check Free Dates & Prices',
    'Find a marriage hall for your wedding, reception or birthday. See free dates, compare price and capacity, and send a booking request in minutes.',
  ],
  '/mahals/status': ['Check My Hall Booking | Mahal Management', 'Check the status of your marriage hall booking with your booking number and phone.'],
  '/mahal-reg': [
    'Marriage Hall Booking Software | Mahal Management',
    'Manage your marriage hall online: bookings, a calendar that stops double bookings, advance and balance payments, expenses and reports. First month free.',
  ],
  '/purchase': [
    'DigiMoi | மொய் கணக்கு App – Moi & Function Accounting',
    'Record moi entries in minutes with Tamil typing, track function expenses, and get PDF/Excel reports and a handover summary for the family.',
  ],
  '/contactus': ['Contact Us | MySuccess Technologies', 'Talk to MySuccess about Mahal Management, School ERP, DigiMoi or custom software. Free consultation.'],
  '/about': ['About Us | MySuccess Technologies', 'MySuccess Technologies builds practical, reliable software that moves businesses, schools and families from paper to digital.'],
  '/download-app': ['Download the MySuccess App for Android', 'Get the MySuccess app for DigiMoi and Mahal Management on your Android phone.'],
  '/user-guide': ['User Guides | MySuccess', 'Step-by-step guides for DigiMoi, Mahal Management and School ERP.'],
  '/privacy': ['Privacy Policy | MySuccess Technologies', 'How MySuccess collects, uses and protects your data.'],
};
const OUR_TITLES = new Set(Object.values(PAGE_META).map(([t]) => t));

const setDescription = (text) => {
  let tag = document.querySelector('meta[name="description"]');
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', 'description');
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', text);
};

/** Sets the title and description for our public pages; leaves pages that set their own title alone. */
export const applyPageMeta = (pathname) => {
  const meta = PAGE_META[pathname.replace(/\/+$/, '') || '/'];
  if (meta) {
    document.title = meta[0];
    setDescription(meta[1]);
  } else if (OUR_TITLES.has(document.title)) {
    document.title = DEFAULT_TITLE;
    setDescription(DEFAULT_DESCRIPTION);
  }
};

/* ------------------------------------------------------------------ tracker */

const contactClick = (e) => {
  const a = e.target?.closest?.('a[href]');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (/wa\.me|whatsapp\.com|^whatsapp:/i.test(href)) track('whatsapp_click');
  else if (href.startsWith('tel:')) track('phone_click');
  else if (href.startsWith('mailto:')) track('email_click');
};

/** Mount once inside the router: page titles, a page_view per route and WhatsApp/phone/email click events. */
export const PageTracker = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    document.addEventListener('click', contactClick, true);
    return () => document.removeEventListener('click', contactClick, true);
  }, []);

  useEffect(() => {
    applyPageMeta(pathname);
    const path = cleanPath(pathname);
    // Keep GA's own automatic events (scrolls, outbound links) on the cleaned address too.
    gtag('config', GA_ID, { page_location: location(path), send_page_view: false });
    gtag('event', 'page_view', { page_location: location(path), page_title: document.title });
  }, [pathname]);

  return null;
};
