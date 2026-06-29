import { useEffect, useState } from 'react'
import { Activity, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { fetchHealth, fetchUsageStats } from '../../utils/api.js'

export default function StatusPanel() {
  const [health, setHealth] = useState(null)
  const [usage, setUsage] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchHealth(), fetchUsageStats()])
      .then(([h, u]) => {
        setHealth(h)
        setUsage(u)
      })
      .catch((err) => setError(err.message || 'Failed to load status.'))
  }, [])

  if (error) return <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
  if (!health || !usage) return <p className="text-sm text-ink-400">Loading status…</p>

  return (
    <div className="space-y-6">
      <div className="card-surface p-6">
        <h3 className="flex items-center gap-2 font-semibold text-ink-900 dark:text-white">
          <Activity size={16} className="text-brand-600 dark:text-gold-400" /> System Health
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Documents Indexed" value={health.documents_indexed} />
          <Stat label="Chunks Indexed" value={health.chunks_indexed} />
          <Stat label="Embedding Model" value={health.embedding_model} small />
          <Stat
            label="LLM Provider"
            value={
              <span className="flex items-center gap-1.5">
                {health.llm_configured ? <CheckCircle2 size={14} className="text-green-600" /> : <XCircle size={14} className="text-red-500" />}
                {health.llm_provider}
              </span>
            }
          />
        </div>
        {!health.llm_configured && (
          <p className="mt-4 rounded-xl bg-gold-50 p-3 text-xs text-ink-700 dark:bg-ink-800 dark:text-ink-300">
            No API key configured for provider "{health.llm_provider}". Set the corresponding key in the backend .env file.
          </p>
        )}
      </div>

      <div className="card-surface p-6">
        <h3 className="font-semibold text-ink-900 dark:text-white">Chatbot Usage</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total Queries" value={usage.total_queries} />
          <Stat label="Answered" value={usage.answered_queries} />
          <Stat label="Unanswered" value={usage.unanswered_queries} />
          <Stat label="Avg Latency" value={`${usage.avg_latency_ms} ms`} />
        </div>

        <h4 className="mt-6 text-sm font-semibold text-ink-700 dark:text-ink-200">Recent Queries</h4>
        <div className="mt-2 space-y-2">
          {usage.recent.length === 0 && <p className="text-sm text-ink-400">No queries logged yet.</p>}
          {usage.recent.map((r, i) => (
            <div key={i} className="rounded-xl border border-ink-100 px-4 py-2.5 text-sm dark:border-ink-700">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-ink-700 dark:text-ink-200">{r.question}</p>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  r.answered ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300' : 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400'
                }`}>
                  {r.answered ? 'Answered' : 'No match'}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-400">
                <Clock size={11} /> {r.latency_ms} ms · {r.num_sources} sources
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, small }) {
  return (
    <div className="rounded-xl bg-ink-50 p-4 dark:bg-ink-800">
      <p className={`font-display font-semibold text-brand-700 dark:text-gold-300 ${small ? 'text-sm' : 'text-xl'}`}>{value}</p>
      <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">{label}</p>
    </div>
  )
}
