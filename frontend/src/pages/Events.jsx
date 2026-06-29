import site from '../data/siteContent.json'
import { PageHero, Section } from '../components/ui/Primitives.jsx'
import { CalendarDays } from 'lucide-react'

export default function Events() {
  return (
    <div>
      <PageHero eyebrow="2025–2026 Academic Year" title="Events" description="Notable events and activities conducted or announced recently at NNRG." />
      <Section>
        <div className="space-y-3">
          {site.events.map((e) => (
            <div key={e.title} className="card-surface flex flex-col gap-1 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-ink-900 dark:text-white">{e.title}</h3>
                <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{e.details}</p>
              </div>
              <div className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-brand-700 dark:text-gold-300">
                <CalendarDays size={15} /> {e.date}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
