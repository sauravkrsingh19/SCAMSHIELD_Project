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

// ---------- Supabase via PostgREST (plain fetch — no SDK, no WebSocket issues) ----------
function dbBase() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return { url: url.replace(/\/+$/, ''), key }
}

export function dbConfigured() {
  return Boolean(dbBase())
}

function dbHeaders(key, prefer) {
  const h = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  }
  if (prefer) h.Prefer = prefer
  return h
}

export async function dbInsert(table, row) {
  const db = dbBase()
  if (!db) return { error: new Error('db not configured') }
  const res = await fetch(`${db.url}/rest/v1/${table}`, {
    method: 'POST',
    headers: dbHeaders(db.key, 'return=minimal'),
    body: JSON.stringify(row),
  })
  if (!res.ok) return { error: new Error(`insert ${table}: HTTP ${res.status}`) }
  return { error: null }
}

export async function dbSelect(table, { select = '*', order = null, limit = null, filters = '' } = {}) {
  const db = dbBase()
  if (!db) return { data: null, error: new Error('db not configured') }
  const params = new URLSearchParams({ select })
  if (order) params.set('order', order)
  if (limit) params.set('limit', String(limit))
  const qs = filters
    ? `?${filters}&${params}`
    : `?${params}`
  const res = await fetch(`${db.url}/rest/v1/${table}${qs}`, {
    headers: dbHeaders(db.key),
  })
  if (!res.ok) return { data: null, error: new Error(`select ${table}: HTTP ${res.status}`) }
  return { data: await res.json(), error: null }
}

export async function dbUpdate(table, match, patch) {
  const db = dbBase()
  if (!db) return { error: new Error('db not configured') }
  const res = await fetch(`${db.url}/rest/v1/${table}?id=eq.${encodeURIComponent(match.id)}`, {
    method: 'PATCH',
    headers: dbHeaders(db.key, 'return=minimal'),
    body: JSON.stringify(patch),
  })
  if (!res.ok) return { error: new Error(`update ${table}: HTTP ${res.status}`) }
  return { error: null }
}

export async function dbUpsert(table, row, onConflict = 'key') {
  const db = dbBase()
  if (!db) return { error: new Error('db not configured') }
  const res = await fetch(`${db.url}/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: 'POST',
    headers: dbHeaders(db.key, 'resolution=merge-duplicates,return=minimal'),
    body: JSON.stringify(row),
  })
  if (!res.ok) return { error: new Error(`upsert ${table}: HTTP ${res.status}`) }
  return { error: null }
}

/** Log ANONYMIZED aggregate stats only — never store message/url content. */
export async function logAnalysis(req, { type, verdict, category, language, method }) {
  try {
    if (!dbConfigured()) return
    await dbInsert('analysis_statistics', {
      analysis_type: type,
      verdict,
      category: category || 'OTHER',
      language: language || 'unknown',
      method: method || 'unknown',
    })
    await dbInsert('security_events', {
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
    if (!dbConfigured()) return
    await dbInsert('security_events', {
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
