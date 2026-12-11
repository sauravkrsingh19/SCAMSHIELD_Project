import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useLanguage } from '../context/LanguageContext.jsx'

const SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || window.location.origin

export default function Footer() {
  const { t } = useLanguage()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-navy-700/60 bg-navy-900/60 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <img src="/logo.svg" alt="" className="w-9 h-9" />
            <span className="text-lg font-bold text-white">{t.brand}<span className="text-electric-cyan">Shield</span></span>
          </div>
          <p className="text-sm text-slate-400 max-w-sm">{t.tagline}</p>
          <p className="text-xs text-slate-500 mt-3">{t.footer.madeWith}</p>
        </div>

        <nav aria-label="Product">
          <h3 className="text-sm font-semibold text-white mb-3">{t.footer.product}</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/" className="hover:text-electric-light transition-colors">{t.nav.home}</Link></li>
            <li><Link to="/how-it-works" className="hover:text-electric-light transition-colors">{t.nav.howItWorks}</Link></li>
            <li><Link to="/about" className="hover:text-electric-light transition-colors">{t.nav.about}</Link></li>
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h3 className="text-sm font-semibold text-white mb-3">{t.footer.legal}</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/privacy" className="hover:text-electric-light transition-colors">{t.footer.privacy}</Link></li>
            <li><Link to="/terms" className="hover:text-electric-light transition-colors">{t.footer.terms}</Link></li>
          </ul>
          <div className="mt-5 flex items-center gap-3">
            <div className="bg-white p-1.5 rounded-lg" title="Scan to open ScamShield">
              <QRCodeSVG value={SITE_URL} size={64} level="M" />
            </div>
            <p className="text-xs text-slate-500 max-w-[140px]">Scan QR to open ScamShield on your phone</p>
          </div>
        </nav>
      </div>
      <div className="border-t border-navy-700/60 py-5 text-center text-xs text-slate-500">
        © {year} {t.brand}. {t.footer.rights}
      </div>
    </footer>
  )
}
