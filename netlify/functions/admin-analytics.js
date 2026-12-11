// /.netlify/functions/admin-analytics?action=overview|categories|security|settings|samples
// GET = read, POST = update_sample / update_setting.
// All endpoints verify the admin session server-side.
import { requireAdmin, jsonResponse } from './_lib/admin-auth.js'
import { getSupabase, parseJsonBody } from './_lib/helpers.js'

export default async (req) => {
  const denied = requireAdmin(req)
  if (denied) return denied

  const supabase = await getSupabase()
  if (!supabase) return jsonResponse(503, { error: 'Database not configured.' })

  const params = new URL(req.url).searchParams
  const action = params.get('action') || 'overview'

  if (req.method === 'POST') {
    const body = (await parseJsonBody(req)) || {}
    if (action === 'update_sample' && body.id) {
      const { error } = await supabase.from('demo_samples').update({
        label: String(body.label || '').slice(0, 200),
        content: String(body.content || '').slice(0, 4000),
        enabled: Boolean(body.enabled),
      }).eq('id', body.id)
      return error ? jsonResponse(500, { error: 'Update failed.' }) : jsonResponse(200, { ok: true })
    }
    if (action === 'update_setting' && body.key) {
      const { error } = await supabase.from('application_settings').upsert({
        key: String(body.key).slice(0, 100), value: String(body.value || '').slice(0, 1000),
      })
      return error ? jsonResponse(500, { error: 'Update failed.' }) : jsonResponse(200, { ok: true })
    }
    return jsonResponse(400, { error: 'Unknown action' })
  }

  if (req.method !== 'GET') return jsonResponse(405, { error: 'Method not allowed' })

  try {
    if (action === 'overview') {
      const { data: stats } = await supabase.from('analysis_statistics').select('verdict, created_at')
      const rows = stats || []
      const now = Date.now()
      const day = 24 * 3600 * 1000
      const count = (v) => rows.filter((r) => r.verdict === v).length
      return jsonResponse(200, {
        total: rows.length,
        safe: count('SAFE'),
        suspicious: count('SUSPICIOUS'),
        scam: count('SCAM'),
        last_24h: rows.filter((r) => now - new Date(r.created_at).getTime() < day).length,
        last_7d: rows.filter((r) => now - new Date(r.created_at).getTime() < 7 * day).length,
      })
    }

    if (action === 'categories') {
      const { data } = await supabase.from('analysis_statistics').select('category, verdict')
      const byCat = {}
      (data || []).forEach((r) => {
        byCat[r.category] = byCat[r.category] || { total: 0, scam: 0, suspicious: 0 }
        byCat[r.category].total += 1
        if (r.verdict === 'SCAM') byCat[r.category].scam += 1
        if (r.verdict === 'SUSPICIOUS') byCat[r.category].suspicious += 1
      })
      const { data: langs } = await supabase.from('analysis_statistics').select('language')
      const byLang = {}
      ;(langs || []).forEach((r) => { byLang[r.language] = (byLang[r.language] || 0) + 1 })
      return jsonResponse(200, { categories: byCat, languages: byLang })
    }

    if (action === 'security') {
      const { data } = await supabase
        .from('security_events')
        .select('event_type, detail, created_at')
        .order('created_at', { ascending: false })
        .limit(100)
      const rows = data || []
      return jsonResponse(200, {
        failed_logins: rows.filter((r) => r.event_type === 'failed_login').length,
        rate_limited: rows.filter((r) => r.event_type === 'rate_limited').length,
        events: rows,
      })
    }

    if (action === 'samples') {
      const { data } = await supabase.from('demo_samples').select('*').order('sort_order')
      return jsonResponse(200, { samples: data || [] })
    }

    if (action === 'settings') {
      const { data } = await supabase.from('application_settings').select('key, value')
      const settings = {}
      ;(data || []).forEach((r) => { settings[r.key] = r.value })
      return jsonResponse(200, { settings })
    }

    return jsonResponse(400, { error: 'Unknown action' })
  } catch (err) {
    console.error('[admin-analytics]', err)
    return jsonResponse(500, { error: 'Failed to load analytics.' })
  }
}
