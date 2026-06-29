import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function NBA() {
  return (
    <div>
      <PageHero eyebrow="Accreditation" title="NBA" description="National Board of Accreditation." />
      <Section title="Accredited Programs">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card-surface p-5">
            <h3 className="font-semibold text-ink-900 dark:text-white">CSE, ECE, Mechanical Engineering</h3>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">NBA Accredited — 2018</p>
          </div>
          <div className="card-surface p-5">
            <h3 className="font-semibold text-ink-900 dark:text-white">B.Pharmacy (UG)</h3>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">NBA Accredited — 2025 (3 years)</p>
          </div>
        </div>
      </Section>
      <Section title="Accreditation Reports" className="bg-brand-50/40 dark:bg-ink-900/40">
        <PlaceholderNotice label="Detailed NBA self-assessment reports not yet available" />
      </Section>
    </div>
  )
}
