import { useState } from 'react'
import { FileText, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function SourceCitations({ sources }) {
  const [open, setOpen] = useState(false)
  if (!sources || sources.length === 0) return null

  return (
    <div className="mt-2.5 border-t border-ink-100 pt-2.5 dark:border-ink-700">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-xs font-medium text-ink-500 transition hover:text-brand-700 dark:text-ink-400 dark:hover:text-gold-300"
      >
        <FileText size={13} />
        {sources.length} source{sources.length > 1 ? 's' : ''}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-1.5">
              {sources.map((s, i) => (
                <div key={i} className="rounded-lg bg-ink-50 px-3 py-2 text-xs dark:bg-ink-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink-700 dark:text-ink-200">{s.filename}</span>
                    <span className="rounded-full bg-brand-100 px-1.5 py-0.5 font-mono text-[10px] text-brand-700 dark:bg-ink-700 dark:text-gold-300">
                      {Math.round(s.score * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-ink-500 dark:text-ink-400">{s.snippet}…</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
