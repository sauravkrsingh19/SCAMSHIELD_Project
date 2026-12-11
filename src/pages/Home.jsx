import { useState } from 'react'
import { ShieldCheck, ScanSearch, Link2, ImageIcon, MessageSquare, Zap, Globe, Eye, Share2, Lock } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'
import MessageChecker from '../components/MessageChecker.jsx'
import URLChecker from '../components/URLChecker.jsx'
import ScreenshotChecker from '../components/ScreenshotChecker.jsx'
import DemoSamples from '../components/DemoSamples.jsx'

const TABS = [
  { id: 'message', icon: MessageSquare, Comp: MessageChecker },
  { id: 'url', icon: Link2, Comp: URLChecker },
  { id: 'screenshot', icon: ImageIcon, Comp: ScreenshotChecker },
]

const FEATURES = [
  { icon: ScanSearch, key: 'f1t', dkey: 'f1d' },
  { icon: Link2, key: 'f2t', dkey: 'f2d' },
  { icon: ImageIcon, key: 'f3t', dkey: 'f3d' },
  { icon: Globe, key: 'f4t', dkey: 'f4d' },
  { icon: Eye, key: 'f5t', dkey: 'f5d' },
  { icon: Share2, key: 'f6t', dkey: 'f6d' },
]

export default function Home() {
  const { t } = useLanguage()
  const [tab, setTab] = useState('message')
  const [sample, setSample] = useState(null)

  function handleSample(s) {
    if (s.type === 'message') {
      setTab('message')
      // pass text via key remount trick
      setSample({ ...s, nonce: Date.now() })
    }
  }

  const ActiveComp = TABS.find((x) => x.id === tab).Comp

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-grid overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-electric/10 via-transparent to-navy-950 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-10 text-center">
          <div className="inline-flex items-center gap-2 badge verdict-safe mb-6 pulse-safe">
            <ShieldCheck size={14} /> {t.hero.trusted}
          </div>
          <h1 className="hero-title text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-5">
            {t.hero.title.split(" ").slice(0, -3).join(" ")}{' '}
            <span className="glow-text bg-gradient-to-r from-electric-light to-electric-cyan bg-clip-text text-transparent">
              {t.hero.title.split(" ").slice(-3).join(" ")}
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-400 mb-8">{t.hero.subtitle}</p>
          <a href="#checker" className="btn-primary text-lg !px-8 !py-4">
            <Zap size={20} /> {t.hero.cta}
          </a>
        </div>
      </section>

      {/* Checker */}
      <section id="checker" className="mx-auto max-w-4xl px-4 -mt-2 scroll-mt-24">
        <div className="card p-5 md:p-8 shadow-glow">
          <div className="flex gap-2 mb-6 border-b border-navy-600/50 pb-4 overflow-x-auto" role="tablist">
            {TABS.map(({ id, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all ${
                  tab === id ? 'tab-active border' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={16} /> {t.tabs[id]}
              </button>
            ))}
          </div>

          {tab === 'message' && <MessageChecker key={sample?.nonce} initialText={sample?.content || ''} />}
          {tab === 'url' && <URLChecker />}
          {tab === 'screenshot' && <ScreenshotChecker />}

          <DemoSamples onSelect={handleSample} />
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 mt-20">
        <h2 className="text-3xl font-bold text-white text-center mb-10">{t.howItWorks.title}</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: '1', t: t.howItWorks.step1t, d: t.howItWorks.step1d },
            { n: '2', t: t.howItWorks.step2t, d: t.howItWorks.step2d },
            { n: '3', t: t.howItWorks.step3t, d: t.howItWorks.step3d },
          ].map((s) => (
            <div key={s.n} className="card card-hover p-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric to-electric-cyan flex items-center justify-center font-bold text-white mb-4">{s.n}</div>
              <h3 className="font-semibold text-white mb-2">{s.t}</h3>
              <p className="text-sm text-slate-400">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 mt-20 scroll-mt-24">
        <h2 className="text-3xl font-bold text-white text-center mb-10">{t.features.title}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, key, dkey }) => (
            <div key={key} className="card card-hover p-6 flex gap-4">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-electric/15 border border-electric/30 flex items-center justify-center">
                <Icon size={20} className="text-electric-light" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">{t.features[key]}</h3>
                <p className="text-sm text-slate-400">{t.features[dkey]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy strip */}
      <section className="mx-auto max-w-4xl px-4 mt-20">
        <div className="card p-6 flex gap-4 items-start border-electric/30">
          <Lock size={24} className="text-electric-cyan shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-white mb-1">{t.privacy.title}</h3>
            <p className="text-sm text-slate-400">{t.privacy.p1}</p>
            <p className="text-sm text-slate-400 mt-2">{t.privacy.p2}</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 mt-20 mb-8">
        <h2 className="text-3xl font-bold text-white text-center mb-8">{t.faq.title}</h2>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <details key={i} className="card p-4 group">
              <summary className="cursor-pointer font-medium text-slate-200 list-none flex justify-between items-center">
                {t.faq[`q${i}`]}
                <span className="text-electric-cyan group-open:rotate-45 transition-transform text-xl leading-none">+</span>
              </summary>
              <p className="mt-3 text-sm text-slate-400">{t.faq[`a${i}`]}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
