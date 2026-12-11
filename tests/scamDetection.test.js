import { describe, it, expect } from 'vitest'
import { analyzeTextRules, mergeResults, detectLanguage } from '../ai/detection-rules.js'

describe('analyzeTextRules', () => {
  it('flags OTP request as SCAM', () => {
    const r = analyzeTextRules('Please share your OTP to verify your account immediately')
    expect(r.verdict).toBe('SCAM')
    expect(r.risk_indicators).toContain('otp_request')
  })

  it('flags UPI PIN request', () => {
    const r = analyzeTextRules('Enter your UPI PIN to receive the refund of Rs 5000')
    expect(r.verdict).toBe('SCAM')
  })

  it('flags lottery scam', () => {
    const r = analyzeTextRules('Congratulations! You have won Rs 50 lakh in lottery. Pay processing fee now.')
    expect(['SCAM', 'SUSPICIOUS']).toContain(r.verdict)
    expect(r.risk_indicators.length).toBeGreaterThan(0)
  })

  it('returns SAFE for benign text', () => {
    const r = analyzeTextRules('Your package will be delivered tomorrow between 10 AM and 6 PM. Thank you for shopping with us.')
    expect(r.verdict).toBe('SAFE')
  })

  it('never stores raw content — only indicators', () => {
    const r = analyzeTextRules('share otp now')
    expect(JSON.stringify(r)).not.toContain('share otp now')
  })
})

describe('mergeResults', () => {
  it('rule SCAM cannot be overridden by AI SAFE', () => {
    const rule = analyzeTextRules('share your OTP immediately')
    const merged = mergeResults(rule, { verdict: 'SAFE', confidence: 5, summary: 'looks fine' })
    expect(merged.verdict).toBe('SCAM')
  })

  it('uses AI result when rules are weak', () => {
    const rule = analyzeTextRules('hello there friend')
    const merged = mergeResults(rule, { verdict: 'SUSPICIOUS', confidence: 60, category: 'OTHER', summary: 'odd', reasons: ['r'], recommended_actions: ['a'] })
    expect(merged.verdict).toBe('SUSPICIOUS')
    expect(merged.analysis_method).toBe('ai + rule-based')
  })

  it('falls back to rule result when AI is null', () => {
    const rule = analyzeTextRules('verify your account now')
    const merged = mergeResults(rule, null)
    expect(merged.analysis_method).toContain('rule-based')
  })
})

describe('detectLanguage', () => {
  it('detects Devanagari as hi', () => {
    expect(detectLanguage('आपका KYC अपडेट करें')).toBe('hi')
  })
  it('detects Odia script as or', () => {
    expect(detectLanguage('ଆପଣଙ୍କ ଖାତା ବନ୍ଦ')).toBe('or')
  })
  it('defaults to en', () => {
    expect(detectLanguage('hello world')).toBe('en')
  })
})
