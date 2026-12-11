// ScamShield deterministic scam-detection rules.
// These rules run WITHOUT any AI and form the baseline verdict.
// A strong rule hit can never be overridden by an AI "SAFE" verdict.

export const RULES = [
  {
    id: 'otp_request',
    weight: 95,
    category: 'UPI',
    indicators: ['otp', 'one time password', 'ओटीपी', 'one-time password'],
    reason: 'The message asks for an OTP. Banks and genuine services never ask for OTPs over messages/calls.',
    action: 'Never share OTPs. Delete the message and report it.',
  },
  {
    id: 'upi_pin',
    weight: 95,
    category: 'UPI',
    indicators: ['upi pin', 'upi पिन', 'pin number'],
    reason: 'Requests for a UPI PIN are always fraudulent. No bank ever asks for your UPI PIN.',
    action: 'Never share your UPI PIN. Contact your bank through the official app.',
  },
  {
    id: 'kyc_update',
    weight: 80,
    category: 'KYC',
    indicators: ['kyc', 'केवाईसी', 'know your customer', 'update kyc', 'kyc expired', 'kyc suspend'],
    reason: 'Fake KYC update/suspension messages are one of the most common scam patterns.',
    action: 'Verify KYC status only inside your official bank app or branch.',
  },
  {
    id: 'account_block',
    weight: 85,
    category: 'BANKING',
    indicators: ['account block', 'account suspend', 'account has been blocked', 'खाता बंद', 'खाता ब्लॉक'],
    reason: 'Urgent account-blocking threats are a classic pressure tactic used by scammers.',
    action: 'Call your bank using the number on your card, never the one in the message.',
  },
  {
    id: 'refund_scam',
    weight: 75,
    category: 'UPI',
    indicators: ['refund', 'रिफंड', 'amount will be credited', 'amount has been credited', 'claim your refund'],
    reason: 'Fake refund/payment-credit messages often ask victims to pay a "fee" or share details to receive money.',
    action: 'You never have to pay to receive a refund. Verify independently.',
  },
  {
    id: 'lottery_prize',
    weight: 90,
    category: 'LOTTERY',
    indicators: ['lottery', 'lucky draw', 'congratulations you have won', 'you have won', 'prize money', 'लॉटरी'],
    reason: 'Lottery/prize-winning messages are almost always scams — real lotteries do not contact strangers.',
    action: 'Do not respond or pay any "processing fee". Report and delete.',
  },
  {
    id: 'job_offer',
    weight: 65,
    category: 'JOB',
    indicators: ['job offer', 'work from home', 'wfh', 'part time job', 'high paying job', 'remote job offer', 'नौकरी'],
    reason: 'Fake job offers often require registration fees or sensitive personal data.',
    action: 'Never pay for a job. Research the company on official channels.',
  },
  {
    id: 'registration_fee',
    weight: 85,
    category: 'JOB',
    indicators: ['registration fee', 'processing fee', 'security deposit', 'advance payment', 'pay a small fee'],
    reason: 'Requests to pay fees to unlock money, jobs, or prizes are a hallmark of fraud.',
    action: 'Never pay upfront fees for promised returns.',
  },
  {
    id: 'bank_impersonation',
    weight: 80,
    category: 'BANKING',
    indicators: ['sbi bank', 'state bank', 'hdfc bank', 'icici bank', 'axis bank', 'customer care', 'toll free'],
    reason: 'Messages impersonating major banks to request verification or payments are common scams.',
    action: 'Banks do not initiate KYC/payment requests by SMS. Verify via official app.',
  },
  {
    id: 'screen_share',
    weight: 90,
    category: 'OTHER',
    indicators: ['anydesk', 'teamviewer', 'screen share', 'remote access', 'share your screen'],
    reason: 'Requests for remote screen access are used to steal banking credentials and OTPs.',
    action: 'Never grant remote access or install remote-access apps for "support".',
  },
  {
    id: 'apk_install',
    weight: 85,
    category: 'OTHER',
    indicators: ['download apk', '.apk', 'install the app', 'click the link to install'],
    reason: 'Malicious APK links spread banking trojans and steal credentials.',
    action: 'Only install apps from Google Play / official App Store.',
  },
  {
    id: 'urgent_pressure',
    weight: 60,
    category: 'OTHER',
    indicators: ['immediately', 'urgent', 'within 24 hours', 'last warning', 'act now', 'जल्द'],
    reason: 'Artificial urgency is used to stop victims from thinking clearly.',
    action: 'Slow down. Real institutions give you time to verify.',
  },
  {
    id: 'verify_account',
    weight: 70,
    category: 'PHISHING',
    indicators: ['verify your account', 'confirm your account', 'validate your account', 'update your details'],
    reason: 'Account-verification links are a standard phishing technique.',
    action: 'Navigate to the official website yourself instead of clicking links.',
  },
  {
    id: 'suspicious_link',
    weight: 45,
    category: 'PHISHING',
    indicators: ['bit.ly', 'tinyurl', 'goo.gl', 't.co/', 'tiny.cc', 'rb.gy'],
    reason: 'Shortened links hide the real destination and are heavily abused by scammers.',
    action: 'Expand the link or type the official address manually.',
  },
]

const STRONG_THRESHOLD = 70   // weight >= this => SCAM
const MODERATE_THRESHOLD = 40 // weight >= this => SUSPICIOUS

/**
 * Run deterministic rules over text. Returns an analysis object.
 * @param {string} text
 * @param {string} languageHint
 */
export function analyzeTextRules(text, languageHint = '') {
  const lower = (text || '').toLowerCase()
  const hits = []

  for (const rule of RULES) {
    const matched = rule.indicators.some((ind) => lower.includes(ind.toLowerCase()))
    if (matched) hits.push({ ...rule, matched: true })
  }

  // Score: strongest single rule dominates, plus small bonus for multiple hits
  const maxWeight = hits.reduce((m, h) => Math.max(m, h.weight), 0)
  const hitBonus = Math.min(hits.length - 1, 3) * 5
  let score = hits.length ? Math.min(maxWeight + hitBonus, 100) : 0

  // Multiple medium hits with no single strong one still escalate
  if (!hits.length) score = 0
  else if (hits.length >= 3 && maxWeight < MODERATE_THRESHOLD) score = Math.max(score, MODERATE_THRESHOLD + 10)

  let verdict = 'SAFE'
  if (score >= STRONG_THRESHOLD) verdict = 'SCAM'
  else if (score >= MODERATE_THRESHOLD || hits.length >= 2) verdict = 'SUSPICIOUS'

  const topCategory = hits.length
    ? hits.reduce((a, b) => (a.weight >= b.weight ? a : b)).category
    : 'OTHER'

  return {
    verdict,
    confidence: score,
    category: topCategory,
    summary:
      verdict === 'SAFE'
        ? 'No scam indicators were detected by the rule-based engine.'
        : hits.slice(0, 3).map((h) => h.reason).join(' '),
    reasons: hits.slice(0, 6).map((h) => h.reason),
    risk_indicators: hits.map((h) => h.id),
    recommended_actions: [...new Set(hits.map((h) => h.action))].slice(0, 5),
    detected_language: languageHint || detectLanguage(lower),
    analysis_method: 'rule-based',
    rule_hits: hits.length,
    raw_score: score,
  }
}

export function detectLanguage(text) {
  const t = (text || '').toLowerCase()
  if (/[\u0900-\u097F]/.test(t)) return 'hi'
  if (/[\u0B00-\u0B7F]/.test(t)) return 'or'
  return 'en'
}

/** Merge AI result with rule result. Rules always win on conflicts. */
export function mergeResults(ruleResult, aiResult) {
  if (!aiResult) return { ...ruleResult, analysis_method: 'rule-based (AI unavailable — demo mode)' }

  const aiVerdict = ['SAFE', 'SUSPICIOUS', 'SCAM'].includes(aiResult.verdict) ? aiResult.verdict : 'SUSPICIOUS'
  const aiScore = Math.max(0, Math.min(100, Number(aiResult.confidence) || 0))

  // Rule-based SCAM can never be downgraded by AI.
  let verdict = aiVerdict
  let confidence = aiScore
  if (ruleResult.verdict === 'SCAM') {
    verdict = 'SCAM'
    confidence = Math.max(aiScore, ruleResult.raw_score)
  } else if (ruleResult.verdict === 'SUSPICIOUS' && aiVerdict === 'SAFE') {
    verdict = 'SUSPICIOUS'
    confidence = Math.max(aiScore, ruleResult.raw_score)
  }

  return {
    verdict,
    confidence: Math.round(confidence),
    category: aiResult.category || ruleResult.category,
    summary: aiResult.summary || ruleResult.summary,
    reasons: [...new Set([...(aiResult.reasons || []), ...ruleResult.reasons])].slice(0, 8),
    risk_indicators: [...new Set([...(aiResult.risk_indicators || []), ...ruleResult.risk_indicators])],
    recommended_actions: [...new Set([...(aiResult.recommended_actions || []), ...ruleResult.recommended_actions])].slice(0, 6),
    detected_language: aiResult.detected_language || ruleResult.detected_language,
    analysis_method: 'ai + rule-based',
  }
}
