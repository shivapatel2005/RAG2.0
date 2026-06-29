import site from '../data/siteContent.json'
import { PageHero, Section } from '../components/ui/Primitives.jsx'

export default function News() {
  // The source documentation does not distinguish "news" from "events" as
  // separate categories — both come from the same "Recent Events & News"
  // section. We surface the same dataset here under the News heading rather
  // than fabricate a separate news feed.
  return (
    <div>
      <PageHero eyebrow="Newsroom" title="News" description="Recent announcements and news from NNRG." />
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.events.map((e) => (
            <div key={e.title} className="card-surface p-5">
              <p className="text-xs font-semibold text-brand-600 dark:text-gold-400">{e.date}</p>
              <h3 className="mt-2 font-semibold text-ink-900 dark:text-white">{e.title}</h3>
              <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{e.details}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
