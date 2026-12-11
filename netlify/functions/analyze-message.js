// POST /.netlify/functions/analyze-message
// Body: { "text": "...", "language": "en|hi|or" }
import { jsonResponse, badRequest, rateLimit, clientIp, parseJsonBody, cleanText, logAnalysis } from './_lib/helpers.js'
import { analyzeTextRules, mergeResults, detectLanguage } from '../../ai/detection-rules.js'
import { callGemini, isGeminiConfigured } from '../../ai/gemini.js'
import { buildMessagePrompt } from '../../ai/prompts.js'

export default async (req) => {
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' })
  const ip = clientIp(req)
  if (!rateLimit(`msg:${ip}`, 12, 60_000)) {
    return jsonResponse(429, { error: 'Rate limit exceeded. Please wait a minute.' })
  }

  const body = await parseJsonBody(req)
  const text = cleanText(body?.text, 6000)
  if (!text || text.length < 10) return badRequest('Please provide a message to analyze (min 10 characters).')

  const language = ['en', 'hi', 'or'].includes(body?.language) ? body.language : detectLanguage(text)

  const ruleResult = analyzeTextRules(text, language)

  let aiResult = null
  if (isGeminiConfigured()) {
    aiResult = await callGemini(buildMessagePrompt(text, language))
  }

  const result = mergeResults(ruleResult, aiResult)
  result.demo_mode = !aiResult
  result.generated_at = new Date().toISOString()

  await logAnalysis(req, {
    type: 'message',
    verdict: result.verdict,
    category: result.category,
    language: result.detected_language,
    method: result.analysis_method,
  })

  return jsonResponse(200, result)
}
