// Client-side helpers for URL fields (format validation only —
// real analysis happens server-side in analyze-url function).

export function isProbablyUrl(str) {
  try {
    const u = new URL(str.trim())
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function extractDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
