// Gemini prompts. The model must return STRICT JSON only.

export function buildMessagePrompt(text, language) {
  const langName = { en: 'English', hi: 'Hindi', or: 'Odia' }[language] || 'the same language as the message'
  return `You are ScamShield, an expert fraud analyst. Analyze the following suspicious message for scam indicators (fake KYC, UPI fraud, bank impersonation, phishing, job/lottery scams, OTP theft, payment fraud, screen-sharing scams, etc.).

MESSAGE:
"""
${text.slice(0, 4000)}
"""

Rules:
- NEVER claim a message is completely safe. Use SAFE only when genuinely no risk indicators exist.
- Reply in ${langName}.
- Respond with ONLY a JSON object, no markdown, no commentary:
{
  "verdict": "SAFE" | "SUSPICIOUS" | "SCAM",
  "confidence": 0-100,
  "category": "KYC" | "UPI" | "BANKING" | "JOB" | "PHISHING" | "LOTTERY" | "OTHER",
  "summary": "one short sentence explaining the verdict",
  "reasons": ["short reason strings"],
  "risk_indicators": ["short indicator strings"],
  "recommended_actions": ["short actionable advice strings"],
  "detected_language": "en" | "hi" | "or" | "other"
}`
}

export function buildUrlPrompt(urlInfo, language) {
  const langName = { en: 'English', hi: 'Hindi', or: 'Odia' }[language] || 'English'
  return `You are ScamShield, a phishing analyst. Assess this URL's phishing risk.

URL DATA (JSON):
${JSON.stringify(urlInfo, null, 2)}

Rules:
- HTTPS alone does NOT mean safe.
- Reply in ${langName}.
- Respond with ONLY a JSON object:
{
  "verdict": "SAFE" | "SUSPICIOUS" | "SCAM",
  "confidence": 0-100,
  "category": "PHISHING" | "BANKING" | "UPI" | "OTHER",
  "summary": "one short sentence",
  "reasons": ["short reason strings"],
  "risk_indicators": ["short indicator strings"],
  "recommended_actions": ["short actionable advice strings"],
  "detected_language": "en"
}`
}
