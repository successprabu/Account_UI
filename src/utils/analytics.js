import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import PAGES from '../seo/pages.json';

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

/** Titles and descriptions of the public pages. The same file is used by public/server.js, so Google gets them in the first HTML. */
export const PAGE_META = Object.fromEntries(Object.entries(PAGES).map(([path, p]) => [path, [p.title, p.description]]));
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
