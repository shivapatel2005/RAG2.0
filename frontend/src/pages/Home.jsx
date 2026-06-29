import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, GraduationCap, Award, Users, BookOpen } from 'lucide-react'
import site from '../data/siteContent.json'
import { Section, StatCard } from '../components/ui/Primitives.jsx'

const HIGHLIGHTS = [
  { icon: Award, label: 'NAAC A+ Accredited' },
  { icon: GraduationCap, label: '3 Schools — Engineering, Pharmacy, Management' },
  { icon: BookOpen, label: '30,000+ Library Volumes' },
  { icon: Users, label: 'Placement Training from Year 1' },
]

export default function Home() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-ink-100 bg-gradient-to-br from-brand-800 via-brand-700 to-brand-900 dark:border-ink-800">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="container-page relative py-20 sm:py-28">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="eyebrow !text-gold-300">Established {site.institution.established} · Hyderabad, Telangana</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold text-white sm:text-5xl lg:text-6xl">
              {site.institution.name}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brand-50">
              {site.institution.tagline} A NAAC A+ accredited, multi-disciplinary campus spanning Engineering,
              Pharmacy, and Management Sciences.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/admissions" className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-6 py-3 text-sm font-semibold text-brand-900 shadow-float transition hover:bg-gold-300">
                Explore Admissions <ArrowRight size={16} />
              </Link>
              <Link to="/about" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                About NNRG
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Section eyebrow="At a glance" title="A campus built for globally competent professionals">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Established" value={site.institution.established} />
          <StatCard label="Schools" value={site.schools.length} />
          <StatCard label="Library Volumes" value="30,000+" />
          <StatCard label="Bus Routes" value={site.transport.routes.length} />
        </div>
      </Section>

      <Section eyebrow="Why NNRG" title="Salient features" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <div key={label} className="card-surface flex flex-col gap-3 p-5">
              <Icon size={22} className="text-brand-600 dark:text-gold-400" />
              <p className="text-sm font-medium text-ink-800 dark:text-ink-100">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {site.salientFeatures.map((f) => (
            <div key={f} className="flex items-center gap-2 rounded-xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-700 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-200">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600 dark:bg-gold-400" />
              {f}
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Our Schools" title="Three schools, one integrated campus">
        <div className="grid gap-5 lg:grid-cols-3">
          {site.schools.map((school) => (
            <div key={school.name} className="card-surface flex flex-col gap-3 p-6">
              <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">{school.name}</h3>
              <p className="text-xs text-ink-500 dark:text-ink-400">Established {school.established}</p>
              <p className="text-sm text-ink-600 dark:text-ink-300">
                {school.notes || 'Offers undergraduate and postgraduate programs.'}
              </p>
              <Link to="/departments" className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-gold-300">
                View programs <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Recent" title="Latest at NNRG" className="bg-brand-50/40 dark:bg-ink-900/40">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.events.slice(0, 6).map((e) => (
            <div key={e.title} className="card-surface p-5">
              <p className="text-xs font-semibold text-brand-600 dark:text-gold-400">{e.date}</p>
              <h4 className="mt-2 font-semibold text-ink-900 dark:text-white">{e.title}</h4>
              <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{e.details}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Link to="/events" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-gold-300">
            View all events & news <ArrowRight size={14} />
          </Link>
        </div>
      </Section>
    </div>
  )
}
