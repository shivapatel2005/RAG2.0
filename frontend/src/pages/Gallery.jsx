import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'

export default function Gallery() {
  return (
    <div>
      <PageHero eyebrow="Campus Life" title="Gallery" description="A visual look at life on campus at NNRG." />
      <Section>
        <PlaceholderNotice label="Gallery images not yet available" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-ink-200 bg-ink-50 text-xs text-ink-400 dark:border-ink-700 dark:bg-ink-900">
              Image placeholder
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
