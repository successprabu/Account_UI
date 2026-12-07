'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { LangProvider } from './i18n';
import Header from './Header';
import Footer from './Footer';
import AskUs from './AskUs';
import ScrollEffects from './ScrollEffects';

/** Sends a GA4 page view for every public page (the app sends its own). */
function PageView() {
  const pathname = usePathname();
  useEffect(() => {
    const send = () =>
      window.gtag?.('event', 'page_view', { page_location: window.location.origin + pathname, page_title: document.title });
    if (window.gtag) send();
    else {
      const id = setTimeout(send, 1500);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [pathname]);
  return null;
}

/** Everything every public page shares: language, header, footer, help buttons. */
export default function Providers({ children }) {
  return (
    <LangProvider>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <AskUs />
      <ScrollEffects />
      <PageView />
    </LangProvider>
  );
}
