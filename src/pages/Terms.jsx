import { useLanguage } from '../context/LanguageContext.jsx'

export default function Terms() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-white mb-2">{t.pages.termsTitle}</h1>
      <p className="text-sm text-slate-500 mb-8">{t.pages.lastUpdated}</p>
      <div className="card p-6 md:p-8 space-y-5 text-slate-300 leading-relaxed">
        <h2 className="text-lg font-semibold text-white">1. What ScamShield is</h2>
        <p>ScamShield is an assistive tool that estimates whether a message, URL or screenshot may be fraudulent. It is provided for informational purposes only.</p>
        <h2 className="text-lg font-semibold text-white">2. No guarantee</h2>
        <p>Verdicts (SAFE / SUSPICIOUS / SCAM) and confidence scores are estimates, not guarantees. A "SAFE" result does not prove content is legitimate. Always verify through official channels.</p>
        <h2 className="text-lg font-semibold text-white">3. Acceptable use</h2>
        <p>You agree not to use ScamShield to harass, defraud or harm others, to probe the service for vulnerabilities, or to submit content you are not authorized to analyze.</p>
        <h2 className="text-lg font-semibold text-white">4. Availability</h2>
        <p>The service is provided "as is" on free infrastructure tiers and may be unavailable, rate-limited or change without notice.</p>
        <h2 className="text-lg font-semibold text-white">5. Liability</h2>
        <p>To the maximum extent permitted by law, ScamShield and its operators are not liable for losses arising from reliance on analysis results.</p>
      </div>
    </div>
  )
}
