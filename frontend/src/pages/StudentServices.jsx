import site from '../data/siteContent.json'
import { PageHero, Section } from '../components/ui/Primitives.jsx'

export default function StudentServices() {
  const cf = site.campusFacilities
  return (
    <div>
      <PageHero eyebrow="Campus Life" title="Student Services" description="Support cells and services available to NNRG students." />

      <Section title="Support Cells">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card-surface p-5">
            <h3 className="font-semibold text-ink-900 dark:text-white">Anti-Ragging Cell</h3>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{cf.antiRagging}</p>
          </div>
          <div className="card-surface p-5">
            <h3 className="font-semibold text-ink-900 dark:text-white">Women Cell</h3>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{cf.womenCell}</p>
          </div>
          <div className="card-surface p-5">
            <h3 className="font-semibold text-ink-900 dark:text-white">Grievance & Redressal Cell</h3>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{cf.grievanceCell}</p>
          </div>
          <div className="card-surface p-5">
            <h3 className="font-semibold text-ink-900 dark:text-white">Student Clubs</h3>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{cf.studentClubs}</p>
          </div>
        </div>
      </Section>

      <Section title="NCC & NSS" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="grid gap-4 sm:grid-cols-2">
          {cf.nccNss.map((n) => (
            <div key={n.name} className="card-surface p-5">
              <h3 className="font-semibold text-ink-900 dark:text-white">{n.name}</h3>
              <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{n.details}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Research & Development Cell">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cf.rndCell.map((r) => (
            <div key={r.name} className="card-surface p-5">
              <h3 className="font-semibold text-ink-900 dark:text-white">{r.name}</h3>
              <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{r.details}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
