'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import SmartLink from './SmartLink';
import { LANGUAGES, useLang, useT } from './i18n';
import { PRODUCTS } from '../lib/products';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Products' },
  { href: '/mahals', label: 'Book a mahal' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
  { href: '/contactus', label: 'Contact' },
];

/** Signed in on this browser (the app keeps the login in localStorage "user"). */
const useSignedIn = () => {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || 'null');
      setSignedIn(!!u?.token);
    } catch {
      setSignedIn(false);
    }
  }, []);
  return signedIn;
};

/** A button with a small menu that closes on outside click or Escape. */
function Popover({ label, icon, children, className = 'popover-btn', menuLabel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  return (
    <div className="popover" ref={ref}>
      <button type="button" className={className} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {icon}
        {label}
        <Icon name="chevronDown" />
      </button>
      {open && (
        <div className="popover-menu" role="menu" aria-label={menuLabel} onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}

function LanguageMenu() {
  const { lang, setLang } = useLang();
  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  return (
    <Popover label={current.label} icon={<Icon name="language" />} menuLabel="Change language">
      {LANGUAGES.map((l) => (
        <button key={l.code} type="button" role="menuitemradio" aria-checked={l.code === lang} aria-current={l.code === lang} onClick={() => setLang(l.code)}>
          {l.label}
          {l.code === lang && <Icon name="check" className="menu-check" />}
        </button>
      ))}
    </Popover>
  );
}

/** "Try demo": one entry per product with its own way to start. */
export function DemoMenu({ className = 'btn btn-gold btn-sm' }) {
  const t = useT();
  return (
    <Popover label={t('Try Demo')} className={className} menuLabel={t('Try Demo')}>
      {PRODUCTS.filter((p) => p.demo).map((p) => (
        <SmartLink key={p.id} href={p.demo.href} external={p.demo.external} role="menuitem" className="demo-item">
          <span className="menu-dot" style={{ background: p.color }} />
          <span>
            <b>{t(p.title)}</b>
            <span className="menu-sub">{t(p.demo.label)}</span>
          </span>
        </SmartLink>
      ))}
    </Popover>
  );
}

export default function Header() {
  const t = useT();
  const { lang, setLang } = useLang();
  const pathname = usePathname();
  const signedIn = useSignedIn();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const current = (href) => (href === '/' ? pathname === '/' : pathname?.startsWith(href)) ? 'page' : undefined;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`site-header${scrolled || open ? ' scrolled' : ''}`}>
        <div className="container">
          <SmartLink href="/" className="brand" aria-label="MySuccess Technologies, home">
            <img src="/logo-badge.webp" alt="" width="34" height="37" />
            <span className="brand-name">
              <b className="gold-text">MySuccess</b>
              <small>TECHNOLOGIES</small>
            </span>
          </SmartLink>

          <nav className="main-nav" aria-label="Main">
            {NAV.map((n) => (
              <SmartLink key={n.href} href={n.href} aria-current={current(n.href)}>
                {t(n.label)}
              </SmartLink>
            ))}
          </nav>

          <div className="header-actions">
            <div className="hide-md">
              <LanguageMenu />
            </div>
            {signedIn ? (
              <a className="btn btn-gold btn-sm hide-sm" href="/dashboard">
                {t('My dashboard')}
              </a>
            ) : (
              <>
                <a className="header-link hide-md" href="/login">
                  {t('Login')}
                </a>
                <div className="hide-sm">
                  <DemoMenu />
                </div>
              </>
            )}
          </div>
          <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t('Close') : 'Menu'} onClick={() => setOpen((v) => !v)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </header>

      {open && (
        <div className="drawer" id="mobile-menu">
          <nav aria-label="Main">
            {NAV.map((n) => (
              <SmartLink key={n.href} href={n.href} aria-current={current(n.href)} onClick={() => setOpen(false)}>
                {t(n.label)}
              </SmartLink>
            ))}
          </nav>
          <div className="drawer-actions">
            {signedIn ? (
              <a className="btn btn-gold" href="/dashboard">
                {t('My dashboard')}
              </a>
            ) : (
              <>
                <DemoMenu className="btn btn-gold" />
                <a className="btn btn-ghost" href="/login">
                  {t('Login')}
                </a>
              </>
            )}
          </div>
          <div className="lang-grid" role="group" aria-label="Language">
            {LANGUAGES.map((l) => (
              <button key={l.code} type="button" aria-pressed={l.code === lang} onClick={() => setLang(l.code)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
