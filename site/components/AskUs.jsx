'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Icon, { WhatsAppIcon } from './Icon';
import { useT } from './i18n';
import { call } from '../lib/api';
// Same built-in answers and WhatsApp link as the chat in the app.
import { WHATSAPP_URL, faqAnswer } from '../../src/components/public/supportFaq';

const STORE = 'supportChat';
const HISTORY = 12;
const GREETING = {
  from: 'ai',
  greet: true,
  text: 'Vanakkam! 👋 I am the MySuccess assistant. Ask me about DigiMoi, Mahal Management, School Website & ERP, custom software, prices or demos. You can write in English or தமிழ்.',
};
const HALL_GREETING = {
  from: 'ai',
  greet: true,
  text: 'Vanakkam! Tell me the date, area and number of guests, and I will find halls for you. You can write in English or தமிழ்.',
};
const HALL_CHIPS = ['Halls for 500 guests', 'Free on 14 Feb?', 'AC hall near me'];
const CHIPS = ['What is DigiMoi?', 'Mahal booking software', 'School ERP price', 'Construction app', 'Custom software', 'Talk to a person'];
const OWN = /^https:\/\/(www\.)?(mysuccessai\.in|mysuccess\.azurewebsites\.net)/;
const URL_RE = /(https?:\/\/[^\s)]+[^\s).,;:!?'"])/g;

const api = (path, init) => call(path, init?.body ? { method: 'POST', body: JSON.parse(init.body), timeout: 60000 } : {});

const load = (key) => {
  try {
    const s = JSON.parse(sessionStorage.getItem(key) || 'null');
    return Array.isArray(s?.messages) && s.messages.length && !s.mahalId ? s : null;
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
  const pathname = usePathname();
  // On the Book a mahal pages the chat is the hall booking assistant (MahalAi): it finds halls and can send a request.
  const hall = !!pathname?.startsWith('/mahals');
  return <Chat key={hall ? 'hall' : 'support'} hall={hall} />;
}

function Chat({ hall }) {
  const t = useT();
  const store = hall ? 'mahalAiChat' : STORE;
  const greeting = hall ? HALL_GREETING : GREETING;
  const [open, setOpen] = useState(false);
  const [ai, setAi] = useState(false);
  const [messages, setMessages] = useState([greeting]);
  const [chatId, setChatId] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    const saved = load(store);
    if (saved) {
      setMessages(saved.messages);
      setChatId(saved.chatId || null);
    }
    api(hall ? 'MahalAi/Status' : 'SupportAi/Status').then((r) => setAi(!!(r.ok && r.data?.enabled)));
  }, [hall, store]);
  useEffect(() => {
    try {
      sessionStorage.setItem(store, JSON.stringify({ messages, chatId, mahalId: null }));
    } catch {
      /* private mode */
    }
    listRef.current?.scrollTo?.({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open, chatId, store]);

  const send = async (raw) => {
    const message = (raw ?? text).trim().slice(0, 1000);
    if (!message || busy) return;
    setText('');
    const before = messages;
    setMessages([...before, { from: 'me', text: message }]);
    setBusy(true);
    let reply = { from: 'ai', text: faqAnswer(message), offline: true };
    if (ai && hall) {
      const r = await api('MahalAi/Chat', { method: 'POST', body: JSON.stringify({ message, chatId, mahalId: null }) });
      if (r.ok && r.data?.reply) {
        reply = { from: 'ai', text: r.data.reply, bookingRef: r.data.bookingRef };
        if (r.data.chatId) setChatId(r.data.chatId);
      }
    } else if (ai) {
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
            {t(hall ? 'Ask AI' : 'Ask us')}
          </button>
        </div>
      )}
      {open && (
        <section className="chat" aria-label="MySuccess help chat">
          <div className="chat-head">
            <img src="/logo-badge.webp" alt="" width="27" height="29" />
            <div>
              <b>MySuccess</b>
              <small>{hall ? `${t('Find and book a hall')} · AI` : ai ? t('Ask us anything') : t('Quick answers')}</small>
            </div>
            <button type="button" className="chat-x" onClick={() => setOpen(false)} aria-label={t('Close')}>
              <Icon name="close" />
            </button>
          </div>
          <div className="chat-list" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <p key={i} className={`msg ${m.from === 'me' ? 'me' : 'them'}`}>
                <Linkified text={m.greet ? t(m.text) : m.text} />
                {m.bookingRef && (
                  <a className="btn btn-outline btn-sm msg-ref" href={`/mahals/status?ref=${m.bookingRef}`}>
                    {t('Check booking ')}
                    {m.bookingRef}
                  </a>
                )}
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
                {(hall ? HALL_CHIPS : CHIPS).map((c) => (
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
