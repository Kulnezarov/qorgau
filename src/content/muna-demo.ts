export const munaScenarios = {
  "school": { question: { ru: "Что делать при буллинге в школе?", kk: "Мектепте буллинг болса не істеу керек?" }, scope: "Prioritize immediate safety, involve a trusted adult or school staff, and do not confront the aggressor alone." },
  "cyberbullying": { question: { ru: "Как защититься от кибербуллинга?", kk: "Кибербуллингтен қалай қорғануға болады?" }, scope: "Do not retaliate; use built-in reporting, mute or block, save messages only if safe, and reach a trusted adult." },
  "family": { question: { ru: "Куда обратиться при домашнем насилии?", kk: "Отбасындағы зорлық кезінде қайда жүгінуге болады?" }, scope: "Prioritize reaching a safe place and local official emergency services if in immediate danger; seek a trusted adult or a specialist support service. Do not advise confrontation." },
  "stalking": { question: { ru: "Как распознать преследование?", kk: "Сталкингті қалай тануға болады?" }, scope: "Explain repeated unwanted following or contact as a possible sign, not a legal finding; seek help if unsafe." },
  "child-rights": { question: { ru: "Какие права есть у ребёнка?", kk: "Баланың қандай құқықтары бар?" }, scope: "Explain rights to dignity, safety, education and help in plain language, without citing law or deciding a legal case." },
  "safe-help": { question: { ru: "Как обратиться за помощью безопасно?", kk: "Көмекке қалай қауіпсіз жүгінуге болады?" }, scope: "Offer a trusted adult, school support or an official help service; if monitored, seek a safer device or in-person channel if safe." },
  "evidence": { question: { ru: "Как сохранить доказательства угроз?", kk: "Қорқыту дәлелдерін қалай сақтауға болады?" }, scope: "If safe, preserve original messages, timestamps and links privately; do not contact the aggressor or reproduce harmful material publicly." },
  "school-letter": { question: { ru: "Как написать обращение в школу?", kk: "Мектепке өтінішті қалай жазуға болады?" }, scope: "Explain recipient, factual description, request for help and date. Do not ask the user for details; refer to the in-app template." },
  "online": { question: { ru: "Что делать, если угрожают в интернете?", kk: "Интернетте қорқытса не істеу керек?" }, scope: "Do not engage with threats; if there is immediate danger prioritize safety and official emergency services; preserve evidence only if safe." },
  "privacy": { question: { ru: "Как защитить личные данные?", kk: "Жеке деректерді қалай қорғауға болады?" }, scope: "Do not share address, phone or school, review privacy and block/report strangers; if threatened contact a trusted adult." },
  "police": { question: { ru: "Когда нужно обращаться в полицию?", kk: "Полицияға қашан жүгіну керек?" }, scope: "For immediate danger refer to official emergency services, not to the chatbot; otherwise suggest an official help service without guaranteeing outcomes." },
  "support-friend": { question: { ru: "Как помочь другу, который столкнулся с травлей?", kk: "Буллингке ұшыраған досыма қалай көмектесемін?" }, scope: "Listen and offer to accompany your friend to a trusted adult if safe; do not confront the group or promise secrecy if someone is in danger." },
};
export type MunaId = keyof typeof munaScenarios;
export const munaIds = Object.keys(munaScenarios) as MunaId[];
export function isMunaId(value: unknown): value is MunaId {
  return typeof value === "string" && Object.hasOwn(munaScenarios, value);
}

export const munaIdentity = {
  answer: {
    ru: 'Я ИИ-помощник QORGAU, созданный 08.12.2026 разработчиком Сардором. Моя модель — Muna 1.2.',
    kk: 'Мен QORGAU-дың ЖИ көмекшісімін. Мені әзірлеуші Сардор 08.12.2026 күні жасады. Моделім — Muna 1.2.'
  }
};

function normalize(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim().replace(/ё/g, 'е');
}

export function isMunaIdentityQuestion(value: string) {
  const q = normalize(value);
  return q.length <= 100 && /^(?:(?:привет|здравствуйте|сәлем) )?(?:кто ты|ты кто|кто ты такой|кто ты такая|как тебя зовут|представься|какая у тебя модель|какая у тебя версия|какая твоя модель|какая модель|что ты за модель|ты какая модель|назови свою модель|кто тебя создал|кто твой разработчик|когда тебя создали|сен кімсің|моделің қандай|сені кім жасады|сені қашан жасады)(?: пожалуйста)?$/u.test(q);
}

export function findMunaSuggestion(value: string) {
  const q = normalize(value);
  return munaIds.find(id => normalize(munaScenarios[id].question.ru) === q || normalize(munaScenarios[id].question.kk) === q);
}

const topicPatterns: ReadonlyArray<readonly [MunaId, RegExp]> = [
  ['school-letter', /(?:письм|заявлен|обращен|өтініш).*(?:школ|мектеп)|(?:школ|мектеп).*(?:письм|заявлен|обращен|өтініш)/u],
  ['family', /домашн.*насил|семейн.*насил|бьют дома|меня бьет (?:муж|отец|мать)|отбас.*зорлық|үйде ұр/u],
  ['stalking', /сталкинг|преслед|следит за мной|аңды/u],
  ['child-rights', /прав.*реб[её]н|прав.*детей|реб[её]н.*прав|балан.*құқы/u],
  ['evidence', /доказательств|скриншот|сохран.*угроз|дәлел|скрин/u],
  ['privacy', /личн.*данн|адрес.*прос|прос.*адрес|персональн.*данн|жеке дерек|мекенжай/u],
  ['support-friend', /(?:друг|подруг|досым).*(?:трав|булл|мазақ)|(?:помочь|қолдау).*(?:друг|дос)/u],
  ['police', /полици|полиция|участков/u],
  ['online', /(?:угрож|угроз|қорқыт).*(?:чат|интернет|онлайн|желі)|(?:чат|интернет|онлайн|желі).*(?:угрож|угроз|қорқыт)/u],
  ['cyberbullying', /кибербул|кибертрав|(?:чат|интернет|онлайн|желі).*(?:трав|обиж|унижа|мазақ)|(?:трав|обиж|унижа|мазақ).*(?:чат|интернет|онлайн|желі)/u],
  ['school', /булл|затрав|травят|травл|однокласс.*(?:униж|обзыв)|(?:школ|мектеп).*(?:обзыва|мазақ|қорл)|мазақ/u],
  ['safe-help', /(?:куда|кому|к кому).*(?:помощ|обрат|пожал)|сұра.*көмек|көмек.*(?:қайда|кім)/u]
];

export const munaFollowUps = {
  online: { ru: 'А если это происходит в интернете?', kk: 'Ал бұл интернетте болса ше?', scope: 'Adapt the previous safety topic to an online setting.' },
  evidence: { ru: 'Какие доказательства можно сохранить безопасно?', kk: 'Қандай дәлелді қауіпсіз сақтауға болады?', scope: 'Focus on safe preservation of evidence, only if doing so would not put a person at risk.' },
  help: { ru: 'К кому лучше обратиться в этой ситуации?', kk: 'Бұл жағдайда кімге жүгінген дұрыс?', scope: 'Focus on safe, appropriate people or official services to contact; do not invent contact details.' },
  next: { ru: 'Что можно сделать дальше?', kk: 'Одан кейін не істеуге болады?', scope: 'Give a safe next step and an alternative; do not assume the person acted on earlier advice.' }
};
export type MunaFollowUp = keyof typeof munaFollowUps;
export function isMunaFollowUp(value: unknown): value is MunaFollowUp {
  return typeof value === 'string' && Object.hasOwn(munaFollowUps, value);
}
export type MunaTurn = { scenario: MunaId; followUp?: MunaFollowUp };

export function routeMunaQuestion(value: string, previous?: MunaId): MunaTurn | undefined {
  const exact=findMunaSuggestion(value);
  if(exact)return {scenario:exact};
  const q=normalize(value);
  if(previous) {
    const followUp = /^(?:а |ал )?(?:если|это|там|в )?.*(?:чате|онлайн|интернете|интернетте|желіде).*(?:ше)?$/u.test(q) && /^(?:а если|а в|ал |если это|если в)/u.test(q) ? 'online'
      : /^(?:а\s+)?(?:как|какие|что).*?(?:доказательств|скриншот|сохранить)|^(?:ал )?.*дәлел.*(?:қалай|ше)/u.test(q) ? 'evidence'
      : /^(?:(?:а )?(?:кому|к кому|куда)(?= |$)|ал (?:кімге|қайда))/u.test(q) ? 'help'
      : /^(?:а )?(?:что (?:делать )?дальше|и что потом|следующий шаг|что теперь делать|одан кейін не істеймін|енді не істеймін)$/u.test(q) ? 'next' : undefined;
    if(followUp)return {scenario:previous,followUp};
  }
  const found=topicPatterns.find(([,pattern])=>pattern.test(q));
  return found ? {scenario:found[0]} : undefined;
}
