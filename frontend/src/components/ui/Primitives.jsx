import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'

export function PageHero({ eyebrow, title, description, children }) {
  return (
    <section className="border-b border-ink-100 bg-gradient-to-b from-brand-50 to-white dark:border-ink-800 dark:from-ink-900 dark:to-ink-950">
      <div className="container-page py-14 sm:py-20">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="max-w-3xl text-3xl font-semibold text-ink-900 sm:text-4xl lg:text-5xl dark:text-white">{title}</h1>
          {description && <p className="mt-4 max-w-2xl text-base text-ink-600 sm:text-lg dark:text-ink-300">{description}</p>}
          {children}
        </motion.div>
      </div>
    </section>
  )
}

export function Section({ title, eyebrow, description, children, className = '' }) {
  return (
    <section className={`py-12 sm:py-16 ${className}`}>
      <div className="container-page">
        {(title || eyebrow) && (
          <div className="mb-8 max-w-2xl">
            {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
            {title && <h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl dark:text-white">{title}</h2>}
            {description && <p className="mt-3 text-ink-600 dark:text-ink-300">{description}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

export function DataTable({ columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-ink-100 dark:border-ink-800">
      <table className="w-full min-w-[480px] text-left text-sm">
        <thead className="bg-brand-50 text-ink-700 dark:bg-ink-800 dark:text-ink-200">
          <tr>
            {columns.map((col) => (
              <th key={col} className="px-4 py-3 font-semibold">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
          {rows.map((row, i) => (
            <tr key={i} className="bg-white transition hover:bg-brand-50/50 dark:bg-ink-900 dark:hover:bg-ink-800/60">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-ink-700 dark:text-ink-200">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function PlaceholderNotice({ label = 'Content placeholder' }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-dashed border-gold-400 bg-gold-50 p-5 text-sm text-ink-700 dark:border-gold-600 dark:bg-ink-900 dark:text-ink-300">
      <AlertCircle size={18} className="mt-0.5 shrink-0 text-gold-600 dark:text-gold-400" />
      <div>
        <p className="font-semibold text-ink-900 dark:text-white">{label}</p>
        <p className="mt-1 text-ink-600 dark:text-ink-400">
          This section will be populated once the college provides the underlying source documents
          (the supplied NNRG documentation file does not include this detail). No content has been
          invented to fill this gap.
        </p>
      </div>
    </div>
  )
}

export function StatCard({ label, value }) {
  return (
    <div className="card-surface p-5">
      <p className="font-display text-2xl font-semibold text-brand-700 dark:text-gold-300">{value}</p>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{label}</p>
    </div>
  )
}
