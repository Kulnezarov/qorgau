export type Lang = 'kk' | 'ru';

/** Локализованная строка: обязательны оба языка. */
export type L = Record<Lang, string>;

/** Локализованный список строк. */
export type LList = Record<Lang, string[]>;

export const LANGS: Lang[] = ['kk', 'ru'];
