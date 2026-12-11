import { useEffect, useState } from 'react'
import { Activity, ShieldCheck, ShieldAlert, ShieldX, Clock } from 'lucide-react'
import AdminShell from './AdminLayout.jsx'
import { api } from '../services/api.js'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.adminAnalytics('overview')
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  const cards = data ? [
    { label: 'Total analyses', value: data.total, icon: Activity, cls: 'text-electric-light' },
    { label: 'Safe', value: data.safe, icon: ShieldCheck, cls: 'text-green-400' },
    { label: 'Suspicious', value: data.suspicious, icon: ShieldAlert, cls: 'text-amber-400' },
    { label: 'Scam detections', value: data.scam, icon: ShieldX, cls: 'text-red-400' },
    { label: 'Last 24 hours', value: data.last_24h, icon: Clock, cls: 'text-electric-cyan' },
    { label: 'Last 7 days', value: data.last_7d, icon: Clock, cls: 'text-electric-cyan' },
  ] : []

  return (
    <AdminShell>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      {!data && !error && <p className="text-slate-400">Loading analytics…</p>}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cards.map(({ label, value, icon: Icon, cls }) => (
            <div key={label} className="card p-5">
              <Icon size={20} className={cls} />
              <p className="text-3xl font-bold text-white mt-2">{value}</p>
              <p className="text-xs text-slate-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-500 mt-6">
        Only anonymized aggregate statistics are stored — submitted messages and screenshots are never kept.
      </p>
    </AdminShell>
  )
}
