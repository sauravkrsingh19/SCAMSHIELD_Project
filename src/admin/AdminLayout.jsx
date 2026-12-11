import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, BarChart3, Settings as SettingsIcon, LogOut } from 'lucide-react'
import { api } from '../services/api.js'

const TABS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
]

export default function AdminShell({ children }) {
  const [authed, setAuthed] = useState(null) // null = checking
  const navigate = useNavigate()

  useEffect(() => {
    api.adminCheck()
      .then(() => setAuthed(true))
      .catch(() => { setAuthed(false); navigate('/admin/login', { replace: true }) })
  }, [navigate])

  async function logout() {
    await api.adminLogout().catch(() => {})
    navigate('/admin/login')
  }

  if (authed === null) {
    return <div className="mx-auto max-w-5xl px-4 py-20 text-center text-slate-400">Checking session…</div>
  }
  if (!authed) return null

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold text-white">ScamShield Admin</h1>
        <button onClick={logout} className="btn-ghost text-sm"><LogOut size={16} /> Logout</button>
      </div>
      <div className="flex gap-2 mb-8 border-b border-navy-700 pb-3 overflow-x-auto">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive ? 'bg-electric/15 text-electric-light' : 'text-slate-400 hover:text-white'
              }`
            }
          >
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </div>
      {children}
    </div>
  )
}

// Re-export Outlet usage pattern: each page wraps itself in AdminShell.
export { Outlet }
