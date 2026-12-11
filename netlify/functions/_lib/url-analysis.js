// URL analysis engine — deterministic checks + optional reputation lookups.
// IMPORTANT: We NEVER fetch the user-supplied URL from the server (SSRF protection).
// We only parse it and query reputation APIs about the domain.

const SHORTENERS = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'tiny.cc', 'rb.gy', 'is.gd', 'buff.ly', 'ow.ly', 'rebrand.ly', 'cutt.ly']
const BANK_DOMAINS = ['sbi', 'hdfcbank', 'icicibank', 'axisbank', 'kotak', 'paytm', 'phonepe', 'google', 'amazon', 'facebook', 'instagram', 'whatsapp', 'netflix', 'linkedin', 'microsoft', 'apple']
const SUSPICIOUS_TLDS = ['.xyz', '.top', '.buzz', '.click', '.link', '.live', '.loan', '.win', '.bid', '.stream', '.download', '.cam', '.rest']
const LOOKALIKE_CHARS = /[0oO1lI]/g

export function analyzeUrlSyntax(rawUrl) {
  const findings = []
  let parsed = null
  try {
    parsed = new URL(rawUrl.trim())
  } catch {
    return { valid: false, findings: [{ id: 'invalid_url', weight: 100, detail: 'URL could not be parsed.' }] }
  }

  const host = parsed.hostname.toLowerCase()
  const domain = host.replace(/^www\./, '')
  const labels = domain.split('.')

  if (parsed.protocol !== 'https:') {
    findings.push({ id: 'no_https', weight: 35, detail: 'Site does not use HTTPS.' })
  }
  if (labels.length > 2 && !BANK_DOMAINS.some((b) => domain.includes(b))) {
    findings.push({ id: 'deep_subdomain', weight: 30, detail: `Unusually deep subdomain "${labels.slice(0, -2).join('.')}".` })
  }
  if (SHORTENERS.some((s) => domain === s || domain.endsWith('.' + s))) {
    findings.push({ id: 'shortened_url', weight: 45, detail: 'URL shortener hides the real destination.' })
  }
  if (SUSPICIOUS_TLDS.some((t) => domain.endsWith(t))) {
    findings.push({ id: 'suspicious_tld', weight: 40, detail: 'High-abuse top-level domain.' })
  }
  if (/@/.test(rawUrl)) {
    findings.push({ id: 'userinfo_in_url', weight: 50, detail: 'URL contains userinfo (@) — common phishing trick.' })
  }
  if (/%[0-9a-f]{2}/i.test(parsed.pathname + parsed.search)) {
    findings.push({ id: 'encoded_chars', weight: 25, detail: 'URL contains encoded characters that may hide its purpose.' })
  }
  if (/(login|verify|secure|update|confirm|account|kyc|otp)/i.test(domain)) {
    findings.push({ id: 'keyword_domain', weight: 25, detail: 'Domain contains urgency/verification keywords.' })
  }
  // Typosquat heuristic: brand name + wrong-ish chars
  for (const brand of BANK_DOMAINS) {
    const squashed = domain.replace(LOOKALIKE_CHARS, (c) => (c === '0' || c === 'O' ? 'o' : c === '1' || c === 'l' || c === 'I' ? 'i' : c))
    if (squashed.includes(brand) && !domain.includes(brand)) {
      findings.push({ id: 'lookalike_domain', weight: 60, detail: `Domain may imitate "${brand}".` })
    }
    if (squashed.includes(brand) && domain !== brand && !domain.endsWith('.' + brand + '.com') && !domain.endsWith('.' + brand + '.co.in') && !domain.endsWith('.' + brand + '.in') && !domain.includes(brand + '.')) {
      // e.g. sbibank-secure.com style concatenations
    }
  }
  // brand keyword glued to other words
  for (const brand of ['sbi', 'hdfc', 'icici', 'axis', 'paytm', 'phonepe']) {
    const re = new RegExp(`${brand}[^.]*\\.(com|net|org|in|co)`, 'i')
    if (re.test(domain) && !BANK_DOMAINS.some((b) => domain === b + '.com' || domain.endsWith('.' + b + '.com'))) {
      findings.push({ id: 'brand_glued_domain', weight: 50, detail: `Domain appears to impersonate "${brand}".` })
      break
    }
  }

  return {
    valid: true,
    parsed: {
      protocol: parsed.protocol,
      hostname: host,
      domain,
      path: parsed.pathname,
      hasPort: Boolean(parsed.port),
    },
    findings,
  }
}

/** RDAP domain registration lookup (free, no key needed). Returns null on failure. */
export async function rdapLookup(domain) {
  try {
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: 'application/rdap+json, application/json' },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const data = await res.json()
    const events = data.events || []
    const reg = events.find((e) => /registration/i.test(e.eventAction || ''))
    const registrar = (data.entities || [])
      .flatMap((e) => e.vcardArray?.[1] || [])
      .find((v) => v[0] === 'fn')?.[3]
    return {
      registered: reg?.eventDate || null,
      registrar: registrar || null,
      status: (data.status || []).join(', ') || null,
    }
  } catch {
    return null
  }
}

/** Google Safe Browsing Lookup API (optional, requires API key). */
export async function safeBrowsingCheck(url, apiKey) {
  if (!apiKey) return { status: 'unconfigured' }
  try {
    const res = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client: { clientId: 'scamshield', clientVersion: '1.0' },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url }],
        },
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return { status: 'unavailable' }
    const data = await res.json()
    const matches = data.matches || []
    return { status: matches.length ? 'threats_found' : 'clean', threats: matches.length }
  } catch {
    return { status: 'unavailable' }
  }
}

const W = { invalid: 100, lookalike: 60, userinfo: 50, brand_glued: 50, shortened: 45, tld: 40, no_https: 35, subdomain: 30, encoded: 25, keyword: 25 }

/** Combine syntax findings + reputation into a verdict input for rules/AI. */
export function scoreUrlFindings(findings, { safeBrowsing, rdap } = {}) {
  let score = findings.reduce((s, f) => s + (W[f.id] ?? 25), 0)
  const indicators = [...findings.map((f) => f.id)]
  const details = findings.map((f) => f.detail)

  if (safeBrowsing?.status === 'threats_found') {
    score += 70
    indicators.push('safe_browsing_threat')
    details.push('Google Safe Browsing flagged this URL as a threat.')
  } else if (safeBrowsing?.status === 'clean') {
    score = Math.max(0, score - 10)
    details.push('Google Safe Browsing reported no known threats.')
  } else if (safeBrowsing?.status === 'unconfigured' || safeBrowsing?.status === 'unavailable') {
    details.push('Reputation check: unable to verify (service unavailable or not configured).')
  }

  let verdict = 'SAFE'
  if (score >= 70) verdict = 'SCAM'
  else if (score >= 35 || findings.length >= 2) verdict = 'SUSPICIOUS'

  return {
    verdict,
    raw_score: Math.min(score, 100),
    findings,
    risk_indicators: indicators,
    details,
    reputation: {
      safe_browsing: safeBrowsing?.status || 'not_checked',
      rdap_registered: rdap?.registered || null,
      rdap_registrar: rdap?.registrar || null,
      domain_age_note: rdap?.registered
        ? `Domain registration date: ${rdap.registered.slice(0, 10)}.`
        : 'Domain age could not be verified.',
    },
  }
}
