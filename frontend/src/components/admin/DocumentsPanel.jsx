import { useEffect, useState } from 'react'
import { Trash2, FileText, RefreshCw } from 'lucide-react'
import { fetchDocuments, deleteDocument } from '../../utils/api.js'
import { useAdminAuth } from '../../context/AdminAuthContext.jsx'

export default function DocumentsPanel({ refreshKey }) {
  const { adminKey } = useAdminAuth()
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchDocuments()
      setDocs(data)
    } catch (err) {
      setError(err.message || 'Failed to load documents.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [refreshKey])

  const handleDelete = async (docId) => {
    setDeletingId(docId)
    try {
      await deleteDocument(docId, adminKey)
      setDocs((prev) => prev.filter((d) => d.doc_id !== docId))
    } catch (err) {
      setError(err.message || 'Failed to delete document.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="card-surface p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-ink-900 dark:text-white">Indexed Documents ({docs.length})</h3>
        <button onClick={load} className="flex items-center gap-1.5 text-sm text-brand-700 hover:text-brand-800 dark:text-gold-300">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="mt-4 space-y-2">
        {docs.length === 0 && !loading && (
          <p className="rounded-xl bg-ink-50 px-4 py-6 text-center text-sm text-ink-400 dark:bg-ink-800 dark:text-ink-500">
            No documents indexed yet.
          </p>
        )}
        {docs.map((doc) => (
          <div key={doc.doc_id} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 px-4 py-3 dark:border-ink-700">
            <div className="flex items-center gap-3 overflow-hidden">
              <FileText size={16} className="shrink-0 text-brand-600 dark:text-gold-400" />
              <div className="overflow-hidden">
                <p className="truncate text-sm font-medium text-ink-800 dark:text-ink-100">{doc.filename}</p>
                <p className="text-xs text-ink-400 dark:text-ink-500">{doc.chunk_count} chunks · {new Date(doc.indexed_at * 1000).toLocaleString()}</p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(doc.doc_id)}
              disabled={deletingId === doc.doc_id}
              className="shrink-0 rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              aria-label={`Delete ${doc.filename}`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
