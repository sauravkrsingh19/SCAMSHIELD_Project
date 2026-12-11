// Owner-only admin authentication (Netlify Functions v2 / Fetch API).
// - No public registration.
// - Password verified against ADMIN_PASSWORD_HASH (scrypt, no deps).
// - Session = HMAC-signed token in an HttpOnly, Secure, SameSite=Strict cookie.
// - Every admin function independently verifies the cookie.

import crypto from 'node:crypto'
import { jsonResponse, rateLimit, logSecurityEvent, clientIp } from './helpers.js'

const COOKIE_NAME = 'scamshield_admin'
const SESSION_TTL_MS = 1000 * 60 * 60 * 8 // 8 hours

function secret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'dev-only-insecure-secret'
}

// ---------- Password hashing (scrypt) ----------
export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, stored) {
  try {
    const [salt, hash] = stored.split(':')
    const candidate = crypto.scryptSync(password, salt, 64)
    const expected = Buffer.from(hash, 'hex')
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected)
  } catch {
    return false
  }
}

// ---------- Session token ----------
function sign(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', secret()).update(data).digest('base64url')
  return `${data}.${sig}`
}

function verifyToken(token) {
  try {
    const [data, sig] = token.split('.')
    const expected = crypto.createHmac('sha256', secret()).update(data).digest('base64url')
    const a = Buffer.from(sig), b = Buffer.from(expected)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString())
    if (!payload.exp || Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export function parseCookies(req) {
  const raw = req.headers.get('cookie') || ''
  const out = {}
  raw.split(';').forEach((c) => {
    const i = c.indexOf('=')
    if (i > -1) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim())
  })
  return out
}

export function isAdmin(req) {
  const token = parseCookies(req)[COOKIE_NAME]
  return Boolean(token && verifyToken(token))
}

export function requireAdmin(req) {
  return isAdmin(req) ? null : jsonResponse(401, { error: 'Unauthorized' })
}

// ---------- Login ----------
export async function adminLogin(req) {
  const ip = clientIp(req)
  if (!rateLimit(`admin-login:${ip}`, 5, 5 * 60_000)) {
    await logSecurityEvent('rate_limited', req, 'admin-login')
    return jsonResponse(429, { error: 'Too many login attempts. Try again in 5 minutes.' })
  }

  let body = {}
  try { body = await req.json() } catch { /* fallthrough */ }
  const { email, password } = body || {}
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return jsonResponse(400, { error: 'Email and password are required.' })
  }

  const allowed = (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
  const expectedEmail = allowed[0]
  const storedHash = process.env.ADMIN_PASSWORD_HASH

  const emailOk = expectedEmail && email.trim().toLowerCase() === expectedEmail
  const passOk = storedHash && verifyPassword(password, storedHash)

  if (!emailOk || !passOk) {
    await logSecurityEvent('failed_login', req, `attempt for ${email.slice(0, 60)}`)
    return jsonResponse(401, { error: 'Invalid credentials.' })
  }

  const token = sign({ sub: 'owner', email: expectedEmail, iat: Date.now(), exp: Date.now() + SESSION_TTL_MS })
  const isProd = (process.env.URL || process.env.DEPLOY_URL || '').startsWith('https')
  const cookie = [
    `${COOKIE_NAME}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    ...(isProd ? ['Secure'] : []),
  ].join('; ')

  await logSecurityEvent('admin_login', req, 'success')
  return jsonResponse(200, { ok: true, email: expectedEmail }, { 'Set-Cookie': cookie })
}

export function adminLogout() {
  return jsonResponse(200, { ok: true }, {
    'Set-Cookie': `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`,
  })
}

export { jsonResponse }
