const test = require('node:test');
const assert = require('node:assert/strict');
const { explainWithLLM } = require('./model');
const input = { location: 'private landmark', occupants: 2, hazards: ['Fire'] };
const rules = { priority: 'P1', explanation: 'Rule summary' };
test('Local draft excludes location, keeps priority and falls back on failure', async () => {
  process.env.LLM_PROVIDER = 'ollama';
  let sent;
  const draft = await explainWithLLM(input, rules, async (url, opts) => {
    sent = {url, ...opts};
    return Response.json({message:{content:'Draft'}});
  });
  assert.equal(sent.url, 'http://127.0.0.1:11434/api/chat');
  assert.equal(sent.headers.Authorization, undefined);
  assert.ok(!sent.body.includes(input.location));
  assert.equal(draft.explanation, 'Draft');
  assert.equal(rules.priority, 'P1');
  for (const response of [Response.json({}), new Response(null,{status:503})]) {
    assert.equal((await explainWithLLM(input,rules,async()=>response)).explanation, rules.explanation);
  }
});
test('Hosted response and no-key mode', async () => {
  process.env.LLM_PROVIDER = 'hosted';
  process.env.OPENAI_API_KEY = 'mock';
  const draft = await explainWithLLM(input,rules,async()=>Response.json({choices:[{message:{content:'Hosted'}}]}));
  assert.equal(draft.explanation,'Hosted');
  delete process.env.OPENAI_API_KEY;
  assert.equal((await explainWithLLM(input,rules)).source,'Demo rules');
});
