import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function AcademicCalendar() {
  return (
    <div>
      <PageHero eyebrow="Academics" title="Academic Calendar" description="Semester schedules, holidays, and key academic dates." />
      <Section>
        <PlaceholderNotice label="Academic calendar not yet available" />
      </Section>
    </div>
  )
}
