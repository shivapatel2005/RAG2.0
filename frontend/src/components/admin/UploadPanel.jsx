import { useRef, useState } from 'react'
import { UploadCloud, FileCheck2, AlertTriangle } from 'lucide-react'
import { uploadDocument } from '../../utils/api.js'
import { useAdminAuth } from '../../context/AdminAuthContext.jsx'

const ALLOWED = ['pdf', 'docx', 'txt', 'md', 'csv', 'xlsx', 'xls', 'json', 'xml', 'html']

export default function UploadPanel({ onUploaded }) {
  const { adminKey } = useAdminAuth()
  const [dragOver, setDragOver] = useState(false)
  const [status, setStatus] = useState(null) // {type: 'success'|'error', message}
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)

  const handleFiles = async (fileList) => {
    const file = fileList?.[0]
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!ALLOWED.includes(ext)) {
      setStatus({ type: 'error', message: `Unsupported file type ".${ext}". Allowed: ${ALLOWED.join(', ')}` })
      return
    }
    setBusy(true)
    setStatus(null)
    try {
      const result = await uploadDocument(file, adminKey)
      setStatus({ type: 'success', message: `Indexed "${result.filename}" — ${result.chunks} chunks in ${result.seconds}s.` })
      onUploaded?.()
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Upload failed.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card-surface p-6">
      <h3 className="font-semibold text-ink-900 dark:text-white">Upload Document</h3>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
        Supported: PDF, DOCX, TXT, Markdown, CSV, Excel, JSON, XML, HTML. Max size per .env config.
      </p>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
          dragOver ? 'border-brand-500 bg-brand-50 dark:border-gold-400 dark:bg-ink-800' : 'border-ink-200 dark:border-ink-700'
        }`}
      >
        <UploadCloud size={28} className="text-brand-600 dark:text-gold-400" />
        <p className="text-sm font-medium text-ink-700 dark:text-ink-200">
          {busy ? 'Uploading & indexing…' : 'Drag & drop a file, or click to browse'}
        </p>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={ALLOWED.map((e) => `.${e}`).join(',')}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {status && (
        <div className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm ${
          status.type === 'success'
            ? 'bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300'
            : 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
        }`}>
          {status.type === 'success' ? <FileCheck2 size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
          <span>{status.message}</span>
        </div>
      )}
    </div>
  )
}
