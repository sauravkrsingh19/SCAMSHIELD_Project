import { ShieldCheck } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function LoadingState({ label }) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-10" role="status" aria-live="polite">
      <div className="relative">
        <ShieldCheck size={56} className="text-electric animate-pulse" aria-hidden />
        <span className="absolute inset-0 rounded-full border-2 border-electric/40 animate-ping" aria-hidden />
      </div>
      <p className="text-slate-300 font-medium">{label || t.common.loading}</p>
      <div className="w-56 h-1.5 rounded-full bg-navy-700 overflow-hidden">
        <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-electric to-electric-cyan animate-[slide_1.2s_ease-in-out_infinite]" />
      </div>
      <style>{`@keyframes slide{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  )
}
