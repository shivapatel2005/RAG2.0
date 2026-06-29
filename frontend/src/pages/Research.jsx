import site from '../data/siteContent.json'
import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function Research() {
  return (
    <div>
      <PageHero eyebrow="Innovation" title="Research & Development" description="NNRG's R&D Cell fosters student innovation, entrepreneurship, and industry collaboration." />

      <Section title="R&D Cell Initiatives">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.campusFacilities.rndCell.map((r) => (
            <div key={r.name} className="card-surface p-5">
              <h3 className="font-semibold text-ink-900 dark:text-white">{r.name}</h3>
              <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{r.details}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Publications & Patents" className="bg-brand-50/40 dark:bg-ink-900/40">
        <PlaceholderNotice label="Faculty/student publication and patent records not yet available" />
      </Section>
    </div>
  )
}
