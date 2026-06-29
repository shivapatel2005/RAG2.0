import { useState } from 'react'
import { Lock, ShieldCheck } from 'lucide-react'
import { useAdminAuth } from '../../context/AdminAuthContext.jsx'
import { fetchHealth } from '../../utils/api.js'

export default function AdminLogin() {
  const { setAdminKey } = useAdminAuth()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!value.trim()) return
    setChecking(true)
    setError('')
    try {
      // We don't have a dedicated "verify admin key" endpoint, so we
      // optimistically set the key; the first admin action (e.g. fetching
      // documents or attempting an upload) will surface a 401 if it's wrong.
      await fetchHealth()
      setAdminKey(value.trim())
    } catch {
      setError('Could not reach the backend. Make sure the FastAPI server is running on the configured API URL.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50 px-4 dark:bg-ink-950">
      <div className="w-full max-w-sm rounded-2xl border border-ink-200 bg-white p-8 shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-gold-200">
          <Lock size={20} />
        </div>
        <h1 className="mt-4 font-display text-xl font-semibold text-ink-900 dark:text-white">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Enter the admin API key to manage the knowledge base.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <input
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="ADMIN_API_KEY"
            autoFocus
            className="w-full rounded-xl border border-ink-200 bg-ink-50 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
          {error && <p className="text-xs text-brand-600 dark:text-brand-400">{error}</p>}
          <button
            type="submit"
            disabled={checking}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
          >
            <ShieldCheck size={16} /> {checking ? 'Checking…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-4 text-xs text-ink-400 dark:text-ink-500">
          The key matches <code className="rounded bg-ink-100 px-1 dark:bg-ink-800">ADMIN_API_KEY</code> in the backend's .env file.
        </p>
      </div>
    </div>
  )
}
