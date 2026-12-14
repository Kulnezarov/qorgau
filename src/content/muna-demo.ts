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
    ru: 'Я ИИ-помощник QORGAU, созданный 08.12.2026 разработчиком Сардором. Моя модель — Sadr 1.1.',
    kk: 'Мен QORGAU-дың ЖИ көмекшісімін. Мені әзірлеуші Сардор 08.12.2026 күні жасады. Моделім — Sadr 1.1.'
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
