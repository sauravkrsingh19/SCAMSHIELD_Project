import { useState } from 'react'
import { Send, Eraser, ClipboardPaste } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'
import LoadingState from './LoadingState.jsx'
import ResultCard from './ResultCard.jsx'
import { api } from '../services/api.js'

export default function MessageChecker({ initialText = '' }) {
  const { t, lang } = useLanguage()
  const [text, setText] = useState(initialText)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function analyze() {
    if (text.trim().length < 10) { setError('Too short — paste a fuller message.'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      setResult(await api.analyzeMessage(text, lang))
    } catch (e) {
      setError(e.message || t.common.error)
    } finally {
      setLoading(false)
    }
  }

  async function paste() {
    try {
      const clip = await navigator.clipboard.readText()
      if (clip) setText((prev) => (prev ? prev + '\n' + clip : clip))
    } catch { /* clipboard permission denied */ }
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.message.placeholder}
          rows={7}
          maxLength={6000}
          className="input-dark resize-y pr-24"
          aria-label={t.tabs.message}
        />
        <span className="absolute bottom-3 right-4 text-xs text-slate-500" aria-live="polite">
          {text.length} {t.message.chars}
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={analyze} disabled={loading || text.trim().length < 10} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
          <Send size={18} /> {t.message.analyze}
        </button>
        <button onClick={paste} className="btn-ghost" disabled={loading}>
          <ClipboardPaste size={16} /> {t.message.paste}
        </button>
        <button onClick={() => { setText(''); setResult(null); setError('') }} className="btn-ghost" disabled={loading}>
          <Eraser size={16} /> {t.message.clear}
        </button>
      </div>
      <p className="text-xs text-slate-500">{t.message.hint}</p>
      {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
      {loading && <LoadingState />}
      {!loading && result && <ResultCard result={result} />}
    </div>
  )
}
