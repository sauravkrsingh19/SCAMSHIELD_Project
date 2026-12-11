import { describe, it, expect } from 'vitest'
import { analyzeUrlSyntax, scoreUrlFindings } from '../netlify/functions/_lib/url-analysis.js'

describe('analyzeUrlSyntax', () => {
  it('rejects invalid URLs', () => {
    expect(analyzeUrlSyntax('not a url').valid).toBe(false)
  })

  it('flags non-HTTPS', () => {
    const r = analyzeUrlSyntax('http://example.com/page')
    expect(r.findings.some((f) => f.id === 'no_https')).toBe(true)
  })

  it('flags URL shorteners', () => {
    const r = analyzeUrlSyntax('https://bit.ly/abc123')
    expect(r.findings.some((f) => f.id === 'shortened_url')).toBe(true)
  })

  it('flags suspicious TLDs', () => {
    const r = analyzeUrlSyntax('https://free-prize.xyz/win')
    expect(r.findings.some((f) => f.id === 'suspicious_tld')).toBe(true)
  })

  it('flags userinfo trick', () => {
    const r = analyzeUrlSyntax('https://sbi.com@evil.example.com/login')
    expect(r.findings.some((f) => f.id === 'userinfo_in_url')).toBe(true)
  })

  it('does not flag clean https URL as invalid', () => {
    const r = analyzeUrlSyntax('https://www.google.com/search?q=test')
    expect(r.valid).toBe(true)
  })
})

describe('scoreUrlFindings', () => {
  it('escalates to SCAM with Safe Browsing threats', () => {
    const syn = analyzeUrlSyntax('https://totally-fine-looking.com')
    const scored = scoreUrlFindings(syn.findings, { safeBrowsing: { status: 'threats_found' } })
    expect(scored.verdict).toBe('SCAM')
  })

  it('reports unable-to-verify when reputation unavailable', () => {
    const syn = analyzeUrlSyntax('https://example.com')
    const scored = scoreUrlFindings(syn.findings, { safeBrowsing: { status: 'unavailable' } })
    expect(scored.details.join(' ')).toContain('unable to verify')
  })
})
