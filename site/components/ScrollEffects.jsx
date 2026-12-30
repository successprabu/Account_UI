'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Fades sections in as they scroll into view (elements with class "reveal" or "steps"). */
export default function ScrollEffects() {
  const pathname = usePathname();
  useEffect(() => {
    const items = document.querySelectorAll('.reveal:not(.in-view), .steps:not(.in-view)');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('in-view'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in-view');
            io.unobserve(e.target);
          }
        }),
      // Even a section taller than the viewport must be able to reveal.
      { rootMargin: '0px 0px -4% 0px', threshold: 0 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
