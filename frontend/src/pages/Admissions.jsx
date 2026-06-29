import site from '../data/siteContent.json'
import { PageHero, Section, PlaceholderNotice } from '../components/ui/Primitives.jsx'
import { Phone, Mail } from 'lucide-react'

export default function Admissions() {
  return (
    <div>
      <PageHero eyebrow="Join NNRG" title="Admissions" description="Admission enquiries, eligibility, and application process for Engineering, Pharmacy, and Management programs." />

      <Section title="Admission Enquiry Contacts">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card-surface p-5">
            <Phone size={18} className="text-brand-600 dark:text-gold-400" />
            <p className="mt-2 text-xs text-ink-500 dark:text-ink-400">Admission Enquiry</p>
            <p className="font-semibold text-ink-900 dark:text-white">{site.contact.admissionEnquiry}</p>
          </div>
          <div className="card-surface p-5">
            <Mail size={18} className="text-brand-600 dark:text-gold-400" />
            <p className="mt-2 text-xs text-ink-500 dark:text-ink-400">Admission Email</p>
            <a href={`mailto:${site.contact.admissionEmail}`} className="font-semibold text-ink-900 hover:text-brand-700 dark:text-white dark:hover:text-gold-300">{site.contact.admissionEmail}</a>
          </div>
          <div className="card-surface p-5">
            <Phone size={18} className="text-brand-600 dark:text-gold-400" />
            <p className="mt-2 text-xs text-ink-500 dark:text-ink-400">Scholarships</p>
            <p className="font-semibold text-ink-900 dark:text-white">{site.contact.scholarships}</p>
          </div>
        </div>
      </Section>

      <Section title="Eligibility & Application Process" className="bg-brand-50/40 dark:bg-ink-900/40">
        <PlaceholderNotice label="Detailed eligibility criteria and application steps not yet available" />
      </Section>

      <Section title="Programs Open for Admission">
        <p className="text-ink-700 dark:text-ink-300">
          B.Tech (CSE, CSE-AIML, CSE-DS, ECE, EEE, Mechanical, Civil, IT), M.Tech, B.Pharmacy, M.Pharmacy, and MBA.
          See the <a href="/courses" className="font-semibold text-brand-700 dark:text-gold-300">Courses</a> page for full details.
        </p>
      </Section>
    </div>
  )
}
