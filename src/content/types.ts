import type { L, LList } from '@/src/i18n/types';
import type { SourceId } from './sources';

/* ------------------------------------------------------------------ */
/* Направления проекта                                                */
/* ------------------------------------------------------------------ */

export type DirectionSlug = 'safe-school' | 'stop-stalking' | 'safe-family' | 'know-your-rights';

export interface InfoSection {
  id: string;
  title: L;
  body: L;
  bullets?: LList;
  /** Деликатная оговорка: что делать НЕ следует или границы применимости. */
  note?: L;
}

export interface Direction {
  slug: DirectionSlug;
  /** Код направления, не переводится: SAFE SCHOOL и т. д. */
  code: string;
  name: L;
  summary: L;
  intro: L;
  icon: 'school' | 'eye' | 'home' | 'scale';
  sections: InfoSection[];
  rightsSlugs: string[];
  helpIds: string[];
  lessonIds: string[];
  scenarioIds: string[];
}

/* ------------------------------------------------------------------ */
/* Правовая библиотека                                                */
/* ------------------------------------------------------------------ */

export type RightsCategory =
  | 'constitution'
  | 'child'
  | 'criminal'
  | 'admin'
  | 'family'
  | 'data'
  | 'education';

export interface LegalBasis {
  sourceId: SourceId;
  article: L;
  /** Краткая формулировка нормы простыми словами, не дословная цитата. */
  summary: L;
}

export interface LegalTerm {
  term: L;
  definition: L;
}

export interface RightsArticle {
  slug: string;
  category: RightsCategory;
  title: L;
  summary: L;
  /** Простое изложение: 2–4 коротких абзаца. */
  plain: LList;
  terms: LegalTerm[];
  basis: LegalBasis[];
  /** Что можно сделать дальше — безопасные шаги, без юридических гарантий. */
  steps: LList;
  related: string[];
  /** Дата проверки материалов по официальным источникам, ISO. */
  checkedAt: string;
}

/* ------------------------------------------------------------------ */
/* Центр помощи                                                       */
/* ------------------------------------------------------------------ */

export interface HelpService {
  id: string;
  name: L;
  purpose: L;
  /** Только проверенные номера: 111, 102, 112, 150, 103. */
  phone: string;
  when: LList;
  urgent: boolean;
  free: boolean;
  hours?: L;
  sourceUrl: string;
  /** Регион: отсутствует для республиканских служб. */
  region?: L;
}

/* ------------------------------------------------------------------ */
/* Обучение и симулятор                                               */
/* ------------------------------------------------------------------ */

export type LessonCategory = 'bullying' | 'cyber' | 'stalking' | 'family' | 'rights' | 'digital';

export interface LessonSection {
  title: L;
  body: L;
}

export interface LessonQuizOption {
  text: L;
  correct: boolean;
  explain: L;
}

export interface LessonQuiz {
  question: L;
  options: LessonQuizOption[];
}

export interface Lesson {
  id: string;
  category: LessonCategory;
  title: L;
  summary: L;
  minutes: number;
  sections: LessonSection[];
  quiz?: LessonQuiz;
}

export type SimVerdict = 'best' | 'partial' | 'risky';

export interface SimOption {
  id: string;
  text: L;
  verdict: SimVerdict;
  /** Почему вариант подходит или не подходит. */
  feedback: L;
  risks: L;
  rights: L;
}

export interface SimScenario {
  id: string;
  category: LessonCategory;
  title: L;
  situation: L;
  options: SimOption[];
  /** Главный вывод сценария. */
  takeaway: L;
  rightsSlugs: string[];
}

/* ------------------------------------------------------------------ */
/* Научное исследование и анкета                                      */
/* ------------------------------------------------------------------ */

export type SurveyQuestionType = 'single' | 'multi' | 'scale';

export interface SurveyOption {
  value: string;
  label: L;
}

export interface SurveyQuestion {
  id: string;
  type: SurveyQuestionType;
  text: L;
  hint?: L;
  options: SurveyOption[];
  required: boolean;
}

/* ------------------------------------------------------------------ */
/* Конструктор заявлений                                              */
/* ------------------------------------------------------------------ */

export interface StatementField {
  id: string;
  label: L;
  placeholder: L;
  type: 'text' | 'textarea' | 'date';
  required: boolean;
  maxLength?: number;
}

export interface StatementTemplate {
  id: string;
  title: L;
  description: L;
  addressee: L;
  /** Кому адресуется документ, для пояснения порядка обращения. */
  purpose: L;
  fields: StatementField[];
}

/* ------------------------------------------------------------------ */
/* База знаний AI QORGAU (RAG)                                        */
/* ------------------------------------------------------------------ */

export interface KbChunk {
  id: string;
  tags: string[];
  title: L;
  text: L;
  steps?: LList;
  sourceIds: SourceId[];
  articleSlugs: string[];
}
