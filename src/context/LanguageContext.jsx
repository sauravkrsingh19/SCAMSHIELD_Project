import { createContext, useContext, useState, useCallback } from 'react'
import en from '../languages/en.js'
import hi from '../languages/hi.js'
import or from '../languages/or.js'

const dictionaries = { en, hi, or }
const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'or', label: 'ଓଡ଼ିଆ' },
]

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('scamshield_lang')
      return dictionaries[saved] ? saved : 'en'
    } catch {
      return 'en'
    }
  })

  const setLang = useCallback((code) => {
    if (!dictionaries[code]) return
    setLangState(code)
    try { localStorage.setItem('scamshield_lang', code) } catch { /* private mode */ }
    document.documentElement.lang = code === 'or' ? 'or' : code
  }, [])

  const t = dictionaries[lang]
  return (
    <LanguageContext.Provider value={{ lang, setLang, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
