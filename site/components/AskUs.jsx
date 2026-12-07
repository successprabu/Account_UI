'use client';

import { useEffect, useRef, useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import { useT } from './i18n';
// Same built-in answers and WhatsApp link as the chat in the app.
import { WHATSAPP_URL, faqAnswer } from '../../src/components/public/supportFaq';

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://successapi.azurewebsites.net/api/').replace(/\/?$/, '/');
const STORE = 'supportChat';
const HISTORY = 12;
const GREETING = {
  from: 'ai',
  greet: true,
  text: 'Vanakkam! 👋 I am the MySuccess assistant. Ask me about DigiMoi, Mahal Management, School Website & ERP, custom software, prices or demos. You can write in English or தமிழ்.',
};
const CHIPS = ['What is DigiMoi?', 'Mahal booking software', 'School ERP price', 'Construction app', 'Custom software', 'Talk to a person'];
const OWN = /^https:\/\/(www\.)?(mysuccessai\.in|mysuccess\.azurewebsites\.net)/;
const URL_RE = /(https?:\/\/[^\s)]+[^\s).,;:!?'"])/g;

const api = async (path, init) => {
  try {
    // Content-Type only when sending JSON, so the status check is a simple request (no CORS preflight).
    const res = await fetch(API + path, init?.body ? { ...init, headers: { 'Content-Type': 'application/json' } } : init);
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok && body.result !== false, data: body.data };
  } catch {
    return { ok: false };
  }
};

const load = () => {
  try {
    const s = JSON.parse(sessionStorage.getItem(STORE) || 'null');
    return Array.isArray(s?.messages) && s.messages.length ? s.messages : null;
  } catch {
    return null;
  }
};

const Linkified = ({ text }) =>
  String(text)
    .split(URL_RE)
    .map((part, i) =>
      /^https?:\/\//.test(part) ? (
        <a key={i} href={OWN.test(part) ? part.replace(OWN, '') || '/' : part} {...(OWN.test(part) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
          {part.replace(OWN, '')}
        </a>
      ) : (
        <span key={i}>{part}</span>
      ),
    );

/** WhatsApp button and the "Ask us" chat (AI answers when switched on, built-in answers otherwise). */
export default function AskUs() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [ai, setAi] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    const saved = load();
    if (saved) setMessages(saved);
    api('SupportAi/Status').then((r) => setAi(!!(r.ok && r.data?.enabled)));
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ messages }));
    } catch {
      /* private mode */
    }
    listRef.current?.scrollTo?.({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  const send = async (raw) => {
    const message = (raw ?? text).trim().slice(0, 1000);
    if (!message || busy) return;
    setText('');
    const before = messages;
    setMessages([...before, { from: 'me', text: message }]);
    setBusy(true);
    let reply = { from: 'ai', text: faqAnswer(message), offline: true };
    if (ai) {
      const history = before
        .filter((m) => !m.greet)
        .slice(-HISTORY)
        .map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', text: m.text }));
      const r = await api('SupportAi/Chat', { method: 'POST', body: JSON.stringify({ message, history, page: window.location.pathname }) });
      if (r.ok && r.data?.reply) reply = { from: 'ai', text: r.data.reply };
    } else {
      await new Promise((r) => setTimeout(r, 350));
    }
    setBusy(false);
    setMessages((m) => [...m, reply]);
  };

  return (
    <>
      {!open && (
        <div className="float-help">
          <a className="float-wa" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label={t('WhatsApp us')} title={t('WhatsApp us')}>
            <WhatsAppIcon />
          </a>
          <button type="button" className="ask-btn" onClick={() => setOpen(true)}>
            <Icon name="sparkles" />
            {t('Ask us')}
          </button>
        </div>
      )}
      {open && (
        <section className="chat" aria-label="MySuccess help chat">
          <div className="chat-head">
            <img src="/logo-mark.webp" alt="" width="32" height="29" />
            <div>
              <b>MySuccess</b>
              <small>{ai ? t('Ask us anything') : t('Quick answers')}</small>
            </div>
            <button type="button" className="chat-x" onClick={() => setOpen(false)} aria-label={t('Close')}>
              <Icon name="close" />
            </button>
          </div>
          <div className="chat-list" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <p key={i} className={`msg ${m.from === 'me' ? 'me' : 'them'}`}>
                <Linkified text={m.greet ? t(m.text) : m.text} />
              </p>
            ))}
            {busy && (
              <p className="msg them dots" aria-label="Typing">
                <i />
                <i />
                <i />
              </p>
            )}
            {messages.length < 2 && (
              <div className="chips">
                {CHIPS.map((c) => (
                  <button key={c} type="button" onClick={() => send(t(c))}>
                    {t(c)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Type your question')} aria-label={t('Type your question')} maxLength={1000} />
            <button type="submit" className="btn btn-gold btn-sm" disabled={busy || !text.trim()} aria-label={t('Send')}>
              <Icon name="arrowRight" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
