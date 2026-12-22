'use client';

import { useState } from 'react';
import Icon from './Icon';
import SmartLink from './SmartLink';
import { useT } from './i18n';
import ProductPreview from './Demos';
import { PRODUCTS } from '../lib/products';

const SHOWN = PRODUCTS.filter((p) => p.showcase);
const OTHERS = PRODUCTS.filter((p) => !p.showcase);

/** Product tabs: an animated preview on one side, what the product does on the other. */
export default function Showcase() {
  const t = useT();
  const [active, setActive] = useState(SHOWN[0].id);
  const p = SHOWN.find((x) => x.id === active);
  return (
    <>
      <div className="product-tabs" role="tablist" aria-label={t('Products')}>
        {SHOWN.map((x) => (
          <button key={x.id} type="button" role="tab" className="product-tab" aria-selected={x.id === active} onClick={() => setActive(x.id)}>
            <Icon name={x.icon} />
            {t(x.title)}
          </button>
        ))}
      </div>

      <div className="showcase" role="tabpanel">
        <ProductPreview key={p.id} product={p} />
        <div className="showcase-copy" key={`copy-${p.id}`}>
          <span className="medallion">
            <Icon name={p.icon} />
          </span>
          <h3>
            {t(p.title)} {p.mobileOnly && <span className="badge" style={{ color: 'var(--gold-deep)' }}>{t('Android app')}</span>}
          </h3>
          <p className="tagline">{t(p.tagline)}</p>
          <p className="summary">{t(p.summary)}</p>
          <ul className="checklist">
            {p.features.slice(0, 4).map((f) => (
              <li key={f}>
                <Icon name="checkCircle" />
                <span>{t(f)}</span>
              </li>
            ))}
          </ul>
          <div className="showcase-actions">
            <SmartLink href={p.demo.href} external={p.demo.external} className="btn btn-navy">
              {t(p.mobileOnly ? p.cta.label : 'Try demo')}
              <Icon name="arrowRight" />
            </SmartLink>
            {p.pricing && (
              <SmartLink href={p.pricing} external={/^https?:/.test(p.pricing)} className="btn btn-outline">
                {t('Pricing')}
              </SmartLink>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-2 more-products">
        {OTHERS.map((o, i) => (
          <div className="reveal" style={{ '--d': `${i * 0.1}s` }} key={o.id}>
            <div className="royal-card more-card">
              <ProductPreview product={o} />
              <div>
                <h3>
                  {t(o.title)} {o.comingSoon && <span className="badge" style={{ color: 'var(--maroon)' }}>{t('Coming soon')}</span>}
                </h3>
                <p>{t(o.summary)}</p>
                <SmartLink href={o.cta.href} className="btn btn-text">
                  {t(o.cta.label)}
                  <Icon name="arrowRight" />
                </SmartLink>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
