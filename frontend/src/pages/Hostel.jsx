import site from '../data/siteContent.json'
import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function Hostel() {
  return (
    <div>
      <PageHero eyebrow="Campus Life" title="Hostel" description="On-campus residential facilities for students." />

      <Section title="Girls Hostel">
        <div className="card-surface p-6">
          <p className="text-ink-700 dark:text-ink-300">{site.campusFacilities.girlsHostel}</p>
        </div>
      </Section>

      <Section title="Boys Hostel" className="bg-brand-50/40 dark:bg-ink-900/40">
        <PlaceholderNotice label="Boys hostel details not yet available" />
      </Section>
    </div>
  )
}
