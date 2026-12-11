import { useLanguage } from '../context/LanguageContext.jsx'
import { ClipboardPaste, Brain, ShieldCheck } from 'lucide-react'

export default function HowItWorks() {
  const { t } = useLanguage()
  const steps = [
    { icon: ClipboardPaste, title: t.howItWorks.step1t, desc: t.howItWorks.step1d },
    { icon: Brain, title: t.howItWorks.step2t, desc: t.howItWorks.step2d },
    { icon: ShieldCheck, title: t.howItWorks.step3t, desc: t.howItWorks.step3d },
  ]
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold text-white mb-10 text-center">{t.pages.howTitle}</h1>
      <div className="space-y-6">
        {steps.map(({ icon: Icon, title, desc }, i) => (
          <div key={i} className="card card-hover p-6 flex gap-5">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-electric to-electric-cyan flex items-center justify-center">
              <Icon size={22} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-2">{i + 1}. {title}</h2>
              <p className="text-slate-400">{desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 card p-6">
        <h2 className="font-semibold text-white mb-3">Under the hood</h2>
        <ul className="list-disc list-inside space-y-2 text-sm text-slate-400">
          <li>Messages are scanned by ~15 deterministic scam rules covering KYC, UPI, phishing, job and lottery fraud.</li>
          <li>When configured, text is sent to Google Gemini for contextual analysis — the API key stays server-side.</li>
          <li>URLs are checked for HTTPS, lookalike domains, typosquatting, URL shorteners and abuse-prone TLDs, plus optional Safe Browsing and RDAP registration data.</li>
          <li>Screenshots are processed with Tesseract OCR in your browser; only extracted text is analyzed.</li>
          <li>A strong rule-based finding can never be overridden by an AI "safe" verdict.</li>
        </ul>
      </div>
    </div>
  )
}
