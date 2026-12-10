import type { L } from '@/src/i18n/types';

/**
 * Официальные первоисточники (ИПС «Әділет» / eGov / gov.kz).
 * Все ссылки ведут на официальные ресурсы Республики Казахстан.
 */
export interface LegalSource {
  id: string;
  /** Название нормативного акта */
  title: L;
  /** Реквизиты: дата и номер */
  ref: L;
  url: string;
  checkedAt: string;
}

export const SOURCES = {
  constitution: {
    id: 'constitution',
    title: {
      kk: 'Қазақстан Республикасының Конституциясы',
      ru: 'Конституция Республики Казахстан',
    },
    ref: { kk: '2026 жылғы 15 наурыз', ru: 'от 15 марта 2026 года' },
    url: 'https://old.adilet.zan.kz/rus/docs/K2600000000',
    checkedAt: '2026-12-09',
  },
  criminal: {
    id: 'criminal',
    title: {
      kk: 'Қазақстан Республикасының Қылмыстық кодексі',
      ru: 'Уголовный кодекс Республики Казахстан',
    },
    ref: { kk: '2014 жылғы 3 шілдедегі № 226-V', ru: 'от 3 июля 2014 года № 226-V' },
    url: 'https://adilet.zan.kz/rus/docs/K1400000226',
    checkedAt: '2026-12-09',
  },
  admin: {
    id: 'admin',
    title: {
      kk: 'Қазақстан Республикасының Әкімшілік құқық бұзушылық туралы кодексі',
      ru: 'Кодекс Республики Казахстан об административных правонарушениях',
    },
    ref: { kk: '2014 жылғы 5 шілдедегі № 235-V', ru: 'от 5 июля 2014 года № 235-V' },
    url: 'https://adilet.zan.kz/rus/docs/K1400000235',
    checkedAt: '2026-12-09',
  },
  child: {
    id: 'child',
    title: {
      kk: '«Бала құқықтары туралы» Қазақстан Республикасының Заңы',
      ru: 'Закон Республики Казахстан «О правах ребенка в Республике Казахстан»',
    },
    ref: { kk: '2002 жылғы 8 тамыздағы № 345-II', ru: 'от 8 августа 2002 года № 345-II' },
    url: 'https://adilet.zan.kz/rus/docs/Z020000345_',
    checkedAt: '2026-12-09',
  },
  domestic: {
    id: 'domestic',
    title: {
      kk: '«Тұрмыстық зорлық-зомбылықтың алдын алу туралы» Қазақстан Республикасының Заңы',
      ru: 'Закон Республики Казахстан «О профилактике бытового насилия»',
    },
    ref: { kk: '2009 жылғы 4 желтоқсандағы № 214-IV', ru: 'от 4 декабря 2009 года № 214-IV' },
    url: 'https://adilet.zan.kz/rus/docs/Z090000214_',
    checkedAt: '2026-12-09',
  },
  data: {
    id: 'data',
    title: {
      kk: '«Дербес деректер және оларды қорғау туралы» Қазақстан Республикасының Заңы',
      ru: 'Закон Республики Казахстан «О персональных данных и их защите»',
    },
    ref: { kk: '2013 жылғы 21 мамырдағы № 94-V', ru: 'от 21 мая 2013 года № 94-V' },
    url: 'https://adilet.zan.kz/rus/docs/Z1300000094',
    checkedAt: '2026-12-09',
  },
  family: {
    id: 'family',
    title: {
      kk: '«Неке (ерлі-зайыптылық) және отбасы туралы» Қазақстан Республикасының кодексі',
      ru: 'Кодекс Республики Казахстан «О браке (супружестве) и семье»',
    },
    ref: { kk: '2011 жылғы 26 желтоқсандағы № 518-IV', ru: 'от 26 декабря 2011 года № 518-IV' },
    url: 'https://adilet.zan.kz/rus/docs/K1100000518',
    checkedAt: '2026-12-09',
  },
  education: {
    id: 'education',
    title: {
      kk: '«Білім туралы» Қазақстан Республикасының Заңы',
      ru: 'Закон Республики Казахстан «Об образовании»',
    },
    ref: { kk: '2007 жылғы 27 шілдедегі № 319-III', ru: 'от 27 июля 2007 года № 319-III' },
    url: 'https://adilet.zan.kz/rus/docs/Z070000319_',
    checkedAt: '2026-12-09',
  },
} satisfies Record<string, LegalSource>;

export type SourceId = keyof typeof SOURCES;

export function sourceById(id: SourceId): LegalSource {
  return SOURCES[id];
}
