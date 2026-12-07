'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
];
// The same translation files as the Vite app (src/language/site), so a sentence translated once shows on both.
// Only the chosen language is downloaded, and only when it is not English.
const LOADERS = {
  ta: () => import('../../src/language/site/ta.json'),
  hi: () => import('../../src/language/site/hi.json'),
  te: () => import('../../src/language/site/te.json'),
  kn: () => import('../../src/language/site/kn.json'),
  ml: () => import('../../src/language/site/ml.json'),
};
// The app keeps the chosen language here too, so the choice carries over to login, dashboard and back.
const STORAGE_KEY = 'appLanguage';

const fill = (s, vars) => (vars ? s.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (vars[k] ?? m)) : s);
const translate = (dict, text, vars) => {
  if (text == null) return text;
  const s = String(text);
  const core = s.trim();
  const hit = dict?.[core];
  return fill(hit ? s.replace(core, hit) : s, vars);
};

const LangContext = createContext({ lang: 'en', setLang: () => {}, t: (s, v) => translate(null, s, v) });

/**
 * Pages are built in English. In the browser the saved language is applied straight away; until then the page
 * stays hidden (class lang-wait, set by a small script in the layout) so Tamil readers do not see English first.
 */
export function LangProvider({ children }) {
  const [lang, setLangState] = useState('en');
  const [dict, setDict] = useState(null);

  useEffect(() => {
    let saved = 'en';
    try {
      saved = localStorage.getItem(STORAGE_KEY) || 'en';
    } catch {
      /* storage blocked: stay in English */
    }
    if (LOADERS[saved]) setLangState(saved);
    else document.documentElement.classList.remove('lang-wait');
  }, []);

  useEffect(() => {
    let live = true;
    const show = (d) => {
      if (!live) return;
      setDict(d);
      document.documentElement.lang = lang === 'en' ? 'en-IN' : lang;
      document.documentElement.classList.remove('lang-wait');
    };
    if (lang === 'en' || !LOADERS[lang]) show(null);
    else
      LOADERS[lang]()
        .then((m) => show(m.default || m))
        .catch(() => show(null));
    return () => {
      live = false;
    };
  }, [lang]);

  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang, t: (s, vars) => translate(dict, s, vars) }), [lang, dict, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
/** const t = useT(); t('Pricing') */
export const useT = () => useContext(LangContext).t;
