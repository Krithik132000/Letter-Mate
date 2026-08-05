import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildLetterPrompt, wordCount } from './letterPrompts.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
const publicError = (error) => {
  const message = String(error?.message || error || '').toLowerCase();
  if (message.includes('api key') || message.includes('unauthenticated') || message.includes('permission')) return 'Letter generation is not configured correctly. Please contact the administrator.';
  if (message.includes('limit: 0') || message.includes('current quota')) return 'This Gemini key has no free-tier quota available. Enable Gemini API access for the key or provide another free-tier key.';
  if (message.includes('no longer available') || message.includes('not found')) return 'The configured Gemini model is unavailable for this key. Please contact the administrator.';
  if (message.includes('429') || message.includes('rate limit') || message.includes('quota')) return 'The writing service is busy. Please try again in a moment.';
  if (message.includes('timeout') || message.includes('abort')) return 'The writing service took too long to respond. Please try again.';
  return 'We could not generate the letter body right now. Please try again.';
};
async function generateText(model, prompt) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 25000);
  try { const result = await model.generateContent({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 220 } }, { signal: controller.signal }); const text = result.response.text()?.trim(); if (!text) throw new Error('Empty Gemini response'); return text; } finally { clearTimeout(timer); }
}
async function handleGenerate(request, env) {
  if (!env.GEMINI_API_KEY) return json({ error: 'Letter generation is not configured correctly. Please contact the administrator.' }, 503);
  let payload; try { payload = await request.json(); } catch { return json({ error: 'Invalid request data.' }, 400); }
  const { letterType, formData } = payload || {};
  if (!letterType || !formData || typeof formData !== 'object' || Array.isArray(formData)) return json({ error: 'Letter type and form details are required.' }, 400);
  try {
    const model = new GoogleGenerativeAI(env.GEMINI_API_KEY).getGenerativeModel({ model: env.GEMINI_MODEL || 'gemini-3.1-flash-lite' });
    let body = await generateText(model, buildLetterPrompt(letterType, formData));
    for (let attempt = 0; wordCount(body) < 50 && attempt < 1; attempt += 1) body = await generateText(model, buildLetterPrompt(letterType, formData, body));
    if (wordCount(body) < 50) { console.error('Gemini response was shorter than 50 words after retries.', { letterType, words: wordCount(body) }); return json({ error: 'The writing service returned an incomplete letter. Please try again.' }, 502); }
    return json({ body });
  } catch (error) { console.error('Gemini letter generation failed.', { letterType, message: error?.message }); return json({ error: publicError(error) }, 502); }
}
export default { async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname === '/api/generate-letter') { if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405); return handleGenerate(request, env); }
  const response = await env.ASSETS.fetch(request); if (response.status !== 404) return response;
  return env.ASSETS.fetch(new Request(`${url.origin}/index.html`, request));
} };
