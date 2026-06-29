import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function Downloads() {
  return (
    <div>
      <PageHero eyebrow="Resources" title="Downloads" description="Forms, brochures, and official documents." />
      <Section>
        <PlaceholderNotice label="Downloadable documents not yet available" />
      </Section>
    </div>
  )
}
