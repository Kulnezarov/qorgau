import * as crypto from 'node:crypto';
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
  if (id === 'next/server') return { NextResponse: Response };
  if (id === '@/src/content/muna-demo') return demo;
  throw new Error('unexpected import');
});

const lessons = load('../src/content/lessons.ts', () => { throw new Error('unexpected import'); }).lessons;
const quiz = lessons.find(lesson => lesson.id === 'rights-basics').quiz;
assert.deepEqual(quiz.options.filter(o => o.correct).map(o => o.text), [{ru: 'Статья 20', kk: '20-бап'}]);
assert.equal(new Set(quiz.options.map(o => o.text.kk)).size, quiz.options.length);

const call = (body, headers) => POST(new Request('http://localhost/api/chat', { method: 'POST', headers, body: JSON.stringify(body) }));
delete process.env.MUNA_DEMO_CODE;
let requests = 0;
globalThis.fetch = async (url, init) => {
  requests++;
  assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(init.headers.Authorization, 'Bearer fixture-not-a-real-key');
  const payload = JSON.parse(init.body);
  assert.equal(payload.model, 'openai/gpt-oss-20b');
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
process.env.MUNA_DEMO_CODE='fixture-not-a-real-demo-code';
const authorized={'X-Muna-Demo-Code':process.env.MUNA_DEMO_CODE,'X-Muna-Adult':'1'};
assert.equal((await call({scenario:'school',lang:'kk'})).status,401);
assert.equal((await call({scenario:'school',lang:'kk'},{'X-Muna-Demo-Code':process.env.MUNA_DEMO_CODE})).status,401);
assert.equal((await call({scenario:'school',lang:'kk'},{...authorized,'X-Muna-Demo-Code':'X'.repeat(process.env.MUNA_DEMO_CODE.length)})).status,401);
assert.equal((await call({scenario:'school',lang:'kk',text:'not allowed'},authorized)).status,400);
assert.equal((await call({scenario:'school',lang:['kk']},authorized)).status,400);
assert.equal(requests,1);
assert.equal((await call({scenario:'school',lang:'kk'},authorized)).status,200);
assert.equal(requests,2);
delete process.env.GROQ_API_KEY;
assert.equal((await call({scenario:'school',lang:'kk'},authorized)).status,503);
assert.equal(requests,2);
console.log('PASS: hosted authorization, age confirmation and no forwarding free-form content');
