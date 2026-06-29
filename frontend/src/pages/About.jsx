import site from '../data/siteContent.json'
import { PageHero, Section } from '../components/ui/Primitives.jsx'

export default function About() {
  return (
    <div>
      <PageHero
        eyebrow="About NNRG"
        title="Nalla Narasimha Reddy Group of Institutions"
        description={`${site.institution.address} · Established ${site.institution.established}`}
      />

      <Section title="Overview">
        <p className="max-w-3xl text-ink-700 dark:text-ink-300">
          Nalla Narasimha Reddy Education Society (NNRG) is a premier group of institutions established in{' '}
          {site.institution.established} in Hyderabad, Telangana. It was founded with the sole objective of
          providing world-class technical education and preparing young men and women for fast-changing national
          and international requirements.
        </p>
        <p className="mt-4 max-w-3xl text-ink-700 dark:text-ink-300">
          The campus is an Integrated Contiguous Campus housing multi-disciplinary programs under three schools:
          School of Engineering, School of Pharmacy, and School of Management Sciences. The institution is
          affiliated to JNTUH, approved by AICTE (New Delhi) and PCI (New Delhi).
        </p>
      </Section>

      <Section eyebrow="Recognition" title="Accreditations & Recognitions" className="bg-brand-50/40 dark:bg-ink-900/40">
        <ul className="grid gap-3 sm:grid-cols-2">
          {site.accreditations.map((a) => (
            <li key={a} className="card-surface flex items-center gap-2 px-4 py-3 text-sm text-ink-700 dark:text-ink-200">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600 dark:bg-gold-400" />
              {a}
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="Guiding principles" title="Vision & Mission">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-6">
            <h3 className="font-display text-lg font-semibold text-brand-700 dark:text-gold-300">Vision</h3>
            <p className="mt-3 text-ink-700 dark:text-ink-300">{site.vision}</p>
          </div>
          <div className="card-surface p-6">
            <h3 className="font-display text-lg font-semibold text-brand-700 dark:text-gold-300">Mission</h3>
            <ul className="mt-3 space-y-2">
              {site.mission.map((m) => (
                <li key={m} className="flex gap-2 text-sm text-ink-700 dark:text-ink-300">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600 dark:bg-gold-400" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section eyebrow="Compliance" title="Affiliations & Approvals" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="overflow-x-auto rounded-2xl border border-ink-100 dark:border-ink-800">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-white text-ink-700 dark:bg-ink-900 dark:text-ink-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Body</th>
                <th className="px-4 py-3 font-semibold">Status / Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {site.affiliations.map((a) => (
                <tr key={a.body} className="bg-white dark:bg-ink-900">
                  <td className="px-4 py-3 font-semibold text-brand-700 dark:text-gold-300">{a.body}</td>
                  <td className="px-4 py-3 text-ink-700 dark:text-ink-200">{a.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  )
}
