import { Link } from 'react-router-dom'
import site from '../data/siteContent.json'
import { PageHero, Section } from '../components/ui/Primitives.jsx'

export default function Departments() {
  const engineering = site.schools.find((s) => s.name === 'School of Engineering')

  return (
    <div>
      <PageHero
        eyebrow="Academics"
        title="Departments"
        description="NNRG's departments are organized under three schools — Engineering, Pharmacy, and Management Sciences."
      />

      <Section eyebrow="School of Engineering" title="Engineering Departments">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {engineering.programs.btech.map((b) => (
            <div key={b.code} className="card-surface p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-gold-400">{b.code}</p>
              <h3 className="mt-1 font-semibold text-ink-900 dark:text-white">{b.name}</h3>
              <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">B.Tech · 4 years</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="School of Pharmacy" title="Pharmacy Department" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="card-surface p-6">
          <p className="text-ink-700 dark:text-ink-300">
            Offers B.Pharmacy (4-year) and M.Pharmacy with specializations in Pharmaceutics and Pharmaceutical
            Analysis. The School of Pharmacy has received NBA Accreditation for the UG Pharmacy Program
            (3 years, 2025).
          </p>
        </div>
      </Section>

      <Section eyebrow="School of Management Sciences" title="Management Department">
        <div className="card-surface p-6">
          <p className="text-ink-700 dark:text-ink-300">
            Offers MBA (2-year) with an intake of 60 students. Specializations available include Marketing,
            Finance, and Human Resources. All specializations are approved by JNTUH.
          </p>
        </div>
      </Section>

      <Section>
        <Link to="/courses" className="text-sm font-semibold text-brand-700 dark:text-gold-300">
          View full course list →
        </Link>
      </Section>
    </div>
  )
}
