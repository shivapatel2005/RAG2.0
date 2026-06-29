import site from '../data/siteContent.json'
import { PageHero, Section, DataTable } from '../components/ui/Primitives.jsx'
import { Mail } from 'lucide-react'

export default function Placements() {
  const p = site.placements
  return (
    <div>
      <PageHero eyebrow="Careers" title="Placements" description={p.summary}>
        <a href={`mailto:${p.contactEmail}`} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-card hover:bg-brand-800">
          <Mail size={16} /> {p.contactEmail}
        </a>
      </PageHero>

      <Section eyebrow="T&P Cell" title="Vision & Goals">
        <ul className="grid gap-3 sm:grid-cols-2">
          {p.visionGoals.map((g) => (
            <li key={g} className="card-surface px-4 py-3 text-sm text-ink-700 dark:text-ink-200">{g}</li>
          ))}
        </ul>
      </Section>

      <Section title="Recent Placement Highlights" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {p.recentHighlights.map((h) => (
            <div key={h} className="card-surface p-4 text-sm text-ink-700 dark:text-ink-200">{h}</div>
          ))}
        </div>
      </Section>
    </div>
  )
}
