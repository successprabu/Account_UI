'use client';

import { useEffect, useState } from 'react';
import Icon, { WhatsAppIcon } from '../../components/Icon';
import { PageHero } from '../../components/Sections';
import { useT } from '../../components/i18n';
import { call, track } from '../../lib/api';
import { CONTACT, PRODUCTS } from '../../lib/products';

const TOPICS = ['Website or custom software', 'Digitizing my business', 'AI and automation', ...PRODUCTS.map((p) => p.title), 'Pricing and plans', 'Help with my account', 'Something else'];
const EMPTY = { name: '', phone: '', email: '', topic: TOPICS[0], message: '', website: '' };

/** Name and mobile of the person signed in on this browser, if any (the app keeps it in localStorage "user"). */
const me = () => {
  try {
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    return u?.token ? u : null;
  } catch {
    return null;
  }
};

function Field({ id, label, error, hint, required, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {(error || hint) && (
        <small id={`${id}-note`} className={error ? 'field-error' : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}

export default function ContactPage() {
  const t = useT();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState('');
  const [saveError, setSaveError] = useState('');

  // ?topic=… from a product link; signed-in users get their name and mobile filled in.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('topic');
    const u = me();
    const topic = TOPICS.includes(requested) ? requested : u ? 'Help with my account' : EMPTY.topic;
    setForm((f) => ({ ...f, topic, name: f.name || u?.name || '', phone: f.phone || u?.primary_phone || '' }));
  }, []);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = 'Please enter your name';
    if (form.phone && !/^[+\d][\d\s-]{7,}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email address';
    if (!form.phone.trim() && !form.email.trim()) er.phone = 'Give a phone number or email so we can reply';
    if (!form.message.trim()) er.message = 'Please write a short message';
    setErrors(er);
    const first = ['name', 'phone', 'email', 'message'].find((k) => er[k]);
    if (first) document.getElementById(`contact-${first}`)?.focus();
    return !first;
  };

  const body = () =>
    [`Name: ${form.name}`, form.phone && `Phone: ${form.phone}`, form.email && `Email: ${form.email}`, `Topic: ${form.topic}`, '', form.message]
      .filter(Boolean)
      .join('\n');

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    setSaveError('');
    const res = await call('Enquiry/Submit', {
      method: 'POST',
      body: { name: form.name, phone: form.phone || null, email: form.email || null, topic: form.topic, message: form.message, website: form.website || '' },
    });
    setSending(false);
    if (res.ok) {
      track('generate_lead', { topic: form.topic });
      setSaved(t(res.message || 'Thank you. We will reply within one working day.'));
      setForm({ ...EMPTY, topic: form.topic });
    } else {
      setSaveError(t(res.message || 'Something went wrong. Please try again.'));
    }
  };

  const sendWhatsApp = () => {
    if (!validate()) return;
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(body())}`, '_blank', 'noopener,noreferrer');
  };
  const sendEmail = () => {
    if (!validate()) return;
    window.location.href = `mailto:${CONTACT.supportEmail}?cc=${CONTACT.email}&subject=${encodeURIComponent(`[MySuccess] ${form.topic}`)}&body=${encodeURIComponent(body())}`;
  };

  const cards = [
    { icon: 'phone', label: 'Call us', value: CONTACT.phoneDisplay, href: `tel:${CONTACT.phoneTel}` },
    { icon: 'wa', label: 'WhatsApp', value: CONTACT.phoneDisplay, href: `https://wa.me/${CONTACT.whatsapp}` },
    { icon: 'mail', label: 'Email', value: CONTACT.supportEmail, href: `mailto:${CONTACT.supportEmail}` },
    { icon: 'mail', label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: 'pin', label: 'Office', value: t(CONTACT.city) },
    { icon: 'calendar', label: 'Hours', value: t(CONTACT.hours) },
  ];
  const custom = form.topic === 'Custom Software';

  return (
    <>
      <PageHero
        eyebrow={t('Contact us')}
        title={t('How can we help?')}
        intro={t('Questions about a product, pricing or your account. Call, WhatsApp or send us a message below.')}
      />
      <section className="section section-ivory section-lifted contact-section">
        <div className="container contact-grid lift">
          <div className="contact-cards">
            {cards.map((c) => (
              <div key={c.value} className="royal-card contact-tile">
                <span className="medallion sm">{c.icon === 'wa' ? <WhatsAppIcon /> : <Icon name={c.icon} />}</span>
                <span>
                  <small>{t(c.label)}</small>
                  {c.href ? (
                    <a href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      {c.value}
                    </a>
                  ) : (
                    <b>{c.value}</b>
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="royal-card form-card">
            <h2>{t('Send a message')}</h2>
            <p className="form-intro">{t('We reply within one working day by phone, email or WhatsApp.')}</p>
            {saved ? (
              <div className="notice success" role="status">
                <Icon name="checkCircle" />
                <div>
                  <p>{saved}</p>
                  <button type="button" className="btn btn-text" onClick={() => setSaved('')}>
                    {t('Send another message')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                {/* Left empty by people; bots fill it in. */}
                <div className="hp" aria-hidden="true">
                  <label htmlFor="contact-website">{t('Website')}</label>
                  <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                </div>
                <div className="form-grid">
                  <Field id="contact-name" label={t('Your name')} required error={errors.name && t(errors.name)}>
                    <input id="contact-name" value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'contact-name-note' : undefined} />
                  </Field>
                  <Field id="contact-phone" label={t('Phone number')} error={errors.phone && t(errors.phone)}>
                    <input id="contact-phone" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'contact-phone-note' : undefined} />
                  </Field>
                  <Field id="contact-email" label={t('Email')} error={errors.email && t(errors.email)}>
                    <input id="contact-email" value={form.email} onChange={set('email')} autoComplete="email" inputMode="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'contact-email-note' : undefined} />
                  </Field>
                  <Field id="contact-topic" label={t('Topic')}>
                    <select id="contact-topic" value={form.topic} onChange={set('topic')}>
                      {TOPICS.map((tp) => (
                        <option key={tp} value={tp}>
                          {t(tp)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <div className="span-2">
                    <Field
                      id="contact-message"
                      label={t('Message')}
                      required
                      error={errors.message && t(errors.message)}
                      hint={custom ? t('A few lines is enough. We will call you to understand the details.') : undefined}
                    >
                      <textarea
                        id="contact-message"
                        rows={5}
                        value={form.message}
                        onChange={set('message')}
                        placeholder={custom ? t('What does your business do, how do you work today, and what should the software do for you?') : undefined}
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message || custom ? 'contact-message-note' : undefined}
                      />
                    </Field>
                  </div>
                </div>
                {saveError && (
                  <p className="notice error" role="alert">
                    {saveError}
                  </p>
                )}
                <div className="form-actions">
                  <button type="submit" className="btn btn-gold" disabled={sending}>
                    {t(sending ? 'Sending…' : 'Send message')}
                    {!sending && <Icon name="arrowRight" />}
                  </button>
                  <span className="or">{t('or')}</span>
                  <button type="button" className="btn btn-outline" onClick={sendWhatsApp} disabled={sending}>
                    <WhatsAppIcon />
                    {t('WhatsApp')}
                  </button>
                  <button type="button" className="btn btn-text" onClick={sendEmail} disabled={sending}>
                    {t('Use my email app')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
