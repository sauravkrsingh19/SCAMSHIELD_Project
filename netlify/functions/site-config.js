// GET /.netlify/functions/site-config
// Public, read-only endpoint exposing NON-SECRET site settings
// (announcement banner, maintenance flag). Never expose secrets here.
import { jsonResponse, getSupabase } from './_lib/helpers.js'

export default async () => {
  try {
    const supabase = await getSupabase()
    if (!supabase) return jsonResponse(200, { announcement: '', maintenance: false })
    const { data } = await supabase
      .from('application_settings')
      .select('key, value')
      .in('key', ['site_announcement', 'maintenance_mode'])
    const map = {}
    ;(data || []).forEach((r) => { map[r.key] = r.value })
    return jsonResponse(200, {
      announcement: String(map.site_announcement || '').slice(0, 300),
      maintenance: map.maintenance_mode === 'true',
    })
  } catch {
    return jsonResponse(200, { announcement: '', maintenance: false })
  }
}
