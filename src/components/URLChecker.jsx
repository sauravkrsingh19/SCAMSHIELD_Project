import { useState } from 'react'
import { Link2, Eraser, Search } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'
import LoadingState from './LoadingState.jsx'
import ResultCard from './ResultCard.jsx'
import { api } from '../services/api.js'
import { isProbablyUrl } from '../services/urlAnalysis.js'

export default function URLChecker() {
  const { t, lang } = useLanguage()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function analyze() {
    const trimmed = url.trim()
    if (!isProbablyUrl(trimmed)) { setError(t.url.invalid); return }
    setLoading(true); setError(''); setResult(null)
    try {
      setResult(await api.analyzeUrl(trimmed, lang))
    } catch (e) {
      setError(e.message || t.common.error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Link2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-electric-cyan" aria-hidden />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && analyze()}
            placeholder={t.url.placeholder}
            className="input-dark pl-11"
            aria-label={t.tabs.url}
            inputMode="url"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={analyze} disabled={loading || !url.trim()} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
          <Search size={18} /> {t.url.analyze}
        </button>
        <button onClick={() => { setUrl(''); setResult(null); setError('') }} className="btn-ghost" disabled={loading}>
          <Eraser size={16} /> {t.url.clear}
        </button>
      </div>
      <p className="text-xs text-slate-500">{t.url.hint}</p>
      {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
      {loading && <LoadingState />}
      {!loading && result && <ResultCard result={result} />}
    </div>
  )
}
