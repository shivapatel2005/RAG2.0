import { useState } from 'react'
import site from '../data/siteContent.json'
import { PageHero, Section, DataTable } from '../components/ui/Primitives.jsx'
import { Bus, Phone } from 'lucide-react'

export default function Transport() {
  const t = site.transport
  const [activeRoute, setActiveRoute] = useState(t.routes[0].route)
  const route = t.routes.find((r) => r.route === activeRoute)

  return (
    <div>
      <PageHero eyebrow="Campus Life" title="Transport" description={t.summary}>
        <p className="mt-3 text-sm font-semibold text-brand-700 dark:text-gold-300">Fee: {t.fee}</p>
        <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{t.note}</p>
      </PageHero>

      <Section title="Bus Routes">
        <div className="mb-6 flex flex-wrap gap-2">
          {t.routes.map((r) => (
            <button
              key={r.route}
              onClick={() => setActiveRoute(r.route)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeRoute === r.route
                  ? 'bg-brand-700 text-white shadow-card'
                  : 'border border-ink-200 text-ink-600 hover:border-brand-300 hover:text-brand-700 dark:border-ink-700 dark:text-ink-300 dark:hover:border-gold-400 dark:hover:text-gold-300'
              }`}
            >
              <Bus size={14} /> Route {r.route}
            </button>
          ))}
        </div>

        <div className="card-surface p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">Route {route.route}</h3>
            <div className="flex items-center gap-4 text-sm text-ink-600 dark:text-ink-300">
              <span className="flex items-center gap-1.5"><Phone size={14} /> {route.driver} · {route.phone}</span>
              {route.bus && <span className="rounded-md bg-brand-50 px-2 py-1 font-mono text-xs text-brand-700 dark:bg-ink-800 dark:text-gold-300">{route.bus}</span>}
            </div>
          </div>
          <DataTable columns={['Pick-up Point', 'Time']} rows={route.stops} />
        </div>
      </Section>
    </div>
  )
}
