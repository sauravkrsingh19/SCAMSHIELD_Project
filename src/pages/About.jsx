import { ShieldCheck, Brain, Globe, Lock } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function About() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-white mb-6">{t.pages.aboutTitle}</h1>
      <div className="card p-6 md:p-8 space-y-5 text-slate-300 leading-relaxed">
        <p>
          <strong className="text-white">ScamShield</strong> is an AI-powered scam detection platform built to help everyday people
          recognize fraud before it costs them money. India's UPI revolution has also created new scam vectors — fake KYC alerts,
          refund fraud, job scams and phishing links target millions every day.
        </p>
        <p>
          Our engine combines <strong className="text-white">deterministic scam rules</strong> (which never miss known patterns)
          with <strong className="text-white">Google Gemini AI</strong> (which understands context and new scam variants).
          When AI is unavailable, the rule engine still protects you — results are clearly labeled as demo mode.
        </p>
        <div className="grid sm:grid-cols-2 gap-4 pt-4">
          {[
            { icon: Brain, title: 'AI + Rules', desc: 'Hybrid detection: deterministic rules backed by LLM analysis.' },
            { icon: Globe, title: 'Multilingual', desc: 'Interface in English, Hindi and Odia; analyzes mixed text.' },
            { icon: Lock, title: 'Privacy First', desc: 'No sign-up. Submitted content is not stored by default.' },
            { icon: ShieldCheck, title: 'Free Forever', desc: 'Public checker uses free tiers — no paid subscription needed.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-navy-600 bg-navy-900/60 p-4">
              <Icon size={20} className="text-electric-cyan mb-2" />
              <h3 className="font-semibold text-white text-sm mb-1">{title}</h3>
              <p className="text-xs text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-slate-500 pt-4 border-t border-navy-700">
          ScamShield provides risk estimates, not guarantees. Always verify suspicious communications through official channels.
        </p>
      </div>
    </div>
  )
}
