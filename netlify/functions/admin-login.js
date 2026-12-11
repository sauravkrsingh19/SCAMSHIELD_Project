// POST /.netlify/functions/admin-login            -> sets HttpOnly session cookie
// POST /.netlify/functions/admin-login?action=logout -> clears cookie
// GET  /.netlify/functions/admin-login?action=check  -> { ok: true } if session valid
import { adminLogin, adminLogout, isAdmin, requireAdmin, jsonResponse } from './_lib/admin-auth.js'

export default async (req) => {
  const action = new URL(req.url).searchParams.get('action') || ''

  if (req.method === 'POST' && !action) return adminLogin(req)
  if (req.method === 'POST' && action === 'logout') return adminLogout()
  if (req.method === 'GET' && action === 'check') {
    if (!isAdmin(req)) return jsonResponse(401, { ok: false })
    return jsonResponse(200, { ok: true })
  }
  if (req.method === 'GET' || req.method === 'POST') {
    const denied = requireAdmin(req)
    if (denied) return denied
    return jsonResponse(200, { ok: true })
  }
  return jsonResponse(405, { error: 'Method not allowed' })
}
