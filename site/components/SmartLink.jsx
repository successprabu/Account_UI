import Link from 'next/link';

/**
 * Pages built with Next.js (this site). Links between them move instantly; every other address (login,
 * registration, Book a mahal for now…) is the main app and loads as a normal page.
 */
export const NEXT_PAGES = new Set(['/', '/services', '/mahals', '/pricing', '/about', '/contactus', '/terms', '/moi-calculator']);

const pathOf = (href) => href.split(/[?#]/)[0] || '/';

export default function SmartLink({ href, external, children, ...rest }) {
  if (external || /^https?:|^mailto:|^tel:/.test(href)) {
    const blank = external || /^https?:/.test(href);
    return (
      <a href={href} {...(blank ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
      </a>
    );
  }
  if (NEXT_PAGES.has(pathOf(href))) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
