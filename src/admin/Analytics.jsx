import { useEffect, useState } from 'react'
import AdminShell from './AdminLayout.jsx'
import { api } from '../services/api.js'

const BAR_COLORS = { scam: 'bg-red-500', suspicious: 'bg-amber-500', safe: 'bg-green-500' }

export default function Analytics() {
  const [data, setData] = useState(null)
  const [security, setSecurity] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.adminAnalytics('categories').then(setData).catch((e) => setError(e.message))
    api.adminAnalytics('security').then(setSecurity).catch(() => {})
  }, [])

  const maxTotal = data ? Math.max(1, ...Object.values(data.categories).map((c) => c.total)) : 1

  return (
    <AdminShell>
      {error && <p className="text-red-400 mb-4">{error}</p>}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Scam categories</h2>
          {!data ? <p className="text-slate-400 text-sm">Loading…</p> : Object.keys(data.categories).length === 0 ? (
            <p className="text-slate-500 text-sm">No data yet — run some analyses first.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(data.categories).sort((a, b) => b[1].total - a[1].total).map(([cat, c]) => (
                <div key={cat}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-300">{cat}</span>
                    <span className="text-slate-400">{c.total} · <span className="text-red-400">{c.scam} scam</span></span>
                  </div>
                  <div className="h-2 rounded-full bg-navy-700 overflow-hidden flex">
                    <div className="bg-red-500 h-full" style={{ width: `${(c.scam / maxTotal) * 100}%` }} />
                    <div className="bg-amber-500 h-full" style={{ width: `${(c.suspicious / maxTotal) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Language distribution</h2>
          {!data ? <p className="text-slate-400 text-sm">Loading…</p> : Object.keys(data.languages).length === 0 ? (
            <p className="text-slate-500 text-sm">No data yet.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(data.languages).sort((a, b) => b[1] - a[1]).map(([lang, count]) => (
                <div key={lang} className="flex items-center gap-3">
                  <span className="w-10 text-sm font-mono text-electric-light">{lang}</span>
                  <div className="flex-1 h-2 rounded-full bg-navy-700 overflow-hidden">
                    <div className="h-full bg-electric" style={{ width: `${(count / Math.max(...Object.values(data.languages))) * 100}%` }} />
                  </div>
                  <span className="text-sm text-slate-400 w-10 text-right">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card p-6 mt-6">
        <h2 className="font-semibold text-white mb-4">Security events</h2>
        {!security ? <p className="text-slate-400 text-sm">Loading…</p> : (
          <>
            <div className="flex gap-6 mb-4 text-sm">
              <span className="text-red-400">Failed logins: {security.failed_logins}</span>
              <span className="text-amber-400">Rate-limited: {security.rate_limited}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 border-b border-navy-700">
                    <th className="py-2 pr-4">Time</th><th className="py-2 pr-4">Event</th><th className="py-2">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {security.events.slice(0, 20).map((e, i) => (
                    <tr key={i} className="border-b border-navy-800 text-slate-300">
                      <td className="py-2 pr-4 whitespace-nowrap">{new Date(e.created_at).toLocaleString()}</td>
                      <td className="py-2 pr-4 font-mono text-xs">{e.event_type}</td>
                      <td className="py-2 text-slate-400">{e.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  )
}
