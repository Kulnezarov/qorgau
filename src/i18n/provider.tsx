'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { dict, type DictKey } from './dictionary';
import { LANGS, type L, type Lang } from './types';
import { KEYS, readString, writeString } from '@/src/lib/storage';

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  /** UI-строка по ключу словаря. */
  t: (key: DictKey, params?: Record<string, string | number>) => string;
  /** Локализованное значение из контента. */
  tl: (value: L) => string;
  /** Локализованный список из контента. */
  tll: (value: Record<Lang, string[]>) => string[];
}

const I18nContext = createContext<I18nValue | null>(null);

const DEFAULT_LANG: Lang = 'kk';

function isLang(value: string | null): value is Lang {
  return value === 'kk' || value === 'ru';
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export function I18nProvider({ children }: { children: ReactNode }) {
  // Начальное значение совпадает с серверной разметкой — гидратация чистая.
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    const stored = readString(KEYS.lang);
    if (isLang(stored)) setLangState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    writeString(KEYS.lang, lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    if (!LANGS.includes(next) || next === lang) return;
    const root = document.documentElement;
    root.classList.remove('language-transition');
    void root.offsetWidth;
    root.classList.add('language-transition');
    window.setTimeout(() => root.classList.remove('language-transition'), 260);
    setLangState(next);
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang(lang === 'kk' ? 'ru' : 'kk');
  }, [lang, setLang]);

  const t = useCallback(
    (key: DictKey, params?: Record<string, string | number>) =>
      interpolate(dict[key][lang], params),
    [lang],
  );

  const tl = useCallback((value: L) => value[lang], [lang]);

  const tll = useCallback((value: Record<Lang, string[]>) => value[lang], [lang]);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, toggleLang, t, tl, tll }),
    [lang, setLang, toggleLang, t, tl, tll],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n должен использоваться внутри I18nProvider');
  return ctx;
}

/** Форматирование даты в локали приложения. */
export function formatDate(iso: string, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'kk' ? 'kk-KZ' : 'ru-KZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
