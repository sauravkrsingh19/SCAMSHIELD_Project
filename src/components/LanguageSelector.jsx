import { useLanguage } from '../context/LanguageContext.jsx'
import { Languages } from 'lucide-react'

export default function LanguageSelector() {
  const { lang, setLang, languages, t } = useLanguage()
  return (
    <label className="relative inline-flex items-center">
      <Languages size={16} className="absolute left-3 text-electric-cyan pointer-events-none" aria-hidden />
      <span className="sr-only">{t.common.language}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="appearance-none rounded-lg border border-navy-600 bg-navy-800/80 pl-9 pr-8 py-1.5 text-sm text-slate-200 outline-none focus:border-electric cursor-pointer"
        aria-label={t.common.language}
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </label>
  )
}
