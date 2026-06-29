import site from '../data/siteContent.json'
import { PageHero, Section, DataTable } from '../components/ui/Primitives.jsx'

export default function Courses() {
  const eng = site.schools.find((s) => s.name === 'School of Engineering')
  const pharmacy = site.schools.find((s) => s.name === 'School of Pharmacy')
  const mgmt = site.schools.find((s) => s.name === 'School of Management Sciences')

  return (
    <div>
      <PageHero eyebrow="Academics" title="Courses Offered" description="Undergraduate and postgraduate programs across Engineering, Pharmacy, and Management." />

      <Section eyebrow="School of Engineering" title="B.Tech Programs (4 years)">
        <DataTable
          columns={['Branch', 'Specialization']}
          rows={eng.programs.btech.map((b) => [b.code, b.name])}
        />
      </Section>

      <Section title="M.Tech Programs (2 years)" className="bg-brand-50/40 dark:bg-ink-900/40">
        <ul className="grid gap-3 sm:grid-cols-3">
          {eng.programs.mtech.map((m) => (
            <li key={m} className="card-surface px-4 py-3 text-sm text-ink-700 dark:text-ink-200">{m}</li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="School of Pharmacy" title="Pharmacy Programs">
        <ul className="grid gap-3 sm:grid-cols-3">
          {pharmacy.programs.ugpg.map((p) => (
            <li key={p} className="card-surface px-4 py-3 text-sm text-ink-700 dark:text-ink-200">{p}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink-600 dark:text-ink-400">{pharmacy.notes}</p>
      </Section>

      <Section eyebrow="School of Management Sciences" title="MBA Program" className="bg-brand-50/40 dark:bg-ink-900/40">
        <ul className="space-y-2">
          {mgmt.programs.ugpg.map((p) => (
            <li key={p} className="card-surface px-4 py-3 text-sm text-ink-700 dark:text-ink-200">{p}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink-600 dark:text-ink-400">{mgmt.notes}</p>
      </Section>
    </div>
  )
}
