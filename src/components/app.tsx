'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  ArrowDownLeft, ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, CircleHelp,
  Clock3, Copy, ExternalLink, FileText, HeartHandshake, Home, Languages, LockKeyhole,
  GraduationCap, Moon, MoreHorizontal, Phone, Scale, Search, Send, Settings, Shield, ShieldAlert,
  Sparkles, Sun, UsersRound, X,
} from 'lucide-react';
import { I18nProvider, useI18n } from '@/src/i18n/provider';
import type { Direction, Lesson, SimScenario, StatementTemplate } from '@/src/content/types';
import { safeSchool } from '@/src/content/directions/safe-school';
import { safeFamily } from '@/src/content/directions/safe-family';
import { stopStalking } from '@/src/content/directions/stop-stalking';
import { knowYourRights } from '@/src/content/directions/know-your-rights';
import { helpServices } from '@/src/content/help';
import { isMunaIdentityQuestion, munaIdentity, munaIds, munaScenarios, routeMunaQuestion, type MunaId, type MunaTurn } from '@/src/content/muna-demo';
import { lessons } from '@/src/content/lessons';
import { scenarios } from '@/src/content/simulator';
import { SOURCES } from '@/src/content/sources';
import { surveyQuestions } from '@/src/content/survey';
import { KEYS, readJSON, writeJSON, clearAppStorage } from '@/src/lib/storage';

type Tab = 'home' | 'rights' | 'ai' | 'education' | 'help';
type Screen = Tab | 'settings' | 'signal' | 'statement' | 'research' | 'about' | 'privacy' | 'direction' | 'lesson' | 'simulator';
const directions: Direction[] = [safeSchool, stopStalking, safeFamily, knowYourRights];
const tabIcons = { home: Home, rights: Scale, ai: Sparkles, education: BookOpen, help: HeartHandshake };
const directionIcons = { school: GraduationCap, eye: Shield, home: UsersRound, scale: Scale };

export function App({ children }: { children: ReactNode }) {
  return <I18nProvider><AppFrame>{children}</AppFrame></I18nProvider>;
}

function AppFrame({ children }: { children: ReactNode }) {
  const { t, tl, lang, setLang, toggleLang } = useI18n();
  const [localeOpen, setLocaleOpen] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [returnTo, setReturnTo] = useState<Screen>('home');
  const [settingsReturn, setSettingsReturn] = useState<Screen>('home');
  const [dark, setDark] = useState(false);
  const [direction, setDirection] = useState<Direction>(knowYourRights);
  const [directionReturn, setDirectionReturn] = useState<Screen>('rights');
  const [statementReturn, setStatementReturn] = useState<Screen>('help');
  const [signalReturn, setSignalReturn] = useState<Screen>('help');
  const [lesson, setLesson] = useState<Lesson>(lessons[0]);
  const [activeScenario, setActiveScenario] = useState<SimScenario>(scenarios[0]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const mode = localStorage.getItem(KEYS.theme);
    const isDark = mode === 'dark' || (mode !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(isDark);
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js`).catch(() => undefined);
    }
  }, []);

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2400); };
  const changeScreen = (next: Screen) => { if (next === 'settings' && screen !== 'about' && screen !== 'privacy' && !(screen === 'research' && returnTo === 'settings')) setSettingsReturn(screen); if (next === 'statement') setStatementReturn(screen); if (next === 'signal') setSignalReturn(screen); if (next === 'settings' || next === 'about' || next === 'privacy' || next === 'research') setReturnTo(screen); setScreen(next); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const setTheme = (next: boolean) => { setDark(next); document.documentElement.dataset.theme = next ? 'dark' : 'light'; localStorage.setItem(KEYS.theme, next ? 'dark' : 'light'); };
  const tab: Tab = screen === 'lesson' || screen === 'simulator' ? 'education' : screen === 'direction' ? 'rights' : screen === 'signal' || screen === 'statement' ? 'help' : screen === 'research' ? (returnTo === 'education' ? 'education' : 'help') : screen === 'settings' || screen === 'about' || screen === 'privacy' ? (['home','education','rights','help','ai'].includes(returnTo) ? returnTo as Tab : 'home') : screen as Tab;

  return <div className="app-shell"><div className="phone-frame">
    {screen !== 'lesson' && screen !== 'simulator' && screen !== 'direction' && screen !== 'statement' && screen !== 'signal' && screen !== 'settings' && screen !== 'about' && screen !== 'privacy' && <header className="app-header content-pad">
      <button className="brand-mark" onClick={() => changeScreen('home')} aria-label={t('nav.home')}><span className="brand-symbol"><img src="./qorgau-mark.png" alt="" aria-hidden="true"/></span><b>QORGAU</b></button>
      <div className="header-actions">{(['signal','statement','direction'].includes(screen))&&<button className="icon-btn exit-btn" onClick={()=>changeScreen('home')} aria-label={lang==='kk'?'Басты бетке жылдам өту':'Быстро перейти на главную'}><ArrowDownLeft size={19}/></button>}<div className="locale-picker" onBlur={e=>{if (!e.currentTarget.contains(e.relatedTarget)) setLocaleOpen(false);}} onKeyDown={e=>{if(e.key==='Escape') setLocaleOpen(false);}}><button className="header-locale" onClick={()=>setLocaleOpen(!localeOpen)} aria-label={t('home.languageAria')} aria-expanded={localeOpen} aria-controls="locale-options"><span key={lang} className="locale-code">{lang==='kk'?'KZ':'RU'}</span><ChevronDown size={15} className={localeOpen?'locale-arrow open':'locale-arrow'}/></button>{localeOpen&&<div className="locale-options" id="locale-options">{(['ru','kk'] as const).map(locale=><button key={locale} type="button" onClick={()=>{setLang(locale);setLocaleOpen(false);}}><span>{locale==='kk'?'KZ':'RU'}</span>{lang===locale&&<Check size={16}/>}</button>)}</div>}</div><button className="icon-btn" onClick={() => changeScreen('settings')} aria-label={t('home.settingsAria')}><Settings size={23}/></button></div>
    </header>}
    <main id={screen==='ai'?undefined:"main-content"} hidden={screen==='ai'} className={'screen content-pad screen-'+screen} key={screen}>
      {screen === 'home' && <HomeScreen go={changeScreen} openDirection={(d) => {setDirection(d); setDirectionReturn('home'); changeScreen('direction');}} openLesson={(lesson) => {setLesson(lesson);changeScreen('lesson');}}/>}
      {screen === 'rights' && <RightsScreen openDirection={(d) => {setDirection(d);setDirectionReturn('rights');changeScreen('direction');}} go={changeScreen}/>}
      {screen === 'education' && <EducationScreen openLesson={(item) => {setLesson(item);changeScreen('lesson');}} openSimulator={(item) => {setActiveScenario(item);changeScreen('simulator');}} go={changeScreen}/>}
      {screen === 'help' && <HelpScreen go={changeScreen}/>}
      {screen === 'settings' && <SettingsScreen dark={dark} setTheme={setTheme} back={()=>changeScreen(settingsReturn)} go={changeScreen}/>}
      {screen === 'direction' && <DirectionScreen key={direction.slug} direction={direction} go={changeScreen} back={()=>changeScreen(directionReturn)}/>}
      {screen === 'signal' && <SignalScreen go={changeScreen} back={()=>changeScreen(signalReturn)}/>}
      {screen === 'statement' && <StatementScreen back={()=>changeScreen(statementReturn)} notify={notify}/>}
      {screen === 'lesson' && <LessonScreen lesson={lesson} go={changeScreen}/>}
      {screen === 'simulator' && <SimulatorScreen scenario={activeScenario} go={changeScreen} onNext={(s) => setActiveScenario(s)}/>}
      {screen === 'research' && <ResearchScreen go={changeScreen} back={()=>changeScreen(returnTo)} notify={notify}/>}
      {(screen === 'about' || screen === 'privacy') && <InfoScreen kind={screen} go={() => changeScreen('settings')}/>}
      {children}
    </main>
    <main id={screen==='ai'?"main-content":undefined} hidden={screen!=='ai'} className="screen content-pad screen-ai"><AiScreen /></main>
    {screen !== 'lesson' && screen !== 'simulator' && screen !== 'direction' && screen !== 'statement' && screen !== 'signal' && screen !== 'settings' && screen !== 'about' && screen !== 'privacy' && <nav className="tabbar" aria-label={lang === 'kk' ? 'Негізгі навигация' : 'Основная навигация'}><div className="tabbar-inner">{(['home','education','rights','help','ai'] as Tab[]).map((id) => { const Icon = tabIcons[id]; return <button key={id} className={'tab-item'+(tab===id?' active':'')} data-active={tab===id} onClick={() => changeScreen(id)} aria-current={tab===id?'page':undefined}><Icon size={id==='ai'?20:19} strokeWidth={tab===id?2.2:1.8}/><span>{t(`nav.${id}` as Parameters<typeof t>[0])}</span></button>;})}</div></nav>}
    {toast && <div className="toast" role="status"><Check size={16}/>{toast}</div>}
  </div></div>;
}

function ScreenTitle({title,sub,back}: {title:string;sub?:string;back?:()=>void}) { const { t } = useI18n(); return <div className="screen-title">{back&&<button type="button" className="back-link" onClick={back} aria-label={t('common.back')}><ArrowLeft size={17} aria-hidden="true"/></button>}<p className="eyebrow">QORGAU</p><h1>{title}</h1>{sub&&<p className="subtitle">{sub}</p>}</div>; }
function SectionLabel({children, action}: {children:ReactNode; action?:ReactNode}) { return <div className="section-label"><h2>{children}</h2>{action}</div>; }
function Row({icon, title, subtitle, onClick, right}: {icon?:ReactNode;title:string;subtitle?:string;onClick?:()=>void;right?:ReactNode}) { return <button className="list-row" onClick={onClick}><span className="row-icon">{icon}</span><span className="row-copy"><b>{title}</b>{subtitle&&<small>{subtitle}</small>}</span>{right??<ChevronRight size={17} className="row-arrow"/>}</button>; }
function Card({children,className=''}:{children:ReactNode;className?:string}) {return <section className={'card '+className}>{children}</section>;}

function HomeScreen({go,openDirection,openLesson}:{go:(s:Screen)=>void;openDirection:(d:Direction)=>void;openLesson:(l:Lesson)=>void}) {
 const {t,tl,lang}=useI18n(); const [query,setQuery]=useState(''); const q=query.trim().toLocaleLowerCase();
 const foundDirections=q?directions.filter(d=>[d.code,tl(d.name),tl(d.summary),...d.sections.map(s=>`${tl(s.title)} ${tl(s.body)}`)].join(' ').toLocaleLowerCase().includes(q)):[];
 const foundLessons=q?lessons.filter(l=>[tl(l.title),tl(l.summary),...l.sections.map(s=>`${tl(s.title)} ${tl(s.body)}`)].join(' ').toLocaleLowerCase().includes(q)):[];
 return <>
  <section className="home-hero"><div className="hero-copy"><h1>{lang==='kk'?'Сіздің қауіпсіздігіңіз — біздің басты міндетіміз.':'Ваша безопасность — наш главный приоритет.'}</h1><p>{lang==='kk'?'Құқығыңызды біліңіз. Қорғаныңыз. Көмек алыңыз.':'Знайте свои права. Защитите себя. Получите помощь.'}</p></div><img className="silver-shield" src="./shield.svg" alt="" aria-hidden="true"/></section>
  <label className="home-search"><Search size={23}/><input aria-label={t('rights.search')} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('rights.search')}/>{query&&<button type="button" className="clear-search" onClick={()=>setQuery('')} aria-label={t('common.clear')}><X size={17}/></button>}</label>
  {q?<section className="search-results" aria-live="polite"><p className="eyebrow">{lang==='kk'?'ІЗДЕУ НӘТИЖЕСІ':'РЕЗУЛЬТАТЫ ПОИСКА'}</p>{foundDirections.map(d=><button key={d.slug} className="home-direction-row" onClick={()=>openDirection(d)}><span className="direction-icon"><Scale size={23}/></span><span><b>{tl(d.name)}</b><small>{tl(d.summary)}</small></span><ChevronRight size={20}/></button>)}{foundLessons.map(l=><button key={l.id} className="home-direction-row" onClick={()=>openLesson(l)}><span className="direction-icon"><BookOpen size={23}/></span><span><b>{tl(l.title)}</b><small>{tl(l.summary)}</small></span><ChevronRight size={20}/></button>)}{foundDirections.length+foundLessons.length===0&&<p className="empty-search">{t('rights.empty')}</p>}</section>:<section className="home-directions" aria-label={t('home.directions')}>{directions.map(d=>{const Icon=directionIcons[d.icon];const summary=({ 'safe-school':{kk:'Буллинг және кибербуллинг',ru:'Буллинг и кибербуллинг'},'stop-stalking':{kk:'Сталкинг және жеке қауіпсіздік',ru:'Сталкинг и личная безопасность'},'safe-family':{kk:'Отбасындағы қауіпсіздік',ru:'Безопасность в семье'},'know-your-rights':{kk:'Өз құқықтарыңызды біліңіз',ru:'Знайте свои права'} } as const)[d.slug];return <button className="home-direction-row" key={d.slug} onClick={()=>openDirection(d)}><span className="direction-icon"><Icon size={24} strokeWidth={1.8}/></span><span><b>{tl(d.name)}</b><small>{tl(summary)}</small></span><ChevronRight size={20}/></button>})}</section>}
 </>;
}
function RightsScreen({openDirection,go}:{openDirection:(d:Direction)=>void;go:(s:Screen)=>void}) {const {t,tl,lang}=useI18n();const[query,setQuery]=useState('');const list=useMemo(()=>directions.filter(d=>[tl(d.name),tl(d.summary),...d.sections.map(section=>tl(section.title)+' '+tl(section.body))].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),[query,tl]);return <><ScreenTitle title={t('rights.title')} sub={t('rights.subtitle')}/><label className="search-box"><Search size={20} aria-hidden="true"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={lang==='kk'?'Тақырыпты іздеу':'Найти тему'} aria-label={lang==='kk'?'Іздеу':'Поиск'}/></label><Card className="legal-note"><Scale size={19}/><p>{lang==='kk'?'Заңдарды қарапайым тілде оқыңыз. Әр материал ресми дереккөзге сүйенеді.':'Изучайте законы простым языком. Материалы опираются на официальные источники.'}</p></Card><SectionLabel>{t('home.directions')} <span className="count-label">{list.length}</span></SectionLabel><div className="stacked-cards">{list.map(d=><button className="article-card" key={d.slug} onClick={()=>openDirection(d)}><span className="article-icon">{(()=>{const Icon=directionIcons[d.icon];return <Icon size={22}/>})()}</span><h3>{tl(d.name)}</h3><p>{tl(d.summary)}</p><span className="article-foot">{lang==='kk'?'Бөлімді ашу':'Открыть раздел'} <ArrowRight size={15}/></span></button>)}</div>{list.length===0&&<p className="empty-search">{t('rights.empty')}</p>}<SectionLabel>{lang==='kk'?'2026 жылғы ресми дереккөздер':'Официальные источники 2026 года'}</SectionLabel><div className="group-card">{Object.values(recentSources).map(source=><Row key={source.url} icon={<FileText size={17}/>} title={tl(source.title)} subtitle="2026" onClick={()=>window.open(source.url,'_blank','noopener,noreferrer')} right={<ExternalLink size={16} className="row-arrow"/>}/>)}</div><button className="btn btn-secondary full-btn" onClick={()=>go('statement')}><FileText size={17}/>{t('statement.title')}</button><p className="fine-print">{t('common.notLegalAdvice')}</p></>}

const recentSources = {
 'safe-school': {title:{kk:'Балаларға көмек көрсету қағидалары',ru:'Правила помощи несовершеннолетним при насилии и буллинге'},url:'https://old.adilet.zan.kz/rus/docs/V2600038874'},
 'stop-stalking': {title:{kk:'Сталкинг үшін жауапкершілік туралы',ru:'МВД об ответственности за сталкинг'},url:'https://www.gov.kz/org/qriim/press/news/details/1153468?lang=ru'},
 'safe-family': {title:{kk:'Тұрмыстық зорлық-зомбылық туралы',ru:'О бытовом насилии и помощи'},url:'https://www.gov.kz/situations/677/1394?lang=ru'},
 'know-your-rights': {title:{kk:'Қазақстан Республикасының Конституциясы',ru:'Конституция Республики Казахстан'},url:'https://old.adilet.zan.kz/rus/docs/K2600000000'},
} as const;
function DirectionScreen({direction,go,back}:{direction:Direction;go:(s:Screen)=>void;back:()=>void}) {
 const {t,tl,tll,lang}=useI18n(); const [section,setSection]=useState(0); const item=direction.sections[section]; const source=recentSources[direction.slug];
 const move=(next:number)=>{setSection(next);window.scrollTo({top:0,behavior:'smooth'});};
 return <><div className="lesson-header"><button className="lesson-back" onClick={back} aria-label={t('common.back')}><ArrowLeft size={20}/></button><h1>{tl(direction.name)}</h1></div><article className="direction-reading lesson-reading" key={item.id}><h2 className="lesson-page-heading">{tl(item.title)}</h2><p>{tl(item.body)}</p>{item.bullets&&<ul>{tll(item.bullets).map(x=><li key={x}>{x}</li>)}</ul>}{item.note&&<div className="inline-note">{tl(item.note)}</div>}<a className="direction-source" href={source.url} target="_blank" rel="noreferrer" aria-label={`${lang==='kk'?'Ресми дереккөз':'Официальный источник'}: ${tl(source.title)}`}>{lang==='kk'?'Ресми дереккөз':'Официальный источник'} <ExternalLink size={13}/></a>{section===direction.sections.length-1&&<button className="btn btn-secondary full-btn" onClick={()=>go('signal')}><HeartHandshake size={17}/>{t('home.getHelp')}</button>}</article><div className="lesson-navigation"><div className="lesson-position">{lang==='kk'?'Тақырып':'Тема'} {section+1} / {direction.sections.length}</div><div className="lesson-read-actions"><button className="btn btn-secondary" disabled={section===0} onClick={()=>move(section-1)}><ArrowLeft size={16}/>{t('common.prev')}</button><button className="btn btn-primary" onClick={()=>{if(section===direction.sections.length-1)back();else move(section+1)}}>{section===direction.sections.length-1?(lang==='kk'?'Аяқтау':'Завершить'):t('common.next')}<ArrowRight size={16}/></button></div></div></>;
}

function HelpScreen({go}:{go:(s:Screen)=>void}) {
 const {t,tl,tll,lang}=useI18n();
 return <><ScreenTitle title={t('help.title')} sub={t('help.subtitle')}/><button className="emergency-card" onClick={()=>window.location.href='tel:112'}><span className="emergency-round"><Phone size={20}/></span><span><b>{t('help.emergency')}</b><small>{t('common.emergencyNote')}</small></span><strong>112</strong></button><SectionLabel>{t("signal.step3")}</SectionLabel><button className="help-action-row" onClick={()=>go('signal')}><span className="row-icon"><Shield size={20}/></span><span><b>{t('signal.title')}</b><small>{t('signal.subtitle')}</small></span><ChevronRight size={17}/></button><button className="help-action-row" onClick={()=>go('statement')}><span className="row-icon"><FileText size={20}/></span><span><b>{t('statement.title')}</b><small>{t('statement.subtitle')}</small></span><ChevronRight size={17}/></button><SectionLabel>{t('help.allServices')}</SectionLabel><div className="help-services">{helpServices.map(service=><article className="help-service" key={service.id}><div className="help-service-call"><span className="help-phone">{service.phone}</span><span className="help-service-copy"><b>{tl(service.name)}</b><small>{tl(service.purpose)}</small></span></div><a className="help-call-button" href={`tel:${service.phone}`} aria-label={`${lang==='kk'?'Қоңырау шалу':'Позвонить'} ${service.phone}`}><Phone size={16}/>{lang==='kk'?'Қоңырау шалу':'Позвонить'} {service.phone}</a><details className="service-when"><summary>{t('help.when')}</summary><ul>{tll(service.when).map(item=><li key={item}>{item}</li>)}</ul><a className="source-link" href={service.sourceUrl} target="_blank" rel="noreferrer">{t('common.source')} <ExternalLink size={13}/></a></details></article>)}</div><p className="fine-print">{t('help.note')} {lang==='kk'?'Егер қоңырау шалу қауіпсіз болмаса, қауіпсіз жерге барып сенімді адамға хабарласыңыз.':'Если звонить небезопасно, перейдите в безопасное место и обратитесь к человеку, которому доверяете.'}</p></>;
}
function SignalScreen({go,back}:{go:(s:Screen)=>void;back:()=>void}) {const{t,tl,tll,lang}=useI18n();const [step,setStep]=useState(0);const [answers,setAnswers]=useState<Record<number,string>>({});const questions=[{q:t('signal.q.danger'),a:[['yes',t('common.yes')],['no',t('common.no')],['unsure',t('common.unsure')]]},{q:t('signal.q.now'),a:[['yes',t('common.yes')],['no',t('common.no')]]},{q:t('signal.q.safeHelp'),a:[['yes',t('common.yes')],['no',t('common.no')]]},{q:t('signal.q.where'),a:[['school',t('signal.where.school')],['online',t('signal.where.online')],['street',t('signal.where.street')],['home',t('signal.where.home')],['other',t('signal.where.other')]]}];const urgent=answers[0]==='yes';const routes=urgent?['112','102']:answers[3]==='home'?['111','150','102']:answers[3]==='school'||answers[3]==='online'?['111','150','102']:['111','150','112'];return <><div className="lesson-header"><button className="lesson-back" onClick={back} aria-label={t('common.back')}><ArrowLeft size={20}/></button><h1>{t('signal.title')}</h1></div><p className="statement-subtitle">{t('signal.subtitle')}</p><Card className="privacy-callout"><LockKeyhole size={17}/><p>{t('signal.noPersonal')}</p></Card>{step<questions.length?<><div className="progress-wrap"><div className="progress-label">{t('common.step')} {step+1} / {questions.length}</div><div className="progress-track"><i style={{width:`${(step+1)/questions.length*100}%`}}/></div></div><Card className="signal-question" key={step}><h2>{questions[step].q}</h2>{step===0&&<p>{t('signal.q.dangerHint')}</p>}<div className="option-list">{questions[step].a.map(([value,label])=><button className="option-btn" key={value} onClick={()=>{const a={...answers,[step]:value};setAnswers(a);if(step===0&&value==='yes'){setStep(questions.length);return;}setStep(step+1);}}>{label}<ChevronRight size={17}/></button>)}</div></Card>{step>0&&<button className="back-inline signal-prev" onClick={()=>setStep(step-1)}><ArrowLeft size={16}/>{t('common.prev')}</button>}<button className="text-link" onClick={()=>{setAnswers({0:'yes'});setStep(questions.length)}}><Phone size={16}/>{t('signal.skipToEmergency')}</button></>:<><Card className={urgent?'result-alert':'signal-result'}><span className="result-icon">{urgent?<ShieldAlert size={21}/>:<HeartHandshake size={21}/>}</span><h2>{urgent?t('signal.dangerBanner'):t('signal.resultTitle')}</h2>{!urgent&&<p>{t('signal.resultBody')}</p>}<div className="result-actions">{routes.map(number=><a className="result-phone" key={number} href={`tel:${number}`}><Phone size={15}/><b>{number}</b><small>{helpServices.find(s=>s.phone===number)?tll(helpServices.find(s=>s.phone===number)!.when)[0]:t('help.emergency')}</small></a>)}</div></Card><SectionLabel>{t('signal.servicesTitle')}</SectionLabel>{helpServices.filter(s=>routes.includes(s.phone)).map(s=><Row key={s.id} icon={<Phone size={17}/>} title={`${s.phone} · ${tl(s.name)}`} subtitle={tl(s.purpose)} onClick={()=>window.location.href=`tel:${s.phone}`}/ >)}<div className="signal-bottom"><button className="btn btn-secondary" onClick={()=>{setStep(0);setAnswers({})}}>{t('common.restart')}</button>{!urgent&&<button className="btn btn-primary" onClick={()=>go('ai')}>{t('signal.aiCta')}</button>}</div><p className="fine-print">{t('help.note')}</p></>}</>;}

type AiMessage = { id: number; q: string; a: string; state: 'loading' | 'done' | 'error' };

function AiScreen() {
 const {lang,t}=useI18n();
 const kk=lang==='kk';
 const [input,setInput]=useState('');
 const [messages,setMessages]=useState<AiMessage[]>([]);
 const [offset,setOffset]=useState(0);
 const [confirmedAdult,setConfirmedAdult]=useState(false);
 const [pendingAdult,setPendingAdult]=useState<{turn:MunaTurn;question:string}|null>(null);
 const [previousTopic,setPreviousTopic]=useState<MunaId>();
 const [busy,setBusy]=useState(false);
 const requestRef=useRef<AbortController|null>(null);
 const threadRef=useRef<HTMLDivElement|null>(null);
 const ageDialogRef=useRef<HTMLDialogElement|null>(null);
 const serial=useRef(0);
 useEffect(()=>{ const thread=threadRef.current; if (thread) thread.scrollTop=thread.scrollHeight; },[messages,pendingAdult]);
 useEffect(()=>()=>requestRef.current?.abort(),[]);
 useEffect(()=>{
   const dialog=ageDialogRef.current;
   if(!dialog)return;
   if(pendingAdult&&!dialog.open)dialog.showModal();
   else if(!pendingAdult&&dialog.open)dialog.close();
 },[pendingAdult]);

 function addLocal(question:string,answer:string) {
   const id=++serial.current;
   setMessages(m=>[...m,{id,q:question,a:answer,state:'done'}]);
 }

 async function generate(turn:MunaTurn,question:string) {
   if(requestRef.current) return;
   const controller=new AbortController();
   requestRef.current=controller;
   const timer=window.setTimeout(()=>controller.abort(),16000);
   const msgId=++serial.current;
   setPendingAdult(null);
   setBusy(true);
   setMessages(m=>[...m,{id:msgId,q:question,a:'',state:'loading'}]);
   function finish(a:string,state:'done'|'error') {
     setMessages(m=>m.map(x=>x.id===msgId?{...x,a,state}:x));
   }
   try {
     const response=await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH??''}/api/chat/`,{
       method:'POST',headers:{'Content-Type':'application/json','X-Muna-Adult':'1'},
       body:JSON.stringify({...turn,lang}),signal:controller.signal
     });
     const data=await response.json();
     if(response.ok&&data.provider==='groq'&&typeof data.text==='string'&&data.text.trim()) {
       if(requestRef.current===controller){ setPreviousTopic(turn.scenario); finish(data.text,'done'); }
     }
     else if(response.status===401) {
       setConfirmedAdult(false);
       finish(kk?'Жауап алу үшін 18 жаста екеніңізді растаңыз да, сұрақты қайта жіберіңіз.':'Подтвердите, что вам есть 18 лет, и отправьте вопрос снова.','error');
     }
     else if(response.status===429) finish(kk?'Сұрау шегіне жеттіңіз. Бір минуттан кейін қайталап көріңіз.':'Лимит запросов исчерпан. Попробуйте через минуту.','error');
     else finish(kk?'ИИ сервисі қазір жауап бермеді. Кейін қайталап көріңіз.':'Сервис ИИ не ответил. Попробуйте ещё раз чуть позже.','error');
   } catch {
     if(requestRef.current===controller) finish(kk?'Жауап алынбады. Кейін қайталап көріңіз.':'Не удалось получить ответ. Попробуйте позже.','error');
   } finally {
     window.clearTimeout(timer);
     if(requestRef.current===controller){ requestRef.current=null; setBusy(false); }
   }
 }

 function choose(turn:MunaTurn,question:string) {
   if(busy)return;
   if(confirmedAdult) void generate(turn,question);
   else setPendingAdult({turn,question});
 }

 function submit(question:string) {
   const value=question.trim();
   if(!value||busy)return;
   setInput('');
   setPendingAdult(null);
   if(isMunaIdentityQuestion(value)) { addLocal(value,munaIdentity.answer[lang]); return; }
   const turn=routeMunaQuestion(value,previousTopic);
   if(turn) { choose(turn,value); return; }
   addLocal(value,kk
     ? 'Сұрақтың тақырыбын анықтай алмадым. Мысалы, «Кибербуллинг болса не істеу керек?» деп сұрап көріңіз.'
     : 'Я не распознал тему. Попробуйте уточнить: например, «Что делать, если меня травят в чате?»');
 }

 return <div className="chat-layout">
   <div className="chat-topline"><span>Muna 1.2</span>
     {messages.length>0&&<button type="button" onClick={()=>{requestRef.current?.abort();requestRef.current=null;setBusy(false);setPendingAdult(null);setMessages([]);setPreviousTopic(undefined);}}>{t('ai.clear')}</button>}
   </div>
   <div className="chat-thread" ref={threadRef} role="log" aria-live="polite" aria-label="Muna 1.2">
     {messages.map(message=><div className="message-pair" key={message.id}>
       <div className="user-message">{message.q}</div>
       <div className="assistant-message">{message.state==='loading'
         ? (kk?'Жауап дайындап жатыр…':'Готовлю ответ…')
         : <div className="assistant-markdown"><ReactMarkdown skipHtml allowedElements={['p','ol','ul','li','strong','em','br','blockquote']} unwrapDisallowed>{message.a}</ReactMarkdown></div>}</div>
     </div>)}
   </div>
   <div className="chat-input-area">
     {messages.length===0&&<div className="chat-suggestions">
         <div className="suggestion-header"><span>{kk?'Сұрақ қойып көріңіз':'Попробуйте спросить'}</span>
           <button type="button" disabled={busy} onClick={()=>setOffset(o=>(o+3)%munaIds.length)}>{kk?'Басқалары':'Другие'}</button>
         </div>
         <div className="suggestion-list">{munaIds.slice(offset,offset+3).map(id=><button type="button" key={id} disabled={busy} onClick={()=>choose({scenario:id},munaScenarios[id].question[lang])}>{munaScenarios[id].question[lang]}<ArrowRight size={15}/></button>)}</div>
     </div>}
     <form className="chat-composer" onSubmit={e=>{e.preventDefault();submit(input)}}>
       <label className="sr-only" htmlFor="ai-question">{t('ai.inputPlaceholder')}</label>
       <textarea id="ai-question" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit();}}} placeholder={t('ai.inputPlaceholder')} autoComplete="off" rows={1} maxLength={300}/>
       <button className="send-button" type="submit" disabled={!input.trim()||busy} aria-label={t('ai.send')}><Send size={18}/></button>
     </form>
     <div className="composer-footer">{kk?'Жауапты жасанды интеллект береді. Ол адвокатты алмастырмайды.':'Отвечает искусственный интеллект, а не адвокат.'}</div>
   </div>
   <dialog ref={ageDialogRef} className="chat-age-dialog" aria-labelledby="chat-age-title" aria-describedby="chat-age-copy"
     onCancel={e=>{e.preventDefault();setPendingAdult(null);}}>
     {pendingAdult&&<>
       <div className="chat-age-badge" aria-hidden="true">18+</div>
       <h2 id="chat-age-title">{kk?'Жасыңызды растаңыз':'Подтвердите возраст'}</h2>
       <p id="chat-age-copy">{kk?'ЖИ жауаптарын алу үшін жасыңыз 18-ден кем болмауы керек. Осы бетте бір рет растау жеткілікті.':'Ответы ИИ доступны с 18 лет. Пока страница открыта, достаточно подтвердить возраст один раз.'}</p>
       <div className="chat-age-actions">
         <button type="button" className="btn btn-secondary" autoFocus onClick={()=>setPendingAdult(null)}>{kk?'Қазір емес':'Не сейчас'}</button>
         <button type="button" className="btn btn-primary" onClick={()=>{setConfirmedAdult(true);void generate(pendingAdult.turn,pendingAdult.question)}}>{kk?'Мен 18 жасқа толдым':'Мне есть 18 лет'}</button>
       </div>
       <p className="chat-age-note">{kk?'Жеке мәтініңіз сыртқы сервиске жіберілмейді.':'Ваш текст не передаётся внешнему сервису.'}</p>
     </>}
   </dialog>
 </div>;
}

function EducationScreen({openLesson,openSimulator,go}:{openLesson:(l:Lesson)=>void;openSimulator:(s:SimScenario)=>void;go:(s:Screen)=>void}) {
 const {t,tl}=useI18n(); const completed=readJSON<string[]>(KEYS.lessons,[]);
 return <><ScreenTitle title={t('education.title')} sub={t('education.subtitle')}/><Card className="progress-card"><div className="progress-ring" style={{background:`conic-gradient(var(--ink) ${Math.min(100,completed.length/lessons.length*100)}%, var(--fill-strong) 0)`}} role="img" aria-label={`${t('education.progress')}: ${completed.length} / ${lessons.length}`}><span><b>{completed.length}</b><small>/ {lessons.length}</small></span></div><div className="progress-copy"><b>{t('education.progress')}</b><span>{completed.length} / {lessons.length}</span></div></Card><SectionLabel>{t('education.lessons')}</SectionLabel><div className="lesson-list">{lessons.map((item,i)=><button className="lesson-card" key={item.id} onClick={()=>openLesson(item)}><span className="lesson-count">{completed.includes(item.id)?<Check size={16}/>:<span className="play-dot">▶</span>}</span><span className="lesson-copy"><b>{i+1}. {tl(item.title)}</b><small>{tl(item.summary)}</small><span className="lesson-meta"><Clock3 size={12}/>{item.minutes} {t('education.minutes')}</span></span><ChevronRight size={17}/></button>)}</div><button className="simulator-teaser" onClick={()=>openSimulator(scenarios[0])}><span className="row-icon"><CircleHelp size={20}/></span><span><b>{t('simulator.title')}</b><small>{t('education.simulatorBody')}</small></span><ChevronRight size={19}/></button><button className="research-row" onClick={()=>go('research')}><CircleHelp size={18}/>{t('research.title')}<ChevronRight size={16}/></button></>;
}
function LessonScreen({lesson,go}:{lesson:Lesson;go:(s:Screen)=>void}) {
 const {t,tl,lang}=useI18n(); const [section,setSection]=useState(0); const [phase,setPhase]=useState<'read'|'quiz'|'result'>('read'); const [answer,setAnswer]=useState<number|null>(null);
 const quiz=lesson.quiz; const correct=answer!==null&&Boolean(quiz?.options[answer]?.correct);
 const moveToSection=(next:number)=>{setSection(next);window.scrollTo({top:0,behavior:'smooth'});};
 const finish=()=>{const saved=readJSON<string[]>(KEYS.lessons,[]);if(!saved.includes(lesson.id))writeJSON(KEYS.lessons,[...saved,lesson.id]);go('education');};
 return <><div className="lesson-header"><button className="lesson-back" onClick={()=>go('education')} aria-label={t('common.back')}><ArrowLeft size={20}/></button><h1>{t('education.title')}</h1></div>
 {phase==='read'&&<><div className="lesson-reading" key={section}><h2 className="lesson-page-heading">{tl(lesson.sections[section].title)}</h2><Card className="lesson-body"><p>{tl(lesson.sections[section].body)}</p></Card></div><div className="lesson-navigation"><div className="lesson-position">{lang==='kk'?'Тақырып':'Тема'} {section+1} / {lesson.sections.length}</div><div className="lesson-read-actions"><button className="btn btn-secondary" disabled={section===0} onClick={()=>moveToSection(section-1)}><ArrowLeft size={16}/>{t('common.prev')}</button><button className="btn btn-primary" onClick={()=>{if(section<lesson.sections.length-1)moveToSection(section+1);else if(quiz){setPhase('quiz');window.scrollTo({top:0,behavior:'smooth'});}else finish()}}>{section<lesson.sections.length-1?t('common.next'):t('education.quizTitle')}<ArrowRight size={16}/></button></div></div></>}
 {phase!=='read'&&quiz&&<><span className="eyebrow">{phase==='quiz'?t('education.quizTitle'):t('simulator.result')}</span><h2 className="lesson-page-heading">{tl(quiz.question)}</h2><div className="lesson-quiz-options">{quiz.options.map((option,i)=><button key={i} aria-pressed={answer===i} disabled={phase==='result'} className={'quiz-option '+(phase==='result'&&option.correct?' correct':phase==='result'&&answer===i?' incorrect':answer===i?' chosen':'')} onClick={()=>setAnswer(i)}><span className={'choice-indicator '+(phase==='result'&&option.correct?' answer-correct':'')}>{phase==='result'&&option.correct?<Check size={13}/>:answer===i&&phase==='result'?<X size={13}/>:answer===i?<Check size={13}/>:null}</span>{tl(option.text)}</button>)}</div>{phase==='result'&&<Card className={'answer-feedback '+(correct?'is-correct':'is-incorrect')}><b>{correct?t('education.correct'):t('education.incorrect')}</b><p>{tl(quiz.options[answer??0].explain)}</p></Card>}<button className="btn btn-primary full-btn" disabled={answer===null&&phase==='quiz'} onClick={()=>{if(phase==='quiz')setPhase('result');else finish()}}>{phase==='quiz'?t('education.checkAnswer'):t('education.finishLesson')}<ArrowRight size={16}/></button></>}
 <p className="fine-print">{t('common.notLegalAdvice')}</p></>;
}
function SimulatorScreen({scenario,go,onNext}:{scenario:SimScenario;go:(s:Screen)=>void;onNext:(s:SimScenario)=>void}) {
 const {t,tl,lang}=useI18n(); const [choice,setChoice]=useState<string|null>(null); const selected=scenario.options.find(option=>option.id===choice); const completed=readJSON<string[]>(KEYS.simulator,[]); const index=scenarios.findIndex(item=>item.id===scenario.id);
 const choose=(id:string)=>{setChoice(id);if(!completed.includes(scenario.id))writeJSON(KEYS.simulator,[...completed,scenario.id]);};
 return <><div className="lesson-header"><button className="lesson-back" onClick={()=>go('education')} aria-label={t('common.back')}><ArrowLeft size={20}/></button><h1>{t('simulator.title')}</h1></div><span className="scenario-category">{t(`education.category.${scenario.category}` as Parameters<typeof t>[0])}</span><Card className="scenario-card"><span className="eyebrow">{t('simulator.question')}</span><h2>{tl(scenario.title)}</h2><p>{tl(scenario.situation)}</p></Card><SectionLabel>{t('simulator.choose')}</SectionLabel><div className="option-list">{scenario.options.map(option=><button aria-pressed={choice===option.id} className={'option-btn'+(choice===option.id?' chosen':'')} key={option.id} onClick={()=>choose(option.id)}>{tl(option.text)}{choice===option.id&&<Check size={16}/>}</button>)}</div>{selected&&<Card className={'verdict-card '+selected.verdict}><span className="eyebrow">{t('simulator.result')}</span><h3>{t(`simulator.${selected.verdict}` as Parameters<typeof t>[0])}</h3><h4>{t('simulator.feedback')}</h4><p>{tl(selected.feedback)}</p><h4>{t('simulator.risks')}</h4><p>{tl(selected.risks)}</p><h4>{t('simulator.rightsAffected')}</h4><p>{tl(selected.rights)}</p><hr/><h4>{t('simulator.takeaway')}</h4><p>{tl(scenario.takeaway)}</p><small className="scenario-progress">{t('simulator.progress')}: {completed.length}/{scenarios.length}</small></Card>}<button className="btn btn-primary full-btn simulator-next" onClick={()=>{onNext(scenarios[(index+1)%scenarios.length]);setChoice(null);window.scrollTo({top:0,behavior:'smooth'})}}>{t('simulator.next')}<ArrowRight size={16}/></button><p className="fine-print">{lang==='kk'?'Оқу сценарийі нақты оқиғаға заңдық баға бермейді.':'Учебный сценарий не даёт юридическую оценку реальной ситуации.'}</p></>;
}
function StatementScreen({back,notify}:{back:()=>void;notify:(s:string)=>void}){const{t,tl,lang}=useI18n();const templates:StatementTemplate[]=[{id:'police',title:{kk:'Полицияға өтініш',ru:'Обращение в полицию'},description:{kk:'Оқиға туралы өтініштің өңделетін жобасы.',ru:'Редактируемый черновик заявления о происшествии.'},addressee:{kk:'Полиция органына',ru:'В орган полиции'},purpose:{kk:'Құжатты полиция бөлімшесіне немесе ресми арнаға тапсырыңыз.',ru:'Подайте документ в отдел полиции или через официальный канал.'},fields:[{id:'name',label:{kk:'Аты-жөні',ru:'ФИО'},placeholder:{kk:'Толық аты-жөніңіз',ru:'Ваши фамилия, имя и отчество'},type:'text',required:true},{id:'address',label:{kk:'Оқиға орны',ru:'Место события'},placeholder:{kk:'Қала, аудан немесе орын',ru:'Город, район или место'},type:'text',required:true},{id:'date',label:{kk:'Оқиға күні',ru:'Дата события'},placeholder:{kk:'Күнін таңдаңыз',ru:'Выберите дату'},type:'date',required:true},{id:'details',label:{kk:'Оқиғаның сипаттамасы',ru:'Описание события'},placeholder:{kk:'Тек құжатқа енгізуге қауіпсіз ақпаратты жазыңыз',ru:'Укажите только сведения, безопасные для включения в документ'},type:'textarea',required:true,maxLength:1500}]},{id:'school',title:{kk:'Мектеп әкімшілігіне өтініш',ru:'Обращение администрации школы'},description:{kk:'Оқу орнына арналған өңделетін өтініш жобасы.',ru:'Редактируемый проект обращения в учебное заведение.'},addressee:{kk:'Оқу орнының әкімшілігіне',ru:'Администрации учебного заведения'},purpose:{kk:'Құжатты мектепке өзіңізге қауіпсіз тәсілмен тапсырыңыз.',ru:'Передайте документ в школу безопасным для вас способом.'},fields:[{id:'name',label:{kk:'Аты-жөні',ru:'ФИО'},placeholder:{kk:'Аты-жөніңіз',ru:'Ваше имя'},type:'text',required:true},{id:'details',label:{kk:'Жағдай туралы',ru:'О ситуации'},placeholder:{kk:'Оқу орнында қандай мәселені қарастыру қажет?',ru:'Какую проблему в учебном заведении нужно рассмотреть?'},type:'textarea',required:true,maxLength:1500}]}];const [template,setTemplate]=useState<StatementTemplate|null>(null);const [fieldStep,setFieldStep]=useState(0);const [values,setValues]=useState<Record<string,string>>({});const [draft,setDraft]=useState('');const [copied,setCopied]=useState(false);async function copy(){try{await navigator.clipboard.writeText(draft);setCopied(true);notify(t('common.copied'));}catch{notify(lang==='kk'?'Көшіру үшін мәтінді ұзақ басып белгілеңіз':'Выделите и скопируйте текст вручную');}}return <><div className="lesson-header statement-header"><button className="lesson-back" onClick={back} aria-label={t('common.back')}><ArrowLeft size={20}/></button><h1>{t('statement.title')}</h1></div><p className="statement-subtitle">{t('statement.subtitle')}</p>{!template?<><p className="body-copy">{t('statement.chooseCategory')}</p>{templates.map(item=><button key={item.id} className="template-card" onClick={()=>{setTemplate(item);setValues({});setDraft('');setCopied(false);setFieldStep(0)}}><span className="plain-icon"><FileText size={19}/></span><span><b>{tl(item.title)}</b><small>{tl(item.description)}</small></span><ChevronRight size={17}/></button>)}</>:!draft?<><button className="back-inline" onClick={()=>{if(fieldStep>0)setFieldStep(fieldStep-1);else setTemplate(null)}}><ArrowLeft size={15}/>{t('common.back')}</button><div className="statement-step"><span>{lang==='kk'?'Қадам':'Шаг'} {fieldStep+1} / {template.fields.length}</span><div className="progress-track"><i style={{width:`${(fieldStep+1)/template.fields.length*100}%`}}/></div></div><h2 className="statement-form-title">{tl(template.title)}</h2><p className="secondary-text">{tl(template.purpose)}</p><form className="statement-form" onSubmit={e=>{e.preventDefault();if(fieldStep<template.fields.length-1){setFieldStep(fieldStep+1);window.scrollTo({top:0,behavior:'smooth'});return;}const place=values.address?`\n${lang==='kk'?'Оқиға орны':'Место события'}: ${values.address}`:'';const date=values.date?`\n${lang==='kk'?'Оқиға күні':'Дата события'}: ${values.date}`:'';setDraft(`${tl(template.addressee)}\n${lang==='kk'?'Кімнен':'От'}: ${values.name}\n\n${lang==='kk'?'ӨТІНІШ':'ЗАЯВЛЕНИЕ'}\n\n${values.details}${place}${date}\n\n${lang==='kk'?'Күні':'Дата'}: ________________\n${lang==='kk'?'Қолы':'Подпись'}: ________________`);}}>{template.fields.slice(fieldStep,fieldStep+1).map(f=><label key={f.id}>{tl(f.label)}{f.type==='textarea'?<textarea className="field" required={f.required} maxLength={f.maxLength} placeholder={tl(f.placeholder)} value={values[f.id]??''} onChange={e=>setValues({...values,[f.id]:e.target.value})}/>:<input className="field" required={f.required} maxLength={f.maxLength} type={f.type} placeholder={tl(f.placeholder)} value={values[f.id]??''} onChange={e=>setValues({...values,[f.id]:e.target.value})}/>}</label>)}<Card className="privacy-callout"><LockKeyhole size={17}/><p>{lang==='kk'?'Деректер жіберілмейді және беттен шыққанда сақталмайды.':'Данные никуда не отправляются и не сохраняются после выхода со страницы.'}</p></Card><p className="fine-print">{t('statement.disclaimer')}</p><button className="btn btn-primary full-btn" type="submit">{fieldStep<template.fields.length-1?t('common.next'):t('statement.generate')}<ArrowRight size={16}/></button></form></>:<><button className="back-inline" onClick={()=>{setDraft('');setFieldStep(0)}}><ArrowLeft size={15}/>{t('statement.edit')}</button><SectionLabel>{t('statement.preview')}</SectionLabel><textarea className="draft-preview" value={draft} onChange={e=>setDraft(e.target.value)} aria-label={t('statement.preview')}/><p className="secondary-text">{t('statement.copyNote')}</p><button className="btn btn-primary full-btn" onClick={copy}><Copy size={17}/>{copied?t('common.copied'):t('common.copy')}</button><button className="btn btn-secondary full-btn" onClick={()=>{setTemplate(null);setDraft('')}}>{t('common.restart')}</button><p className="fine-print">{t('statement.disclaimer')}</p></>}</>}

function SettingsScreen({dark,setTheme,back,go}:{dark:boolean;setTheme:(v:boolean)=>void;back:()=>void;go:(s:Screen)=>void}) {
 const {t,lang,setLang}=useI18n();
 return <><div className="lesson-header"><button className="lesson-back" onClick={back} aria-label={t('common.back')}><ArrowLeft size={20}/></button><h1>{t('settings.title')}</h1></div><div className="settings-list"><div className="settings-control"><span>{lang==='kk'?'Тақырып':'Тема'}</span><div className="settings-segment" role="group" aria-label={lang==='kk'?'Тақырып':'Тема'}><button aria-label={t('settings.themeLight')} aria-pressed={!dark} onClick={()=>setTheme(false)}><Sun size={19}/></button><button aria-label={t('settings.themeDark')} aria-pressed={dark} onClick={()=>setTheme(true)}><Moon size={19}/></button></div></div><div className="settings-control"><span>{t('settings.language')}</span><div className="settings-segment" role="group" aria-label={t('settings.language')}><button aria-pressed={lang==='ru'} onClick={()=>setLang('ru')}>RU</button><button aria-pressed={lang==='kk'} onClick={()=>setLang('kk')}>KZ</button></div></div></div><SectionLabel>{t('settings.aboutApp')}</SectionLabel><div className="group-card"><Row icon={<CircleHelp size={17}/>} title={t('about.title')} onClick={()=>go('about')}/><Row icon={<LockKeyhole size={17}/>} title={t('privacy.title')} onClick={()=>go('privacy')}/><Row icon={<FileText size={17}/>} title={t('settings.research')} onClick={()=>go('research')}/></div></>;
}

function ResearchScreen({go,back,notify}:{go:(s:Screen)=>void;back:()=>void;notify:(s:string)=>void}) {
 const {t,tl,lang}=useI18n();
 type Response = Record<string,string|string[]>;
 const [started,setStarted]=useState(false); const [step,setStep]=useState(0); const [answers,setAnswers]=useState<Response>({}); const [submitted,setSubmitted]=useState(false);
 const previous=readJSON<Response[]>(KEYS.survey,[]); const question=surveyQuestions[step]; const selected=answers[question?.id];
 const choose=(value:string)=>{ if(question.type==='multi'){const old=Array.isArray(selected)?selected:[];setAnswers({...answers,[question.id]:old.includes(value)?old.filter(x=>x!==value):[...old,value]});}else setAnswers({...answers,[question.id]:value}); };
 const done=()=>{const list=readJSON<Response[]>(KEYS.survey,[]);writeJSON(KEYS.survey,[...list,answers]);setSubmitted(true);setStarted(false);notify(t('research.thanks'));};
 return <><ScreenTitle title={t('research.title')} sub={t('research.subtitle')} back={back}/>
 <Card className="research-about"><span className="plain-icon"><CircleHelp size={19}/></span><h3>{t('research.actuality')}</h3><p>{tl({kk:'Зорлық-зомбылықтың алдын алу үшін құқықтық ақпарат пен көмек жолдары қолжетімді болуы керек.',ru:'Для профилактики насилия правовая информация и способы получить помощь должны быть доступны.'})}</p><h3>{t('research.methods')}</h3><p>{t('research.surveyIntro')}</p></Card>
 <Card className="privacy-callout"><LockKeyhole size={17}/><p>{t('research.noPersonal')} {t('research.localNote')}</p></Card>
 {!started&&!submitted&&<button className="btn btn-primary full-btn" onClick={()=>setStarted(true)}>{t('research.start')}<ArrowRight size={16}/></button>}
 {started&&!submitted&&<><div className="survey-progress"><span>{step+1}/{surveyQuestions.length} {t('research.question')}</span><div className="progress-track"><i style={{width:`${(step+1)/surveyQuestions.length*100}%`}}/></div></div><Card className="survey-q" key={question.id}><span className="eyebrow">{t('research.question')} {step+1}</span><h3>{tl(question.text)}</h3>{question.hint&&<p className="survey-hint">{tl(question.hint)}</p>}<div className="survey-options">{question.options.map(option=>{const active=Array.isArray(selected)?selected.includes(option.value):selected===option.value;return <button type="button" aria-pressed={active} className={'quiz-option '+(active?'chosen':'')} key={option.value} onClick={()=>choose(option.value)}><span className={'choice-indicator '+(question.type==='multi'?'square':'')}>{active&&<Check size={13}/>}</span>{tl(option.label)}</button>})}</div></Card><div className="survey-actions"><button className="btn btn-secondary" disabled={step===0} onClick={()=>setStep(s=>Math.max(0,s-1))}>{t('common.prev')}</button>{step<surveyQuestions.length-1?<button className="btn btn-primary" disabled={!selected||(Array.isArray(selected)&&selected.length===0)} onClick={()=>setStep(s=>s+1)}>{t('common.next')}<ArrowRight size={15}/></button>:<button className="btn btn-primary" disabled={!selected||(Array.isArray(selected)&&selected.length===0)} onClick={done}>{t('research.submit')}<Check size={16}/></button>}</div></>}
 {submitted&&<Card className="thankyou-card"><span className="plain-icon"><Check size={22}/></span><h2>{t('research.thanks')}</h2><p>{t('research.thanksBody')}</p></Card>}
 <SectionLabel>{t('research.results')} <span className="count-label">{previous.length}</span></SectionLabel>
 {previous.length===0?<Card className="empty-results">{t('research.noResults')}</Card>:surveyQuestions.map(q=><Card className="result-row" key={q.id}><h3>{tl(q.text)}</h3>{q.options.map(option=>{const count=previous.filter(row=>Array.isArray(row[q.id])?row[q.id].includes(option.value):row[q.id]===option.value).length;const max=Math.max(...q.options.map(o=>previous.filter(row=>Array.isArray(row[q.id])?row[q.id].includes(o.value):row[q.id]===o.value).length),1);return <div className="bar-result" key={option.value}><span>{tl(option.label)}</span><div><i style={{width:`${count/max*100}%`}}/></div><b>{count}</b></div>})}</Card>)}
 <p className="fine-print">{t('research.localNote')} · {lang==='kk'?'Жауаптар серверге жіберілмейді.':'Ответы не отправляются на сервер.'}</p></>;
}
function InfoScreen({kind,go}:{kind:'about'|'privacy';go:()=>void}) {
 const {t}=useI18n(); const isAbout=kind==='about';
 const sections=isAbout?[[t('about.mission'),t('about.missionText')],[t('about.audience'),t('about.audienceText')],[t('about.limits'),t('about.limitsText')],[t('about.tech'),t('about.offlineText')]]:[[t('privacy.minimization'),t('privacy.minimizationText')],[t('privacy.local'),t('privacy.localText')],[t('privacy.noTracking'),t('privacy.noTrackingText')],[t('privacy.noAnon'),t('privacy.noAnonText')]];
 return <><div className="lesson-header"><button className="lesson-back" onClick={go} aria-label={t('common.back')}><ArrowLeft size={20}/></button><h1>{t(isAbout?'about.title':'privacy.title')}</h1></div><div className="info-content">{sections.map(([title,body])=><section key={title} className="info-section"><h2>{title}</h2><p>{body}</p></section>)}</div></>;
}
