import site from '../data/siteContent.json'
import { PageHero, Section } from '../components/ui/Primitives.jsx'
import { Phone, Mail, MapPin, Globe, ExternalLink } from 'lucide-react'

const CONTACT_ROWS = [
  { label: 'Phone', value: site.contact.phone, icon: Phone, href: `tel:${site.contact.phone}` },
  { label: 'Admission Enquiry', value: site.contact.admissionEnquiry, icon: Phone, href: `tel:${site.contact.admissionEnquiry}` },
  { label: 'General Enquiry', value: site.contact.generalEnquiry, icon: Phone },
  { label: 'Scholarships', value: site.contact.scholarships, icon: Phone },
  { label: 'Exam Branch', value: site.contact.examBranch, icon: Phone },
  { label: 'Admission Email', value: site.contact.admissionEmail, icon: Mail, href: `mailto:${site.contact.admissionEmail}` },
  { label: 'Admin Email', value: site.contact.adminEmail, icon: Mail, href: `mailto:${site.contact.adminEmail}` },
  { label: 'Placement Email', value: site.contact.placementEmail, icon: Mail, href: `mailto:${site.contact.placementEmail}` },
  { label: 'Website', value: site.contact.website, icon: Globe, href: site.contact.website },
  { label: 'ERP Portal', value: site.contact.erpPortal, icon: ExternalLink, href: site.contact.erpPortal },
]

export default function Contact() {
  return (
    <div>
      <PageHero eyebrow="Get in Touch" title="Contact NNRG" description={site.institution.address} />

      <Section title="Contact Directory">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CONTACT_ROWS.map(({ label, value, icon: Icon, href }) => {
            const content = (
              <div className="card-surface flex items-start gap-3 p-5">
                <Icon size={18} className="mt-0.5 shrink-0 text-brand-600 dark:text-gold-400" />
                <div>
                  <p className="text-xs text-ink-500 dark:text-ink-400">{label}</p>
                  <p className="font-semibold text-ink-900 dark:text-white">{value}</p>
                </div>
              </div>
            )
            return href ? (
              <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="transition hover:-translate-y-0.5">
                {content}
              </a>
            ) : (
              <div key={label}>{content}</div>
            )
          })}
        </div>
      </Section>

      <Section title="Find Us" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="card-surface flex items-start gap-3 p-6">
          <MapPin size={20} className="mt-0.5 shrink-0 text-brand-600 dark:text-gold-400" />
          <p className="text-ink-700 dark:text-ink-300">{site.institution.address}</p>
        </div>
      </Section>
    </div>
  )
}
