// Frontend API client. All calls go to Netlify Functions — the Gemini key
// and Supabase service role key never touch the browser.

const FN = '/.netlify/functions'

async function post(path, body) {
  const res = await fetch(`${FN}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    credentials: 'include',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

async function get(path, params = {}) {
  const qs = new URLSearchParams(params).toString()
  const res = await fetch(`${FN}${path}${qs ? `?${qs}` : ''}`, { credentials: 'include' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

export const api = {
  analyzeMessage: (text, language) => post('/analyze-message', { text, language }),
  analyzeUrl: (url, language) => post('/analyze-url', { url, language }),
  analyzeScreenshot: (payload) => post('/analyze-screenshot', payload),

  adminLogin: (email, password) => post('/admin-login', { email, password }),
  adminLogout: () => post('/admin-login?action=logout', {}),
  adminCheck: () => get('/admin-login', { action: 'check' }),
  adminAnalytics: (action, params = {}) => get('/admin-analytics', { action, ...params }),
  adminPost: (action, body) => post(`/admin-analytics?action=${action}`, body),
}
