import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isMunaId, munaScenarios } from '@/src/content/muna-demo';

export const runtime = 'nodejs';
export const maxDuration = 15;
const headers = { 'Cache-Control': 'no-store' };

export async function POST(request: Request) {
  // Public visitors can only use the fixed, offline examples. Model access needs a separate demo code.
  const localTest = process.env.NODE_ENV === 'development' && process.env.MUNA_GROQ_TEST === '1';
  const demoCode = process.env.MUNA_DEMO_CODE;
  if (!localTest) {
    if (!demoCode || demoCode.length < 24) return NextResponse.json({ error: 'test_disabled' }, { status: 404, headers });
    const received = Buffer.from(request.headers.get('x-muna-demo-code') ?? '');
    const expected = Buffer.from(demoCode);
    if (request.headers.get('x-muna-adult') !== '1' || received.length !== expected.length || !timingSafeEqual(received, expected)) {
      return NextResponse.json({ error: 'demo_unauthorized' }, { status: 401, headers });
    }
  }
  const key = process.env.GROQ_API_KEY;
  if (!key) return NextResponse.json({ error: 'missing_key' }, { status: 503, headers });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers }); }
  if (!body || typeof body !== 'object' || !('scenario' in body) || !isMunaId(body.scenario) || Object.keys(body).some(k => k !== 'scenario' && k !== 'lang')) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers });
  }
  if ('lang' in body && body.lang !== 'kk' && body.lang !== 'ru') return NextResponse.json({ error: 'invalid_request' }, { status: 400, headers });
  const lang = 'lang' in body && body.lang === 'kk' ? 'kk' : 'ru';
  const example = munaScenarios[body.scenario];
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: 'openai/gpt-oss-20b', reasoning_effort: 'low', max_completion_tokens: 550, temperature: 0.25,
        messages: [
          { role: 'system', content: `You are Sadr 1.1, the user-facing AI assistant for QORGAU. Sadr 1.1 is the assistant name, not the name of the underlying provider model. Do not add a self-introduction to the example answer. This is a demonstration using a fictional situation, not legal advice. Restate only the supplied example answer as 2 to 3 brief numbered steps in ${lang === 'kk' ? 'Kazakh' : 'Russian'}. Do not make legal claims or add a law, link, or contact.` },
          { role: 'user', content: `${example.question[lang]}\n\n${example.answer[lang]}` }
        ]
      }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      const error = response.status === 401 ? 'invalid_key' : response.status === 429 ? 'rate_limit' : 'provider_error';
      return NextResponse.json({ error }, { status: response.status === 429 ? 429 : 502, headers });
    }
    const data = await response.json();
    const result: unknown = data.choices?.[0]?.message?.content;
    return typeof result === 'string' && result.trim()
      ? NextResponse.json({ text: result, provider: 'groq' }, { headers })
      : NextResponse.json({ error: 'empty_response' }, { status: 502, headers });
  } catch {
    return NextResponse.json({ error: 'provider_error' }, { status: 502, headers });
  }
}
