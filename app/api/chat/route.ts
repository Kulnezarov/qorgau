import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { NextResponse } from 'next/server';
import { isMunaFollowUp, isMunaId, munaFollowUps, munaScenarios, type MunaTurn } from '@/src/content/muna-demo';

export const runtime = 'nodejs';
export const maxDuration = 15;
const headers = { 'Cache-Control': 'no-store' };
const minute = 60_000;
const requests = new Map<string, number>();
let windowStart = 0;
let providerCalls = 0;
type Language = 'kk' | 'ru';
type Reply = { text: string; provider: 'groq' };

class ProviderError extends Error {
  constructor(readonly code: string, readonly status: number) { super(code); }
}

function limited() {
  return NextResponse.json({ error: 'rate_limit' }, { status: 429, headers: { ...headers, 'Retry-After': '60' } });
}

async function generateDemo({scenario,followUp}: MunaTurn, lang: Language): Promise<Reply> {
  if (++providerCalls > 12) throw new ProviderError('rate_limit', 429);
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new ProviderError('missing_key', 503);
  const example = munaScenarios[scenario];
  const follow = followUp ? munaFollowUps[followUp] : undefined;
  const question = follow ? `Previous topic: ${example.question[lang]}\nFollow-up: ${follow[lang]}` : example.question[lang];
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: 'openai/gpt-oss-20b', reasoning_effort: 'low', max_completion_tokens: 550, temperature: 0.25,
      messages: [
        { role: 'system', content: `You are Muna 1.2, the QORGAU assistant created on 08.12.2026. The QORGAU application handles identity questions separately. For this educational request do not introduce yourself, mention your name, creator or creation date, or add a greeting. Begin directly with the practical answer. Answer the educational question freshly in 2 to 4 brief practical steps in ${lang === 'kk' ? 'Kazakh' : 'Russian'}. This is general safety information, not legal advice. Do not infer a user's personal situation. Do not add laws, links, phone numbers, or factual legal claims. Never request personal information. If danger is immediate, advise seeking local emergency help when safe. Use these guidance points, not as ready-made wording: ${example.scope}${follow ? ` Follow-up focus: ${follow.scope}` : ""}` },
        { role: 'user', content: question }
      ]
    }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new ProviderError(response.status === 429 ? 'rate_limit' : 'provider_error', response.status === 429 ? 429 : 502);
  const data = await response.json();
  const result: unknown = data.choices?.[0]?.message?.content;
  if (typeof result !== 'string' || !result.trim()) throw new ProviderError('empty_response', 502);
  return { text: result, provider: 'groq' };
}

export async function POST(request: Request) {
  const localTest = process.env.NODE_ENV === 'development' && process.env.MUNA_GROQ_TEST === '1';
  if (!localTest && process.env.VERCEL_ENV !== 'production') return NextResponse.json({ error: 'test_disabled' }, { status: 404, headers });
  if (!localTest && request.headers.get('x-muna-adult') !== '1') return NextResponse.json({ error: 'demo_unauthorized' }, { status: 401, headers });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers }); }
  if (!body || typeof body !== 'object' || !('scenario' in body) || !isMunaId(body.scenario) || Object.keys(body).some(k => k !== 'scenario' && k !== 'lang' && k !== 'followUp')) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers });
  }
  if ('lang' in body && body.lang !== 'kk' && body.lang !== 'ru') return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers });

  if ('followUp' in body && !isMunaFollowUp(body.followUp)) return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers });
  const followUp = 'followUp' in body && isMunaFollowUp(body.followUp) ? body.followUp : undefined;

  const now = Date.now();
  if (now - windowStart >= minute) {
    windowStart = now;
    requests.clear();
    providerCalls = 0;
  }
  // Vercel replaces this header at ingress. Do not trust user-supplied X-Forwarded-For.
  const forwarded = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ?? '';
  const visitor = isIP(forwarded) ? createHash('sha256').update(forwarded).digest('hex') : 'unknown';
  const count = requests.get(visitor) ?? 0;
  if (count >= 6 || (!requests.has(visitor) && requests.size >= 2048)) return limited();
  requests.set(visitor, count + 1);

  if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: 'missing_key' }, { status: 503, headers });
  const lang = 'lang' in body && body.lang === 'kk' ? 'kk' : 'ru';
  try {
    return NextResponse.json(await generateDemo({scenario:body.scenario,followUp}, lang), { headers });
  } catch (error) {
    if (error instanceof ProviderError && error.status === 429) return limited();
    if (error instanceof ProviderError) return NextResponse.json({ error: error.code }, { status: error.status, headers });
    return NextResponse.json({ error: 'provider_error' }, { status: 502, headers });
  }
}
