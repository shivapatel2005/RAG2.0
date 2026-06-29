import site from '../data/siteContent.json'
import { PageHero, Section, DataTable } from '../components/ui/Primitives.jsx'

export default function TrainingAndPlacement() {
  const p = site.placements
  return (
    <div>
      <PageHero eyebrow="Careers" title="Training & Placement" description="Year-wise training activities and facilities offered by the T&P Cell." />

      <Section title="Training Activities by Year">
        <DataTable
          columns={['Year', 'Activities']}
          rows={p.trainingByYear.map((t) => [t.year, t.activities])}
        />
      </Section>

      <Section title="Training Programs & Facilities" className="bg-brand-50/40 dark:bg-ink-900/40">
        <ul className="grid gap-3 sm:grid-cols-2">
          {p.trainingFacilities.map((f, i) => (
            <li key={f} className="card-surface flex gap-3 px-4 py-3 text-sm text-ink-700 dark:text-ink-200">
              <span className="font-display font-semibold text-brand-600 dark:text-gold-400">{String(i + 1).padStart(2, '0')}</span>
              {f}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}
