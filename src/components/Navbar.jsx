import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ShieldCheck, Menu, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'
import LanguageSelector from './LanguageSelector.jsx'

export default function Navbar() {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const isAdminArea = location.pathname.startsWith('/admin')

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/how-it-works', label: t.nav.howItWorks },
    { to: '/#features', label: t.nav.features },
    { to: '/about', label: t.nav.about },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-navy-700/60 bg-navy-950/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3" aria-label="Main">
        <Link to="/" className="flex items-center gap-2.5 group" onClick={() => setOpen(false)}>
          <img src="/logo.svg" alt="" className="w-9 h-9 group-hover:scale-105 transition-transform" />
          <span className="text-lg font-bold tracking-tight text-white">
            {t.brand}<span className="text-electric-cyan">Shield</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-electric-light bg-electric/10' : 'text-slate-300 hover:text-white hover:bg-navy-800'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          {!isAdminArea && (
            <NavLink to="/#checker" className="btn-primary ml-3 !py-2 !px-4 text-sm">
              <ShieldCheck size={16} /> {t.nav.checkScam}
            </NavLink>
          )}
          <LanguageSelector />
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-navy-800"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-navy-700/60 bg-navy-950 px-4 py-4 space-y-2">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-navy-800"
            >
              {l.label}
            </NavLink>
          ))}
          {!isAdminArea && (
            <NavLink to="/#checker" onClick={() => setOpen(false)} className="btn-primary w-full mt-2">
              <ShieldCheck size={16} /> {t.nav.checkScam}
            </NavLink>
          )}
          <div className="pt-2"><LanguageSelector /></div>
        </div>
      )}
    </header>
  )
}
