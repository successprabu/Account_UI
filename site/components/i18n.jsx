'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
// The same translation files as the Vite app (src/language/site), so a sentence translated once shows on both.
import ta from '../../src/language/site/ta.json';
import hi from '../../src/language/site/hi.json';
import te from '../../src/language/site/te.json';
import kn from '../../src/language/site/kn.json';
import ml from '../../src/language/site/ml.json';

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
];
const TEXT = { ta, hi, te, kn, ml };
// The app keeps the chosen language here too, so the choice carries over to login, dashboard and back.
const STORAGE_KEY = 'appLanguage';

const fill = (s, vars) => (vars ? s.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (vars[k] ?? m)) : s);
const translate = (lang, text, vars) => {
  if (text == null) return text;
  const s = String(text);
  const core = s.trim();
  const hit = TEXT[lang]?.[core];
  return fill(hit ? s.replace(core, hit) : s, vars);
};

const LangContext = createContext({ lang: 'en', setLang: () => {}, t: (s, v) => translate('en', s, v) });

/**
 * Pages are built in English. In the browser the saved language is applied straight away; until then the page
 * stays hidden (class lang-wait, set by a small script in the layout) so Tamil readers do not see English first.
 */
export function LangProvider({ children }) {
  const [lang, setLangState] = useState('en');

  useEffect(() => {
    let saved = 'en';
    try {
      saved = localStorage.getItem(STORAGE_KEY) || 'en';
    } catch {
      /* storage blocked: stay in English */
    }
    if (TEXT[saved]) setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en-IN' : lang;
    document.documentElement.classList.remove('lang-wait');
  }, [lang]);

  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang, t: (s, vars) => translate(lang, s, vars) }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
/** const t = useT(); t('Pricing') */
export const useT = () => useContext(LangContext).t;
