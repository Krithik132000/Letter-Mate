import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildLetterPrompt, buildRewritePrompt, buildSubjectPrompt, buildFallbackSubject, wordCount } from './letterPrompts.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
const publicError = error => {
  const message = String(error?.message || error || '').toLowerCase();
  if (message.includes('api key') || message.includes('unauthenticated') || message.includes('permission')) return 'AI writing is not configured correctly. Please contact the administrator.';
  if (message.includes('limit: 0') || message.includes('current quota')) return 'This Gemini key has no free-tier quota available.';
  if (message.includes('no longer available') || message.includes('not found')) return 'The configured Gemini model is unavailable for this key.';
  if (message.includes('429') || message.includes('rate limit') || message.includes('quota')) return 'The writing service is busy. Please try again later.';
  if (message.includes('timeout') || message.includes('abort')) return 'The writing service took too long to respond.';
  return 'AI writing is unavailable right now.';
};
async function generateText(model, prompt, maxOutputTokens = 300) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 25000);
  try { const result = await model.generateContent({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens } }, { signal: controller.signal }); const text = result.response.text()?.trim(); if (!text) throw new Error('Empty Gemini response'); return text; } finally { clearTimeout(timer); }
}
const getModel = env => new GoogleGenerativeAI(env.GEMINI_API_KEY).getGenerativeModel({ model: env.GEMINI_MODEL || 'gemini-3.1-flash-lite' });
async function handleGenerate(request, env) {
  if (!env.GEMINI_API_KEY) return json({ error: 'Letter generation is not configured correctly. Please contact the administrator.' }, 503);
  let payload; try { payload = await request.json(); } catch { return json({ error: 'Invalid request data.' }, 400); }
  const { letterType, formData } = payload || {};
  if (!letterType || !formData || typeof formData !== 'object' || Array.isArray(formData)) return json({ error: 'Letter type and form details are required.' }, 400);
  try {
    const model = getModel(env); let body = await generateText(model, buildLetterPrompt(letterType, formData));
    for (let attempt = 0; wordCount(body) < 50 && attempt < 1; attempt += 1) body = await generateText(model, buildLetterPrompt(letterType, formData, body));
    if (wordCount(body) < 50) { console.error('Gemini response was shorter than 50 words after retries.', { letterType, words: wordCount(body) }); return json({ error: 'The writing service returned an incomplete letter.' }, 502); }
    let subject = buildFallbackSubject(letterType, formData);
    try {
      subject = (await generateText(model, buildSubjectPrompt(letterType, formData, body), 80))
        .replace(/^subject\s*:?\s*/i, '').replace(/["'“”]+/g, '').split(/\r?\n/)[0].trim().replace(/[.!?]+$/, '').slice(0, 180) || subject;
    } catch (subjectError) {
      console.error('Gemini subject generation failed; using fallback subject.', { letterType, message: subjectError?.message });
    }
    return json({ subject, body });
  } catch (error) { console.error('Gemini letter generation failed.', { letterType, message: error?.message }); return json({ error: publicError(error) }, 502); }
}
async function handleRewrite(request, env) {
  if (!env.GEMINI_API_KEY) return json({ error: 'AI rewriting is not configured.' }, 503);
  let payload; try { payload = await request.json(); } catch { return json({ error: 'Invalid request data.' }, 400); }
  const { text, action, targetLanguage, instruction, letterType } = payload || {};
  if (!String(text || '').trim()) return json({ error: 'Text is required for rewriting.' }, 400);
  if (String(text).length > 10000) return json({ error: 'The text is too long to rewrite.' }, 400);
  if (!['custom','formal','shorten','grammar','translate'].includes(action)) return json({ error: 'Choose a supported rewrite action.' }, 400);
  if (instruction !== undefined && (typeof instruction !== 'string' || instruction.length > 2000)) return json({ error: 'The rewrite instruction is too long.' }, 400);
  if (action === 'translate' && !/^[\p{L} .-]{2,40}$/u.test(String(targetLanguage || ''))) return json({ error: 'Choose a valid target language.' }, 400);
  try { return json({ text: await generateText(getModel(env), buildRewritePrompt({ text, action, targetLanguage, instruction, letterType }), 450) }); }
  catch (error) { console.error('Gemini letter rewrite failed.', { action, letterType, message: error?.message }); return json({ error: publicError(error) }, 502); }
}
export default { async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname === '/api/generate-letter') { if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405); return handleGenerate(request, env); }
  if (url.pathname === '/api/rewrite-letter') { if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405); return handleRewrite(request, env); }
  const response = await env.ASSETS.fetch(request); if (response.status !== 404) return response;
  return env.ASSETS.fetch(new Request(`${url.origin}/index.html`, request));
} };
