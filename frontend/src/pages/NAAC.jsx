import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function NAAC() {
  return (
    <div>
      <PageHero eyebrow="Accreditation" title="NAAC" description="National Assessment and Accreditation Council." />
      <Section title="Current Status">
        <div className="card-surface p-6">
          <p className="text-ink-700 dark:text-ink-300">NNRG is accredited by NAAC with an <strong className="text-brand-700 dark:text-gold-300">A+ Grade</strong>.</p>
        </div>
      </Section>
      <Section title="SSR & Supporting Documents" className="bg-brand-50/40 dark:bg-ink-900/40">
        <PlaceholderNotice label="Self-Study Report (SSR) and supporting NAAC documents not yet available" />
      </Section>
    </div>
  )
}
