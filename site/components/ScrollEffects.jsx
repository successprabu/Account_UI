'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Fades sections in as they scroll into view (elements with class "reveal" or "steps"). */
export default function ScrollEffects() {
  const pathname = usePathname();
  useEffect(() => {
    const items = document.querySelectorAll('.reveal:not(.in-view), .steps:not(.in-view)');
    if (!('IntersectionObserver' in window)) {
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
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
