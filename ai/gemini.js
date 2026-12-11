// Gemini API client (server-side only - Netlify Functions).
// Model name comes from GEMINI_MODEL env var; never hardcoded.

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

function modelName() {
  return process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
}

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY)
}

/** Extract the first JSON object from a possibly noisy model response. */
export function extractJson(text) {
  if (!text) return null
  const cleaned = text.replace(/```json|```/g, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) return null
  try {
    return JSON.parse(cleaned.slice(start, end + 1))
  } catch {
    return null
  }
}

/**
 * Call Gemini and return parsed JSON, or null on any failure
 * (missing key, rate limit, network error, bad JSON).
 */
export async function callGemini(prompt, { timeoutMs = 20000 } = {}) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null

  const url = `${GEMINI_BASE}/${modelName()}:generateContent?key=${encodeURIComponent(apiKey)}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
      }),
      signal: controller.signal,
    })
    clearTimeout(timer)

    if (!res.ok) {
      // 429 = rate limit, 400 = bad request, etc. Fail gracefully to demo mode.
      console.warn(`[gemini] HTTP ${res.status}`)
      return null
    }
    const data = await res.json()
    // Thinking models emit "thought" parts — concatenate only real text parts.
    const parts = data?.candidates?.[0]?.content?.parts || []
    const text = parts.filter((p) => !p.thought).map((p) => p.text || '').join('')
    const parsed = extractJson(text)
    if (!parsed) console.warn('[gemini] response was not valid JSON:', text.slice(0, 200))
    return parsed
  } catch (err) {
    clearTimeout(timer)
    console.warn('[gemini] request failed:', err.message)
    return null
  }
}
