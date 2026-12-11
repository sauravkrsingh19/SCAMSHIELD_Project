import { Link } from 'react-router-dom'
import { ShieldX } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function NotFound() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <ShieldX size={64} className="mx-auto text-red-400 mb-6" />
      <h1 className="text-3xl font-bold text-white mb-3">404 — {t.pages.notFound}</h1>
      <p className="text-slate-400 mb-8">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn-primary">{t.pages.backHome}</Link>
    </div>
  )
}
