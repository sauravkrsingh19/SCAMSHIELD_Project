import { useEffect, useState } from 'react'
import AdminShell from './AdminLayout.jsx'
import { api } from '../services/api.js'

export default function Settings() {
  const [settings, setSettings] = useState({})
  const [samples, setSamples] = useState([])
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.adminAnalytics('settings').then((d) => setSettings(d.settings || {})).catch(() => {})
    api.adminAnalytics('samples').then((d) => setSamples(d.samples || [])).catch(() => {})
  }, [])

  async function saveSetting(key, value) {
    try {
      await api.adminPost('update_setting', { key, value })
      setMsg('Setting saved.')
      setTimeout(() => setMsg(''), 2000)
    } catch { setMsg('Save failed.') }
  }

  async function toggleSample(sample) {
    try {
      await api.adminPost('update_sample', { id: sample.id, label: sample.label, content: sample.content, enabled: !sample.enabled })
      setSamples((prev) => prev.map((s) => (s.id === sample.id ? { ...s, enabled: !s.enabled } : s)))
    } catch { setMsg('Update failed.') }
  }

  const knownSettings = ['site_announcement', 'maintenance_mode', 'max_daily_analyses']

  return (
    <AdminShell>
      {msg && <p className="text-sm text-electric-light mb-4">{msg}</p>}

      <div className="card p-6 mb-6">
        <h2 className="font-semibold text-white mb-4">Application settings</h2>
        <div className="space-y-4">
          {knownSettings.map((key) => (
            <label key={key} className="block">
              <span className="text-sm text-slate-400 font-mono">{key}</span>
              <input
                className="input-dark mt-1"
                defaultValue={settings[key] || ''}
                onBlur={(e) => saveSetting(key, e.target.value)}
                placeholder="(not set)"
              />
            </label>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-4">Settings are stored in Supabase and read by backend functions. Secret values should always live in Netlify environment variables, not here.</p>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold text-white mb-4">Demo samples</h2>
        <div className="space-y-3">
          {samples.length === 0 && <p className="text-sm text-slate-500">No samples in database — run seed-demo-data.sql.</p>}
          {samples.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-4 rounded-xl border border-navy-600 bg-navy-900/60 p-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{s.label}</p>
                <p className="text-xs text-slate-500 truncate">{s.content?.slice(0, 80)}…</p>
              </div>
              <button
                onClick={() => toggleSample(s)}
                className={`badge cursor-pointer ${s.enabled ? 'verdict-safe' : 'verdict-suspicious'}`}
              >
                {s.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6 mt-6">
        <h2 className="font-semibold text-white mb-2">System status</h2>
        <ul className="text-sm text-slate-400 space-y-1">
          <li>• Frontend: React + Vite (static build)</li>
          <li>• Backend: Netlify Functions (Node.js)</li>
          <li>• Database: Supabase PostgreSQL (service-role key server-side only)</li>
          <li>• AI: Google Gemini via backend — key never exposed to browser</li>
          <li>• Rate limiting: in-memory per function instance</li>
        </ul>
      </div>
    </AdminShell>
  )
}
