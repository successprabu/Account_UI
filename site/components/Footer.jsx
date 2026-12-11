'use client';

import SmartLink from './SmartLink';
import { useT } from './i18n';
import { CONTACT, PRODUCTS } from '../lib/products';

export default function Footer() {
  const t = useT();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="brand footer-logo">
              <img src="/logo-badge.webp" alt="" width="44" height="48" />
              <span className="brand-name">
                <b className="gold-text">MySuccess</b>
                <small>TECHNOLOGIES</small>
              </span>
            </span>
            <p>{t('We help businesses modernize, go digital and grow with AI, in English and five Indian languages.')}</p>
          </div>
          <div className="footer-col">
            <h3>{t('Products')}</h3>
            <ul>
              {PRODUCTS.map((p) => (
                <li key={p.id}>
                  <SmartLink href={p.cta.href} external={p.cta.external}>
                    {t(p.title)}
                    {p.comingSoon ? ` (${t('coming soon')})` : ''}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h3>{t('Company')}</h3>
            <ul>
              <li>
                <SmartLink href="/about">{t('About')}</SmartLink>
              </li>
              <li>
                <SmartLink href="/pricing">{t('Pricing')}</SmartLink>
              </li>
              <li>
                <SmartLink href="/mahals">{t('Book a mahal')}</SmartLink>
              </li>
              <li>
                <SmartLink href="/user-guide">{t('User guides')}</SmartLink>
              </li>
              <li>
                <SmartLink href="/download-app">{t('Get the Android app')}</SmartLink>
              </li>
              <li>
                <SmartLink href="/moi-calculator">{t('Moi calculator')}</SmartLink>
              </li>
              <li>
                <SmartLink href="/terms">{t('Terms and conditions')}</SmartLink>
              </li>
              <li>
                <SmartLink href="/privacy">Privacy policy</SmartLink>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>{t('Contact')}</h3>
            <ul>
              <li>
                <a href={`tel:${CONTACT.phoneTel}`}>{CONTACT.phoneDisplay}</a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.supportEmail}`}>{CONTACT.supportEmail}</a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              <li>{t(CONTACT.city)}</li>
              <li>{t(CONTACT.hours)}</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} MySuccess Technologies. {t('All rights reserved.')}
          </span>
          <span>mysuccessai.in</span>
        </div>
      </div>
    </footer>
  );
}
