function modelConfig() {
  if (process.env.LLM_PROVIDER === 'ollama') {
    return { local: true, url: 'http://127.0.0.1:11434/api/chat', model: process.env.OLLAMA_MODEL || 'qwen2.5:3b' };
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key || key === 'your_key_here') return null;
  const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  return { key, url: base + '/chat/completions', model: process.env.OPENAI_MODEL || 'gpt-4.1-mini' };
}

async function explainWithLLM(input, recommendation, request = fetch) {
  const config = modelConfig();
  const fallback = { source: 'Demo rules', explanation: recommendation.explanation };
  if (!config) return fallback;
  const facts = {
    occupants: Number(input.occupants),
    unresponsiveReported: input.unconscious === true || input.unconscious === 'true',
    hazards: ['Fire', 'Entrapment', 'Fuel leak'].filter(h => Array.isArray(input.hazards) && input.hazards.includes(h)),
    priority: recommendation.priority
  };
  const messages = [
    { role: 'system', content: 'Write a short operator briefing for a simulated crash. Restate the supplied priority and reported factors, then ask one verification question. Unreported facts are unknown. No medical advice, diagnoses, invented details or dispatch orders. Maximum 60 words.' },
    { role: 'user', content: JSON.stringify(facts) }
  ];
  const headers = { 'Content-Type': 'application/json' };
  if (!config.local) headers.Authorization = 'Bearer ' + config.key;
  try {
    const response = await request(config.url, {
      method: 'POST', headers, signal: AbortSignal.timeout(8000), redirect: 'error',
      body: JSON.stringify({ model: config.model, messages, stream: false,
        ...(config.local ? { options: { temperature: 0, num_predict: 150 } } : { temperature: 0, max_tokens: 150 }) })
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    const content = config.local ? data.message?.content : data.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim() || content.length > 800) throw Error();
    return { source: 'AI draft · ' + config.model, explanation: content.trim() };
  } catch {
    return { ...fallback, note: 'Model unavailable. Review the reported facts.' };
  }
}
module.exports = { modelConfig, explainWithLLM };
