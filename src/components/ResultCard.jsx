import { useRef, useState } from 'react'
import { ShieldCheck, ShieldAlert, ShieldX, Download, Share2, Copy, Check, AlertTriangle } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'

const VERDICT_STYLE = {
  SAFE: { icon: ShieldCheck, cls: 'verdict-safe', label: 'safe' },
  SUSPICIOUS: { icon: ShieldAlert, cls: 'verdict-suspicious', label: 'suspicious' },
  SCAM: { icon: ShieldX, cls: 'verdict-scam', label: 'scam' },
}

export default function ResultCard({ result }) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)
  const cardRef = useRef(null)
  if (!result) return null

  const v = VERDICT_STYLE[result.verdict] || VERDICT_STYLE.SUSPICIOUS
  const Icon = v.icon
  const catKey = result.category && t.result.categories[result.category] ? result.category : 'OTHER'

  const summaryText = `${t.result.title}: ${result.verdict} — ${result.summary}\n${t.result.actions}: ${(result.recommended_actions || []).join('; ')}`

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  async function shareResult() {
    const shareData = { title: 'ScamShield Result', text: summaryText }
    if (navigator.share) {
      try { await navigator.share(shareData) } catch { /* user cancelled */ }
    } else {
      copySummary()
    }
  }

  // Render result card to PNG via canvas (no external deps)
  function downloadPng() {
    const c = document.createElement('canvas')
    c.width = 900; c.height = 560
    const ctx = c.getContext('2d')
    // background
    const grad = ctx.createLinearGradient(0, 0, 900, 560)
    grad.addColorStop(0, '#0A1B33'); grad.addColorStop(1, '#061226')
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 900, 560)
    // header
    ctx.fillStyle = '#3B82F6'; ctx.font = 'bold 34px sans-serif'
    ctx.fillText('ScamShield', 40, 60)
    ctx.fillStyle = '#94A3B8'; ctx.font = '18px sans-serif'
    ctx.fillText("Don't Trust. Verify. Stay Protected.", 40, 88)
    // verdict badge
    const colors = { SAFE: '#22C55E', SUSPICIOUS: '#F59E0B', SCAM: '#EF4444' }
    ctx.fillStyle = colors[result.verdict] || '#F59E0B'
    ctx.font = 'bold 44px sans-serif'
    ctx.fillText(result.verdict, 40, 170)
    // confidence bar
    ctx.fillStyle = '#16335F'; ctx.fillRect(40, 200, 500, 14)
    ctx.fillStyle = colors[result.verdict] || '#F59E0B'
    ctx.fillRect(40, 200, Math.min(500, (result.confidence || 0) * 5), 14)
    ctx.fillStyle = '#94A3B8'; ctx.font = '16px sans-serif'
    ctx.fillText(`${t.result.confidence}: ${result.confidence}%`, 40, 240)
    // summary (wrapped, truncated)
    ctx.fillStyle = '#E2E8F0'; ctx.font = '20px sans-serif'
    wrapText(ctx, result.summary || '', 40, 290, 820, 30, 4)
    // reasons
    ctx.fillStyle = '#F59E0B'; ctx.font = 'bold 18px sans-serif'
    ctx.fillText(t.result.reasons + ':', 40, 420)
    ctx.fillStyle = '#CBD5E1'; ctx.font = '16px sans-serif'
    wrapText(ctx, (result.reasons || []).slice(0, 2).join(' '), 40, 450, 820, 24, 2)
    // footer
    ctx.fillStyle = '#64748B'; ctx.font = '14px sans-serif'
    ctx.fillText(`${t.result.disclaimer}`, 40, 530)
    ctx.fillText(new Date().toLocaleString(), 40, 552)

    const a = document.createElement('a')
    a.download = `scamshield-result-${result.verdict.toLowerCase()}.png`
    a.href = c.toDataURL('image/png')
    a.click()
  }

  return (
    <section ref={cardRef} className="card p-6 md:p-8 animate-[fadeIn_.4s_ease]" aria-live="polite">
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="ScamShield" className="w-10 h-10" />
          <div>
            <h3 className="text-lg font-bold text-white">{t.result.title}</h3>
            <span className="text-xs text-slate-400">{new Date(result.generated_at || Date.now()).toLocaleString()}</span>
          </div>
        </div>
        <span className={`badge ${v.cls}`}>
          <Icon size={14} aria-hidden /> {t.result[v.label]}
        </span>
      </div>

      {result.demo_mode && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
          <AlertTriangle size={16} aria-hidden /> {t.result.demoBadge}
        </div>
      )}

      {/* Confidence */}
      <div className="mb-5">
        <div className="flex justify-between text-sm mb-1.5">
          <span className="text-slate-400">{t.result.confidence}</span>
          <span className="font-semibold text-white">{result.confidence}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-navy-700 overflow-hidden" role="progressbar" aria-valuenow={result.confidence} aria-valuemin={0} aria-valuemax={100}>
          <div
            className={`h-full rounded-full transition-all duration-700 ${result.verdict === 'SAFE' ? 'bg-green-500' : result.verdict === 'SCAM' ? 'bg-red-500' : 'bg-amber-500'}`}
            style={{ width: `${result.confidence}%` }}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">{t.result.category}</p>
          <p className="text-electric-light font-semibold">{t.result.categories[catKey]}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">{t.result.method}</p>
          <p className="text-slate-200 text-sm">{result.analysis_method}{result.demo_mode ? ' · demo' : ''}</p>
        </div>
      </div>

      <div className="mb-5">
        <h4 className="font-semibold text-white mb-2">{t.result.summary}</h4>
        <p className="text-slate-300 leading-relaxed">{result.summary}</p>
      </div>

      {result.reasons?.length > 0 && (
        <div className="mb-5">
          <h4 className="font-semibold text-white mb-2">{t.result.reasons}</h4>
          <ul className="list-disc list-inside space-y-1 text-slate-300 text-sm">
            {result.reasons.slice(0, 5).map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}

      {result.risk_indicators?.length > 0 && (
        <div className="mb-5">
          <h4 className="font-semibold text-white mb-2">{t.result.indicators}</h4>
          <div className="flex flex-wrap gap-2">
            {result.risk_indicators.slice(0, 10).map((ind, i) => (
              <span key={i} className="badge bg-navy-700 text-slate-300 border border-navy-600 normal-case">{ind}</span>
            ))}
          </div>
        </div>
      )}

      {result.recommended_actions?.length > 0 && (
        <div className="mb-6 rounded-xl border border-electric/30 bg-electric/5 p-4">
          <h4 className="font-semibold text-electric-light mb-2">{t.result.actions}</h4>
          <ul className="space-y-1.5 text-slate-200 text-sm">
            {result.recommended_actions.map((a, i) => <li key={i} className="flex gap-2"><span className="text-electric-cyan">→</span>{a}</li>)}
          </ul>
        </div>
      )}

      {result.url_analysis && (
        <p className="text-xs text-slate-400 mb-4">{result.url_analysis.domain_age_note}</p>
      )}

      <div className="flex flex-wrap gap-3 pt-4 border-t border-navy-600/50">
        <button onClick={downloadPng} className="btn-ghost text-sm"><Download size={16} /> {t.result.download}</button>
        <button onClick={shareResult} className="btn-ghost text-sm"><Share2 size={16} /> {t.result.share}</button>
        <button onClick={copySummary} className="btn-ghost text-sm">
          {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />} {copied ? t.result.copied : t.result.copy}
        </button>
      </div>

      <p className="mt-4 text-xs text-slate-500 italic">{t.result.disclaimer}</p>
    </section>
  )
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = String(text).split(' ')
  let line = '', lines = 0
  for (const word of words) {
    const test = line ? line + ' ' + word : word
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y)
      line = word; y += lineHeight; lines++
      if (lines >= maxLines) { ctx.fillText('…', x, y); return }
    } else line = test
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y)
}
