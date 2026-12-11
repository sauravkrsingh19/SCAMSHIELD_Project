import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { api } from '../services/api.js'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await api.adminLogin(email, password)
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="card p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-electric/15 border border-electric/30 flex items-center justify-center">
            <Lock size={20} className="text-electric-light" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Admin Login</h1>
            <p className="text-xs text-slate-500">Owner access only — no public registration</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-slate-400">Email</span>
            <div className="relative mt-1">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-dark pl-10" autoComplete="username" />
            </div>
          </label>
          <label className="block">
            <span className="text-sm text-slate-400">Password</span>
            <div className="relative mt-1">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-dark pl-10" autoComplete="current-password" />
            </div>
          </label>
          {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
