// POST /.netlify/functions/analyze-screenshot
// Accepts extracted OCR text (+ optional base64 image metadata). Images are
// NEVER stored — OCR runs client-side via Tesseract.js.
import { jsonResponse, badRequest, rateLimit, clientIp, parseJsonBody, cleanText, logAnalysis } from './_lib/helpers.js'
import { analyzeTextRules, mergeResults, detectLanguage } from '../../ai/detection-rules.js'
import { callGemini, isGeminiConfigured } from '../../ai/gemini.js'
import { buildMessagePrompt } from '../../ai/prompts.js'

const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp']
const MAX_BODY_BYTES = 7 * 1024 * 1024 // ~7MB request cap

export default async (req) => {
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' })
  const ip = clientIp(req)
  if (!rateLimit(`shot:${ip}`, 8, 60_000)) {
    return jsonResponse(429, { error: 'Rate limit exceeded. Please wait a minute.' })
  }
  const len = Number(req.headers.get('content-length') || 0)
  if (len > MAX_BODY_BYTES) {
    return badRequest('Request too large. Maximum image size is 5 MB.')
  }

  const body = await parseJsonBody(req)
  const ocrText = cleanText(body?.text, 6000)
  const mime = body?.mime || ''

  if (body?.imageBase64 && !ALLOWED_MIME.includes(mime)) {
    return badRequest('Unsupported file type. Use PNG, JPG or WEBP.')
  }

  const text = ocrText
  if (!text || text.length < 10) {
    return badRequest('Could not extract enough text from the image. Try a clearer screenshot.')
  }

  const language = ['en', 'hi', 'or'].includes(body?.language) ? body.language : detectLanguage(text)
  const ruleResult = analyzeTextRules(text, language)

  let aiResult = null
  if (isGeminiConfigured()) {
    aiResult = await callGemini(buildMessagePrompt(`[Text extracted from screenshot]\n${text}`, language))
  }

  const result = mergeResults(ruleResult, aiResult)
  result.demo_mode = !aiResult
  result.extracted_text_preview = text.slice(0, 500)
  result.generated_at = new Date().toISOString()

  await logAnalysis(req, {
    type: 'screenshot', verdict: result.verdict, category: result.category,
    language: result.detected_language, method: result.analysis_method,
  })

  return jsonResponse(200, result)
}
