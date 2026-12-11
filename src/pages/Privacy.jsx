import { useLanguage } from '../context/LanguageContext.jsx'

export default function Privacy() {
  const { t } = useLanguage()
  const sections = [t.privacy.p1, t.privacy.p2, t.privacy.p3, t.privacy.p4]
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-white mb-2">{t.pages.privacyTitle}</h1>
      <p className="text-sm text-slate-500 mb-8">{t.pages.lastUpdated}</p>
      <div className="card p-6 md:p-8 space-y-5 text-slate-300 leading-relaxed">
        {sections.map((p, i) => <p key={i}>{p}</p>)}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <strong>Important:</strong> Never submit OTPs, UPI PINs, passwords, card numbers or other secrets for analysis.
          ScamShield does not need them to detect fraud — and they should never be shared with anyone.
        </div>
      </div>
    </div>
  )
}
