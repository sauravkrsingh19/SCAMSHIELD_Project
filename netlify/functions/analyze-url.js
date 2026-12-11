// POST /.netlify/functions/analyze-url
// Body: { "url": "https://...", "language": "en|hi|or" }
// SSRF-safe: we never fetch the user URL — only parse it and query reputation APIs.
import { jsonResponse, badRequest, rateLimit, clientIp, parseJsonBody, cleanText, isValidUrl, logAnalysis } from './_lib/helpers.js'
import { analyzeUrlSyntax, scoreUrlFindings, rdapLookup, safeBrowsingCheck } from './_lib/url-analysis.js'
import { callGemini, isGeminiConfigured } from '../../ai/gemini.js'
import { buildUrlPrompt } from '../../ai/prompts.js'

export default async (req) => {
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' })
  const ip = clientIp(req)
  if (!rateLimit(`url:${ip}`, 15, 60_000)) {
    return jsonResponse(429, { error: 'Rate limit exceeded. Please wait a minute.' })
  }

  const body = await parseJsonBody(req)
  const rawUrl = cleanText(body?.url, 2000)
  if (!rawUrl || !isValidUrl(rawUrl)) return badRequest('Please provide a valid http(s) URL.')

  const language = ['en', 'hi', 'or'].includes(body?.language) ? body.language : 'en'

  const syntax = analyzeUrlSyntax(rawUrl)
  if (!syntax.valid) {
    return jsonResponse(200, {
      verdict: 'SCAM', confidence: 95, category: 'PHISHING',
      summary: 'The provided text is not a valid URL.',
      reasons: syntax.findings.map((f) => f.detail),
      risk_indicators: ['invalid_url'], recommended_actions: ['Check the link carefully and type the address manually.'],
      detected_language: language, analysis_method: 'rule-based', demo_mode: true,
      generated_at: new Date().toISOString(),
    })
  }

  const domain = syntax.parsed.domain
  const [rdap, safeBrowsing] = await Promise.all([
    rdapLookup(domain),
    safeBrowsingCheck(rawUrl, process.env.GOOGLE_SAFE_BROWSING_API_KEY),
  ])

  const scored = scoreUrlFindings(syntax.findings, { safeBrowsing, rdap })

  let aiResult = null
  if (isGeminiConfigured()) {
    const urlInfo = {
      url: rawUrl.slice(0, 500),
      domain,
      protocol: syntax.parsed.protocol,
      syntax_findings: scored.details,
      safe_browsing: safeBrowsing.status,
      domain_registered: rdap?.registered || null,
    }
    aiResult = await callGemini(buildUrlPrompt(urlInfo, language))
  }

  const verdicts = { SAFE: 1, SUSPICIOUS: 2, SCAM: 3 }
  const ruleVerdict = scored.verdict
  let verdict = ruleVerdict
  let confidence = scored.raw_score
  let summary = scored.details.join(' ')
  let reasons = scored.details
  let actions = [
    'Do not enter passwords, OTPs, or card details on this site.',
    'Verify the destination by typing the official address manually.',
  ]
  if (aiResult) {
    verdict = verdicts[aiResult.verdict] > verdicts[ruleVerdict] ? aiResult.verdict : ruleVerdict
    confidence = Math.max(confidence, Number(aiResult.confidence) || 0)
    summary = aiResult.summary || summary
    reasons = [...new Set([...(aiResult.reasons || []), ...reasons])].slice(0, 8)
    actions = [...new Set([...(aiResult.recommended_actions || []), ...actions])].slice(0, 6)
  }

  const result = {
    verdict,
    confidence: Math.round(Math.min(confidence, 100)),
    category: aiResult?.category || 'PHISHING',
    summary,
    reasons,
    risk_indicators: [...new Set(scored.risk_indicators)],
    recommended_actions: actions,
    detected_language: language,
    analysis_method: aiResult ? 'ai + rule-based' : 'rule-based (AI unavailable — demo mode)',
    demo_mode: !aiResult,
    url_analysis: scored.reputation,
    generated_at: new Date().toISOString(),
  }

  await logAnalysis(req, { type: 'url', verdict, category: result.category, language, method: result.analysis_method })
  return jsonResponse(200, result)
}
