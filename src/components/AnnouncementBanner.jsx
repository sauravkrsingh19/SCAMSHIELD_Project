import { useEffect, useState } from 'react'
import { Megaphone, X } from 'lucide-react'

export default function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState('')
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    fetch('/.netlify/functions/site-config')
      .then((r) => r.json())
      .then((d) => { if (d?.announcement) setAnnouncement(d.announcement) })
      .catch(() => {})
  }, [])

  if (!announcement || dismissed) return null

  return (
    <div className="bg-gradient-to-r from-electric/25 to-electric-cyan/20 border-b border-electric/30">
      <div className="mx-auto max-w-7xl px-4 py-2.5 flex items-center justify-center gap-3 text-sm">
        <Megaphone size={16} className="text-electric-cyan shrink-0" aria-hidden />
        <p className="text-electric-light font-medium text-center">{announcement}</p>
        <button
          onClick={() => setDismissed(true)}
          className="text-slate-400 hover:text-white transition-colors shrink-0"
          aria-label="Dismiss announcement"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
