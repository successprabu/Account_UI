import { useCallback, useEffect, useState } from 'react';
import { API_SERVICE } from '../common/CommonMethod';
import { SAVE_NEW_TRANS_API } from '../common/CommonApiURL';

/**
 * Moi entries saved on this device while there is no internet (common in hall basements and village halls).
 * Each entry has a clientRef, so the server saves it only once even if it is sent again. The queue is sent
 * automatically when the browser is back online, every 30 seconds while anything is waiting, or with "Send now".
 */

const KEY = 'moiOfflineQueue';
const EVENT = 'moiqueue';

/** A new id for one entry, given before the first try to send it. */
export const newClientRef = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};
const write = (items) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked: nothing more we can do here */
  }
  window.dispatchEvent(new Event(EVENT));
};

/** True when the request never reached the server (no internet, timeout), as opposed to the server saying no. */
export const isNetworkError = (err) => !!err && !err.response;

/** Keeps an entry on this device to send later. */
export const enqueue = (payload) => {
  const items = read().filter((i) => i.payload.clientRef !== payload.clientRef);
  items.push({ payload: { ...payload, checkDuplicate: false }, savedAt: new Date().toISOString(), error: '' });
  write(items);
};

let syncing = null;

/** Sends what is waiting, oldest first. Stops at the first network error; a refusal from the server is kept with its message. */
export const syncQueue = () => {
  if (syncing) return syncing;
  syncing = (async () => {
    let sent = 0;
    for (const item of read()) {
      try {
        const res = await API_SERVICE.post(SAVE_NEW_TRANS_API, item.payload);
        const left = read();
        if (res?.data?.result) {
          write(left.filter((i) => i.payload.clientRef !== item.payload.clientRef));
          sent += 1;
        } else {
          write(left.map((i) => (i.payload.clientRef === item.payload.clientRef ? { ...i, error: res?.data?.message || 'Not saved' } : i)));
        }
      } catch (err) {
        if (isNetworkError(err)) break;
        const left = read();
        write(left.map((i) => (i.payload.clientRef === item.payload.clientRef ? { ...i, error: err?.response?.data?.message || 'Not saved' } : i)));
      }
    }
    return sent;
  })().finally(() => {
    syncing = null;
  });
  return syncing;
};

/** Removes one waiting entry (after the helper decides it should not be sent). */
export const discard = (clientRef) => write(read().filter((i) => i.payload.clientRef !== clientRef));

/** Live view of the queue for a screen, sending automatically when online. */
export const useOfflineQueue = () => {
  const [items, setItems] = useState(read);
  const [busy, setBusy] = useState(false);

  const syncNow = useCallback(async () => {
    if (!read().length) return 0;
    setBusy(true);
    const sent = await syncQueue();
    setBusy(false);
    return sent;
  }, []);

  useEffect(() => {
    const refresh = () => setItems(read());
    const online = () => void syncNow();
    window.addEventListener(EVENT, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('online', online);
    const timer = setInterval(() => {
      if (read().length && navigator.onLine !== false) void syncNow();
    }, 30000);
    if (read().length) void syncNow();
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('online', online);
      clearInterval(timer);
    };
  }, [syncNow]);

  return { items, count: items.length, busy, syncNow };
};
