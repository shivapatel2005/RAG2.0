import { useState } from 'react'
import { RotateCcw, Loader2 } from 'lucide-react'
import { reindex } from '../../utils/api.js'
import { useAdminAuth } from '../../context/AdminAuthContext.jsx'

export default function ReindexPanel({ onReindexed }) {
  const { adminKey } = useAdminAuth()
  const [busy, setBusy] = useState(null) // 'reembed' | 'full' | null
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const run = async (mode) => {
    setBusy(mode)
    setError('')
    setResult(null)
    try {
      const res = await reindex(mode, adminKey)
      setResult(res)
      onReindexed?.()
    } catch (err) {
      setError(err.message || 'Reindex failed.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="card-surface p-6">
      <h3 className="font-semibold text-ink-900 dark:text-white">Rebuild Vector Index</h3>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
        <strong>Re-embed</strong> recomputes embeddings for existing chunks (fast — use after changing the embedding model).{' '}
        <strong>Full rebuild</strong> clears the index and re-ingests everything from the bundled knowledge base and uploads folder.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          onClick={() => run('reembed')}
          disabled={busy !== null}
          className="flex items-center gap-2 rounded-xl border border-ink-200 px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-400 disabled:opacity-50 dark:border-ink-700 dark:text-ink-200"
        >
          {busy === 'reembed' ? <Loader2 size={15} className="animate-spin" /> : <RotateCcw size={15} />}
          Re-embed existing chunks
        </button>
        <button
          onClick={() => run('full')}
          disabled={busy !== null}
          className="flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-50"
        >
          {busy === 'full' ? <Loader2 size={15} className="animate-spin" /> : <RotateCcw size={15} />}
          Full rebuild from knowledge base
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {result && (
        <pre className="mt-4 max-h-48 overflow-auto rounded-xl bg-ink-50 p-3 text-xs text-ink-600 dark:bg-ink-800 dark:text-ink-300">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  )
}
