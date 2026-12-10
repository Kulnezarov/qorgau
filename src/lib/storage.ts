'use client';

/**
 * Безопасная работа с localStorage: приложение должно оставаться
 * работоспособным в приватном режиме и при отключённом хранилище.
 */

export const STORAGE_PREFIX = 'qorgau:v1:';

export const KEYS = {
  lang: `${STORAGE_PREFIX}lang`,
  theme: `${STORAGE_PREFIX}theme`,
  chat: `${STORAGE_PREFIX}chat`,
  chatHistoryEnabled: `${STORAGE_PREFIX}chat-history`,
  lessons: `${STORAGE_PREFIX}lessons`,
  simulator: `${STORAGE_PREFIX}simulator`,
  survey: `${STORAGE_PREFIX}survey:v2`,
  installDismissed: `${STORAGE_PREFIX}install-dismissed`,
} as const;

function available(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const probe = `${STORAGE_PREFIX}probe`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  if (!available()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  if (!available()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* переполнение хранилища не должно ломать интерфейс */
  }
}

export function readString(key: string): string | null {
  if (!available()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string): void {
  if (!available()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* noop */
  }
}

export function removeKey(key: string): void {
  if (!available()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

/** Удаляет только данные QORGAU, не трогая остальные ключи хоста. */
export function clearAppStorage(): void {
  if (!available()) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    /* noop */
  }
}
