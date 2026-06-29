import site from '../data/siteContent.json'
import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function Faculty() {
  return (
    <div>
      <PageHero eyebrow="Academics" title="Faculty" description="Meet the people behind NNRG's teaching, research, library, and sports programs." />

      <Section eyebrow="Departments" title="Departmental Faculty Directory">
        <PlaceholderNotice label="Department-wise faculty profiles not yet available" />
      </Section>

      <Section eyebrow="Central Library" title="Library Staff" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.library.staff.map((s) => (
            <div key={s.name} className="card-surface p-5">
              <p className="font-semibold text-ink-900 dark:text-white">{s.name}</p>
              <p className="text-sm text-ink-500 dark:text-ink-400">{s.designation}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Sports Department" title="Physical Education Faculty">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.sports.faculty.map((s) => (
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
