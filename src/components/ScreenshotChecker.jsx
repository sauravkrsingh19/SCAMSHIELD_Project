import { useRef, useState } from 'react'
import { UploadCloud, FileImage, X, ScanText } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'
import LoadingState from './LoadingState.jsx'
import ResultCard from './ResultCard.jsx'
import { api } from '../services/api.js'
import { validateImageFile, verifyImageSignature, extractTextFromImage } from '../services/screenshotOCR.js'

export default function ScreenshotChecker() {
  const { t, lang } = useLanguage()
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [ocrProgress, setOcrProgress] = useState('')
  const [ocrText, setOcrText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function handleFile(f) {
    setError(''); setResult(null); setOcrText('')
    const check = validateImageFile(f)
    if (!check.ok) { setError(check.error); return }
    const sigOk = await verifyImageSignature(f)
    if (!sigOk) { setError('File content does not match an allowed image type.'); return }
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  function onDrop(e) {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer?.files?.[0]
    if (f) handleFile(f)
  }

  function remove() {
    setFile(null); setPreview(''); setOcrText(''); setResult(null); setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  async function analyze() {
    if (!file) { setError('Please choose an image first.'); return }
    setLoading(true); setError(''); setResult(null); setOcrProgress('')
    try {
      let text = ocrText
      if (!text) {
        text = await extractTextFromImage(file, (m) => {
          if (m.status === 'recognizing text') {
            setOcrProgress(`${t.screenshot.analyzing} ${Math.round((m.progress || 0) * 100)}%`)
          }
        })
        setOcrText(text)
      }
      if (text.length < 10) {
        setError('Could not extract enough text from the image. Try a clearer screenshot.')
        return
      }
      const payload = { text, language: lang, mime: file.type }
      setResult(await api.analyzeScreenshot(payload))
    } catch (e) {
      setError(e.message || t.common.error)
    } finally {
      setLoading(false); setOcrProgress('')
    }
  }

  return (
    <div className="space-y-5">
      {!file ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`card cursor-pointer border-2 border-dashed border-navy-600 p-10 text-center transition-all ${dragOver ? 'dropzone-active' : 'hover:border-electric/50'}`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          aria-label={t.screenshot.drop}
        >
          <UploadCloud size={44} className="mx-auto mb-3 text-electric-cyan" aria-hidden />
          <p className="text-slate-200 font-medium">{t.screenshot.drop}</p>
          <p className="text-xs text-slate-500 mt-1">{t.screenshot.formats}</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      ) : (
        <div className="card p-4">
          <div className="flex items-start gap-4">
            <img src={preview} alt="Screenshot preview" className="w-28 h-28 object-cover rounded-lg border border-navy-600" />
            <div className="flex-1 min-w-0">
              <p className="flex items-center gap-2 text-sm text-slate-200 truncate"><FileImage size={16} className="text-electric-cyan shrink-0" /> {file.name}</p>
              <p className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(0)} KB · {file.type}</p>
              <button onClick={remove} className="btn-ghost text-xs mt-3"><X size={14} /> {t.screenshot.remove}</button>
            </div>
          </div>
        </div>
      )}

      {ocrText && (
        <div className="card p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5"><ScanText size={14} /> {t.screenshot.preview}</p>
          <p className="text-sm text-slate-300 whitespace-pre-wrap max-h-32 overflow-y-auto">{ocrText.slice(0, 800)}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button onClick={analyze} disabled={loading || !file} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
          <ScanText size={18} /> {t.message.analyze}
        </button>
      </div>
      {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
      {ocrProgress && <p className="text-sm text-electric-cyan">{ocrProgress}</p>}
      {loading && <LoadingState label={ocrProgress || undefined} />}
      {!loading && result && <ResultCard result={result} />}
    </div>
  )
}
