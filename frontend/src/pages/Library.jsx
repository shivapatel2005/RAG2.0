import site from '../data/siteContent.json'
import { PageHero, Section, DataTable } from '../components/ui/Primitives.jsx'

export default function Library() {
  const lib = site.library
  return (
    <div>
      <PageHero eyebrow="Resources" title="Central Library" description={lib.summary}>
        <p className="mt-3 text-sm font-semibold text-brand-700 dark:text-gold-300">Timings: {lib.timings}</p>
      </PageHero>

      <Section title="Library Collection">
        <DataTable
          columns={['Resource Type', 'Total Available']}
          rows={lib.collection.map((c) => [c.type, c.total])}
        />
      </Section>

      <Section title="Library Services" className="bg-brand-50/40 dark:bg-ink-900/40">
        <ul className="grid gap-3 sm:grid-cols-2">
          {lib.services.map((s) => (
            <li key={s} className="card-surface px-4 py-3 text-sm text-ink-700 dark:text-ink-200">{s}</li>
          ))}
        </ul>
      </Section>

      <Section title="Borrowing Privileges">
        <DataTable
          columns={['Category', 'No. of Books', 'Loan Period', 'Late Fee']}
          rows={lib.borrowingPrivileges.map((b) => [b.category, b.books, b.period, b.lateFee])}
        />
      </Section>

      <Section title="Library Staff" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lib.staff.map((s) => (
            <div key={s.name} className="card-surface p-5">
              <p className="font-semibold text-ink-900 dark:text-white">{s.name}</p>
              <p className="text-sm text-ink-500 dark:text-ink-400">{s.designation}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
