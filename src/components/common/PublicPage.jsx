import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import PageLoader from './PageLoader';

// The address the browser first opened. If the server sent the app for this address, the new public page
// (built with Next.js in site/) is missing, so the old screen is shown instead of reloading in a loop.
const FIRST_PATH = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/';

/**
 * A public page that now lives in the Next.js site (Home, and more pages as they move). Reached by a link inside
 * the app, it loads that page from the server; opened directly with no Next.js page there, it shows `fallback`.
 */
const PublicPage = ({ fallback }) => {
  const { pathname, search, hash } = useLocation();
  const here = pathname.replace(/\/+$/, '') || '/';
  // In tests (no server) the old screen is always shown.
  const servedByApp = here === FIRST_PATH || import.meta.env.MODE === 'test';
  useEffect(() => {
    if (!servedByApp) window.location.assign(`${pathname}${search}${hash}`);
  }, [servedByApp, pathname, search, hash]);
  return servedByApp ? fallback : <PageLoader />;
};

export default PublicPage;
