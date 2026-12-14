import * as crypto from 'node:crypto';
import * as net from 'node:net';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

function load(file, resolve) {
  const text = fs.readFileSync(new URL(file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } });
  const exports = {};
  new Function('exports', 'require', outputText)(exports, resolve);
  return exports;
}

const demo = load('../src/content/muna-demo.ts', () => { throw new Error('unexpected import'); });
const { POST } = load('../app/api/chat/route.ts', id => {
  if (id === 'node:crypto') return crypto;
  if (id === 'node:net') return net;
  if (id === 'next/cache') return { unstable_cache(fn) { const cache = new Map(); return async (...args) => { const k = JSON.stringify(args); if (!cache.has(k)) cache.set(k, await fn(...args)); return cache.get(k); }; } };
  if (id === 'next/server') return { NextResponse: Response };
  if (id === '@/src/content/muna-demo') return demo;
  throw new Error('unexpected import');
});

const lessons = load('../src/content/lessons.ts', () => { throw new Error('unexpected import'); }).lessons;
const quiz = lessons.find(lesson => lesson.id === 'rights-basics').quiz;
assert.deepEqual(quiz.options.filter(o => o.correct).map(o => o.text), [{ru: 'Статья 20', kk: '20-бап'}]);
assert.equal(new Set(quiz.options.map(o => o.text.kk)).size, quiz.options.length);

const call = (body, headers) => POST(new Request('http://localhost/api/chat', { method: 'POST', headers, body: JSON.stringify(body) }));
delete process.env.VERCEL_ENV;
let requests = 0;
globalThis.fetch = async (url, init) => {
  requests++;
  assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(init.headers.Authorization, 'Bearer fixture-not-a-real-key');
  const payload = JSON.parse(init.body);
  assert.equal(payload.model, 'openai/gpt-oss-20b');
  assert.match(payload.messages[0].content, /Sadr 1\.1.*08\.12\.2026/);
  assert.equal(payload.messages[1].content, demo.munaScenarios.school.question.kk + '\n\n' + demo.munaScenarios.school.answer.kk);
  return Response.json({choices: [{message: {content: 'Жауап үлгісі.'}}]});
};
process.env.GROQ_API_KEY = 'fixture-not-a-real-key';
process.env.MUNA_GROQ_TEST = '1';
for (const env of ['production', 'test']) {
  process.env.NODE_ENV = env;
  assert.equal((await call({scenario:'school',lang:'kk'})).status, 404);
}
process.env.NODE_ENV = 'development';
delete process.env.MUNA_GROQ_TEST;
assert.equal((await call({scenario:'school'})).status, 404);
process.env.MUNA_GROQ_TEST = '1';
assert.equal((await call({scenario:'school', messages:['do not send']})).status, 400);
assert.equal((await call({scenario:'__proto__'})).status, 400);
assert.equal(requests, 0);
const response = await call({scenario:'school',lang:'kk'});
assert.equal(response.status, 200);
assert.deepEqual(await response.json(), {text:'Жауап үлгісі.',provider:'groq'});
assert.equal(requests, 1);
console.log('PASS: constitutional quiz, public/test isolation, input allowlist, and mocked Groq request');

process.env.NODE_ENV='production';
process.env.VERCEL_ENV='preview';
const adult = {'X-Muna-Adult':'1', 'X-Vercel-Forwarded-For':'192.0.2.1'};
assert.equal((await call({scenario:'school',lang:'kk'},adult)).status,404);
process.env.VERCEL_ENV='production';
assert.equal((await call({scenario:'school',lang:'kk'})).status,401);
assert.equal((await call({scenario:'school',lang:'kk',text:'not allowed'},adult)).status,400);
assert.equal((await call({scenario:'school',lang:['kk']},adult)).status,400);
assert.equal(requests,1);
for (let i=0;i<6;i++) assert.equal((await call({scenario:'school',lang:'kk'},adult)).status,200);
assert.equal(requests,1);
const throttled = await call({scenario:'school',lang:'kk'},adult);
assert.equal(throttled.status,429);
assert.equal(throttled.headers.get('Retry-After'),'60');
assert.equal((await call({scenario:'school',lang:'kk'},{...adult,'X-Vercel-Forwarded-For':'192.0.2.2'})).status,200);
assert.equal(requests,1);
delete process.env.GROQ_API_KEY;
assert.equal((await call({scenario:'school',lang:'kk'},{...adult,'X-Vercel-Forwarded-For':'192.0.2.3'})).status,503);
assert.equal(requests,1);
assert.match(demo.munaIdentity.answer.ru, /Sadr 1\.1.*08\.12\.2026/);
assert.match(demo.munaIdentity.answer.kk, /Sadr 1\.1.*08\.12\.2026/);
console.log('PASS: production without demo code, age gate, input allowlist, cache, per-visitor throttle, identity and missing key');
