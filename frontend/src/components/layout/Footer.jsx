import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'
import site from '../../data/siteContent.json'

const COLUMNS = [
  {
    title: 'Academics',
    links: [
      { to: '/departments', label: 'Departments' },
      { to: '/courses', label: 'Courses' },
      { to: '/faculty', label: 'Faculty' },
      { to: '/library', label: 'Library' },
      { to: '/academic-calendar', label: 'Academic Calendar' },
    ],
  },
  {
    title: 'Campus',
    links: [
      { to: '/hostel', label: 'Hostel' },
      { to: '/transport', label: 'Transport' },
      { to: '/gallery', label: 'Gallery' },
      { to: '/student-services', label: 'Student Services' },
    ],
  },
  {
    title: 'Quality & Research',
    links: [
      { to: '/iqac', label: 'IQAC' },
      { to: '/naac', label: 'NAAC' },
      { to: '/nba', label: 'NBA' },
      { to: '/research', label: 'Research' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { to: '/downloads', label: 'Downloads' },
      { to: '/notices', label: 'Notices' },
      { to: '/news', label: 'News' },
      { to: '/events', label: 'Events' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-ink-950 text-ink-200 dark:border-ink-800">
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 font-display text-lg font-bold text-brand-900">N</span>
            <span className="font-display text-lg font-semibold text-white">{site.institution.shortName}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-ink-400">{site.institution.tagline}</p>
          <div className="mt-5 space-y-2 text-sm text-ink-400">
            <div className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-gold-400" />
              <span>{site.contact ? site.institution.address : ''}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={16} className="shrink-0 text-gold-400" />
              <a href={`tel:${site.contact.phone}`} className="hover:text-gold-300">{site.contact.phone}</a>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={16} className="shrink-0 text-gold-400" />
              <a href={`mailto:${site.contact.adminEmail}`} className="hover:text-gold-300">{site.contact.adminEmail}</a>
            </div>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold text-white">{col.title}</h4>
            <ul className="mt-4 space-y-2">
              {col.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-ink-400 transition hover:text-gold-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-ink-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.institution.fullLegalName}. All rights reserved.</p>
          <p>Affiliated to JNTUH · Approved by AICTE & PCI · NAAC A+ · NBA Accredited</p>
        </div>
      </div>
    </footer>
  )
}
