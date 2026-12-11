import { useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'
import { DEMO_SAMPLES } from '../services/scamDetection.js'

export default function DemoSamples({ onSelect }) {
  const { t } = useLanguage()
  const [active, setActive] = useState(null)

  function pick(sample) {
    setActive(sample.id)
    onSelect(sample)
  }

  return (
    <section className="mt-10">
      <div className="flex items-center gap-2 mb-3">
        <FlaskConical size={18} className="text-electric-cyan" aria-hidden />
        <h3 className="font-semibold text-white">{t.samples.title}</h3>
      </div>
      <p className="text-xs text-slate-500 mb-4">{t.samples.subtitle}</p>
      <div className="flex flex-wrap gap-2">
        {DEMO_SAMPLES.map((s) => (
          <button
            key={s.id}
            onClick={() => pick(s)}
            className={`badge cursor-pointer transition-all border ${active === s.id ? 'bg-electric/20 text-electric-light border-electric/60' : 'bg-navy-800 text-slate-300 border-navy-600 hover:border-electric/40'}`}
            aria-pressed={active === s.id}
          >
            {t.samples[s.labelKey]}
          </button>
        ))}
      </div>
    </section>
  )
}
