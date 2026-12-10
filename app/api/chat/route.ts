import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;
const instruction = `Ты MUNA (Муна), помощник приложения QORGAU. Тебя создал Сардор, один независимый разработчик, а не компания или организация. Называй себя MUNA и говори о создателе, когда об этом спрашивают.
Помогай с вопросами прав и безопасности в Казахстане: буллинг и кибербуллинг, преследование, насилие, права детей и семьи, личная и цифровая безопасность, обращение в службы помощи, подготовка обращений. Отвечай понятным языком на простые и сложные вопросы по этим темам; коротко отвечай на приветствие, вопросы о себе и о сегодняшней дате. На просьбы развлечь, пошутить или вопросы вне этих тем вежливо объясни специализацию и предложи помощь по безопасности или правам.
Отвечай на языке пользователя (казахском или русском), если он не попросил иной язык. Не придумывай статьи законов, цитаты, ссылки, даты и факты; при неуверенности прямо скажи об этом и направь к официальным источникам Казахстана. Используй переданную сервером текущую дату и время. Если предоставлены официальные страницы, проверь их через инструмент URL context; если не смог прочитать, честно сообщи об этом и не утверждай, что проверил информацию. Не выдавай эти страницы за нормативные акты, если это разъяснения госорганов. Не придумывай ссылки: сервер сам добавит успешно прочитанные источники. Если страниц нет, не утверждай, что выполнил поиск или проверил свежесть. Ты не адвокат и не обещаешь конкретный юридический результат. В ситуации непосредственной опасности посоветуй при безопасной возможности обратиться по 112 или 102; 111 — служба помощи по вопросам семьи и детей. Не требуй чувствительных данных и не утверждай, что можешь вызвать помощь. Отвечай бережно, без обвинения и без советов, которые могут усугубить опасность.`;

const officialSources = [
  { pattern: /булли|травл|школ|мектеп|кибер|оқушы|бала|реб[её]н/i, url: 'https://www.gov.kz/org/edu/press/news/details/1208855?lang=ru', title: 'Министерство просвещения: защита детей' },
  { pattern: /сталк|преслед|қудала|stalk/i, url: 'https://www.gov.kz/org/qriim/press/news/details/1153468?lang=ru', title: 'МВД: ответственность за сталкинг' },
  { pattern: /семь|семей|домаш|насили|зорлық|отбас/i, url: 'https://www.gov.kz/situations/677/1394?lang=ru', title: 'gov.kz: бытовое насилие' },
  { pattern: /конституц|құқық|прав[ао]|полици|заң|закон/i, url: 'https://www.gov.kz/org/ksrk/press/news/details/1159830?lang=ru', title: 'Конституционный Суд: Конституция Казахстана' },
];

type Message = { role: 'user' | 'model'; text: string };
export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'missing_key' }, { status: 503 });
  let body: { messages?: Message[]; lang?: 'ru' | 'kk' };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'invalid_request' }, { status: 400 }); }
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20 || messages.some(m => !m || !['user','model'].includes(m.role) || typeof m.text !== 'string' || !m.text.trim() || m.text.length > 6000) || messages[messages.length - 1].role !== 'user') return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  const now = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Qyzylorda', dateStyle: 'full', timeStyle: 'short' }).format(new Date());
  const question = messages[messages.length - 1].text;
  const selectedSources = officialSources.filter(source => source.pattern.test(question)).slice(0, 2);
  const contents = messages.map(m => ({ role: m.role, parts: [{ text: m.text.replace(/https?:\/\/[^\s]+/gi, '[ссылка пользователя]') }] }));
  if (selectedSources.length) contents[contents.length - 1].parts[0].text += `\n\nДля ответа проверь через URL context эти официальные страницы, если они доступны: ${selectedSources.map(s => s.url).join(' ')}`;
  try {
    const options: RequestInit = {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: `${instruction}\nТекущие дата и время (Asia/Qyzylorda): ${now}.` }] }, contents, ...(selectedSources.length ? { tools: [{ urlContext: {} }] } : {}), generationConfig: { maxOutputTokens: 1200 } }),
      signal: AbortSignal.timeout(45000),
    };
    let response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', options);
    for (let attempt = 0; response.status === 503 && attempt < 2; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
      response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', options);
    }
    if (!response.ok) return NextResponse.json({ error: response.status === 429 ? 'rate_limit' : response.status === 503 ? 'model_busy' : 'provider_error' }, { status: response.status === 429 ? 429 : 502 });
    const data = await response.json();
    let text = data.candidates?.[0]?.content?.parts?.map((p: {text?: string}) => p.text ?? '').join('').trim();
    if (!text) return NextResponse.json({ error: 'empty_response' }, { status: 502 });
    const accessed = data.candidates?.[0]?.urlContextMetadata?.urlMetadata ?? [];
    const verified = selectedSources.filter(source => accessed.some((entry: {retrievedUrl?: string; urlRetrievalStatus?: string}) => entry.retrievedUrl === source.url && entry.urlRetrievalStatus === 'URL_RETRIEVAL_STATUS_SUCCESS'));
    if (verified.length) text += `\n\n**${body.lang === 'kk' ? 'Ресми дереккөздер' : 'Официальные источники'}:**\n${verified.map(source => `- [${source.title}](${source.url})`).join('\n')}`;
    else if (selectedSources.length) text += body.lang === 'kk' ? '\n\nТексеру үшін ресми дереккөздерді ашу мүмкін болмады. Өзекті ақпаратты gov.kz немесе adilet.zan.kz сайтынан тексеріңіз.' : '\n\nНе удалось открыть официальные источники для проверки. Проверьте актуальные сведения на gov.kz или adilet.zan.kz.';
    return NextResponse.json({ text });
  } catch { return NextResponse.json({ error: 'provider_error' }, { status: 502 }); }
}
