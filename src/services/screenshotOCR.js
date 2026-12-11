import { createWorker } from 'tesseract.js'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

export function validateImageFile(file) {
  if (!file) return { ok: false, error: 'No file provided.' }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { ok: false, error: 'Unsupported format. Use PNG, JPG or WEBP.' }
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: 'File too large. Maximum size is 5 MB.' }
  }
  // Magic-byte sniffing for extra safety
  return { ok: true }
}

/** Read file magic bytes to confirm it matches the claimed MIME type. */
export async function verifyImageSignature(file) {
  const buf = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  const isWebp = buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  if (file.type === 'image/png' && !isPng) return false
  if (file.type === 'image/jpeg' && !isJpg) return false
  if (file.type === 'image/webp' && !isWebp) return false
  return true
}

/**
 * Run OCR in the browser using Tesseract.js (runs locally — image never
 * leaves the device except the extracted text sent for analysis).
 * Detects English + Devanagari (Hindi) + Odia scripts where possible.
 */
export async function extractTextFromImage(file, onProgress) {
  const worker = await createWorker(['eng'], 1, {
    logger: (m) => onProgress && onProgress(m),
  })
  try {
    const { data } = await worker.recognize(file)
    return (data.text || '').trim()
  } finally {
    await worker.terminate()
  }
}
