// Shared helpers for Netlify Functions v2 (Fetch API style).
// Files/folders prefixed with "_" are NOT deployed as endpoints.

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
}

export function jsonResponse(status, body, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: { ...SECURITY_HEADERS, ...extraHeaders },
  })
}

export const badRequest = (msg) => jsonResponse(400, { error: msg })
export const unauthorized = () => jsonResponse(401, { error: 'Unauthorized' })
export const forbidden = () => jsonResponse(403, { error: 'Forbidden' })
export const tooMany = () => jsonResponse(429, { error: 'Too many requests. Please wait and try again.' })
export const serverError = () => jsonResponse(500, { error: 'Internal server error' })

// ---------- Input validation ----------
export async function parseJsonBody(req) {
  try {
    const body = await req.json()
    return body && typeof body === 'object' ? body : null
  } catch {
    return null
  }
}

export function cleanText(input, maxLen = 8000) {
  if (typeof input !== 'string') return ''
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').slice(0, maxLen).trim()
}

export function isValidUrl(str) {
  try {
    const u = new URL(str)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

// ---------- Rate limiting (in-memory, per warm instance) ----------
const buckets = new Map()

export function rateLimit(key, limit = 10, windowMs = 60_000) {
  const now = Date.now()
  const entry = buckets.get(key) || { count: 0, reset: now + windowMs }
  if (now > entry.reset) {
    entry.count = 0
    entry.reset = now + windowMs
  }
  entry.count += 1
  buckets.set(key, entry)
  return entry.count <= limit
}

export function clientIp(req) {
  return (
    req.headers.get('x-nf-client-connection-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('client-ip') ||
    'unknown'
  )
}

// ---------- Supabase (server-side, service role) ----------
let _supabase = null
export async function getSupabase() {
  if (_supabase) return _supabase
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  const { createClient } = await import('@supabase/supabase-js')
  _supabase = createClient(url, key, { auth: { persistSession: false } })
  return _supabase
}

/** Log ANONYMIZED aggregate stats only — never store message/url content. */
export async function logAnalysis(req, { type, verdict, category, language, method }) {
  try {
    const supabase = await getSupabase()
    if (!supabase) return
    await supabase.from('analysis_statistics').insert({
      analysis_type: type,
      verdict,
      category: category || 'OTHER',
      language: language || 'unknown',
      method: method || 'unknown',
    })
    await supabase.from('security_events').insert({
      event_type: 'analysis',
      ip_hash: hashIp(clientIp(req)),
      detail: `${type}:${verdict}`,
    })
  } catch (err) {
    console.warn('[stats] failed to log analysis:', err.message)
  }
}

export async function logSecurityEvent(eventType, req, detail = '') {
  try {
    const supabase = await getSupabase()
    if (!supabase) return
    await supabase.from('security_events').insert({
      event_type: eventType,
      ip_hash: hashIp(clientIp(req)),
      detail: String(detail).slice(0, 200),
    })
  } catch {
    /* non-fatal */
  }
}

function hashIp(ip) {
  let h = 0
  for (let i = 0; i < ip.length; i++) h = (h * 31 + ip.charCodeAt(i)) >>> 0
  return h.toString(16)
}
