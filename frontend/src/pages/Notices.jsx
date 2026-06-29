import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function Notices() {
  return (
    <div>
      <PageHero eyebrow="Announcements" title="Notices" description="Official notices and circulars from NNRG." />
      <Section>
        <PlaceholderNotice label="Notice board content not yet available" />
      </Section>
    </div>
  )
}
