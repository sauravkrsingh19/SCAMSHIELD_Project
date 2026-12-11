import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '../netlify/functions/_lib/admin-auth.js'
import { cleanText, isValidUrl, rateLimit } from '../netlify/functions/_lib/helpers.js'

describe('password hashing', () => {
  it('hashes and verifies correctly', () => {
    const h = hashPassword('correct-horse-battery')
    expect(h).not.toContain('correct-horse')
    expect(verifyPassword('correct-horse-battery', h)).toBe(true)
    expect(verifyPassword('wrong-password', h)).toBe(false)
  })

  it('produces different salts', () => {
    expect(hashPassword('same')).not.toBe(hashPassword('same'))
  })
})

describe('input validation', () => {
  it('cleanText strips control characters and caps length', () => {
    const dirty = 'hello\x00\x1Fworld' + 'x'.repeat(10000)
    const out = cleanText(dirty, 100)
    expect(out.length).toBeLessThanOrEqual(100)
    expect(out).not.toContain('\x00')
  })

  it('isValidUrl accepts only http/https', () => {
    expect(isValidUrl('https://a.com')).toBe(true)
    expect(isValidUrl('http://a.com')).toBe(true)
    expect(isValidUrl('javascript:alert(1)')).toBe(false)
    expect(isValidUrl('ftp://a.com')).toBe(false)
    expect(isValidUrl('not a url')).toBe(false)
  })

  it('parseJsonBody rejects malformed JSON', async () => {
    const { parseJsonBody } = await import('../netlify/functions/_lib/helpers.js')
    const mkReq = (body) => new Request('http://x', { method: 'POST', body })
    expect(await parseJsonBody(mkReq('{bad json'))).toBeNull()
    expect(await parseJsonBody(mkReq('{"a":1}'))).toEqual({ a: 1 })
  })
})

describe('rate limiting', () => {
  it('blocks after limit', () => {
    const key = `test:${Date.now()}`
    expect(rateLimit(key, 3, 60_000)).toBe(true)
    expect(rateLimit(key, 3, 60_000)).toBe(true)
    expect(rateLimit(key, 3, 60_000)).toBe(true)
    expect(rateLimit(key, 3, 60_000)).toBe(false)
  })
})
