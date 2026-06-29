import site from '../data/siteContent.json'
import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'
import { ExternalLink, Phone } from 'lucide-react'

export default function ExaminationCell() {
  return (
    <div>
      <PageHero eyebrow="Academics" title="Examination Cell" description="Examination schedules, results, and the student ERP portal." />

      <Section title="Exam Branch Contact & ERP Access">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card-surface flex items-center gap-3 p-5">
            <Phone size={18} className="text-brand-600 dark:text-gold-400" />
            <div>
              <p className="text-xs text-ink-500 dark:text-ink-400">Exam Branch</p>
              <p className="font-semibold text-ink-900 dark:text-white">{site.contact.examBranch}</p>
            </div>
          </div>
          <a href={site.contact.erpPortal} target="_blank" rel="noreferrer" className="card-surface flex items-center gap-3 p-5 transition hover:border-brand-300 dark:hover:border-gold-500">
            <ExternalLink size={18} className="text-brand-600 dark:text-gold-400" />
            <div>
              <p className="text-xs text-ink-500 dark:text-ink-400">ERP Portal</p>
              <p className="font-semibold text-ink-900 dark:text-white">exams-nnrg.in</p>
            </div>
          </a>
        </div>
      </Section>

      <Section title="Exam Timetables & Results" className="bg-brand-50/40 dark:bg-ink-900/40">
        <PlaceholderNotice label="Exam timetables and result archives not yet available" />
      </Section>
    </div>
  )
}
