import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Moon, Sun, ChevronDown } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import site from '../../data/siteContent.json'

const NAV_GROUPS = [
  {
    label: 'About',
    items: [
      { to: '/about', label: 'About NNRG' },
      { to: '/iqac', label: 'IQAC' },
      { to: '/naac', label: 'NAAC' },
      { to: '/nba', label: 'NBA' },
      { to: '/research', label: 'Research' },
    ],
  },
  {
    label: 'Academics',
    items: [
      { to: '/departments', label: 'Departments' },
      { to: '/courses', label: 'Courses' },
      { to: '/faculty', label: 'Faculty' },
      { to: '/academic-calendar', label: 'Academic Calendar' },
      { to: '/examination-cell', label: 'Examination Cell' },
      { to: '/library', label: 'Library' },
    ],
  },
  {
    label: 'Admissions',
    items: [
      { to: '/admissions', label: 'Admissions' },
      { to: '/downloads', label: 'Downloads' },
    ],
  },
  {
    label: 'Campus Life',
    items: [
      { to: '/hostel', label: 'Hostel' },
      { to: '/transport', label: 'Transport' },
      { to: '/gallery', label: 'Gallery' },
      { to: '/student-services', label: 'Student Services' },
    ],
  },
  {
    label: 'Updates',
    items: [
      { to: '/events', label: 'Events' },
      { to: '/news', label: 'News' },
      { to: '/notices', label: 'Notices' },
    ],
  },
  {
    label: 'Placements',
    items: [
      { to: '/placements', label: 'Placements' },
      { to: '/training-and-placement', label: 'Training & Placement' },
    ],
  },
]

function DesktopDropdown({ group }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-700 dark:text-ink-200 dark:hover:bg-ink-800 dark:hover:text-gold-300"
        aria-haspopup="true"
        aria-expanded={open}
      >
        {group.label}
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full z-40 mt-1 min-w-[200px] overflow-hidden rounded-xl border border-ink-100 bg-white py-1 shadow-float dark:border-ink-800 dark:bg-ink-900"
          >
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-4 py-2 text-sm transition hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-ink-800 dark:hover:text-gold-300 ${
                    isActive ? 'text-brand-700 dark:text-gold-300' : 'text-ink-700 dark:text-ink-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState(null)
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/90 backdrop-blur-md dark:border-ink-800 dark:bg-ink-950/90">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 font-display text-lg font-bold text-gold-200 shadow-card">
            N
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="font-display text-base font-semibold text-ink-900 dark:text-white">{site.institution.shortName}</span>
            <span className="text-[11px] text-ink-500 dark:text-ink-400">Hyderabad · Est. {site.institution.established}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-ink-800 dark:hover:text-gold-300 ${
                isActive ? 'text-brand-700 dark:text-gold-300' : 'text-ink-700 dark:text-ink-200'
              }`
            }
          >
            Home
          </NavLink>
          {NAV_GROUPS.map((group) => (
            <DesktopDropdown key={group.label} group={group} />
          ))}
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-ink-800 dark:hover:text-gold-300 ${
                isActive ? 'text-brand-700 dark:text-gold-300' : 'text-ink-700 dark:text-ink-200'
              }`
            }
          >
            Contact
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 text-ink-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-ink-700 dark:text-ink-300 dark:hover:border-gold-400 dark:hover:text-gold-300"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link
            to="/admissions"
            className="hidden rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-brand-800 sm:inline-block"
          >
            Apply Now
          </Link>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 text-ink-600 dark:border-ink-700 dark:text-ink-300 lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-ink-100 bg-white lg:hidden dark:border-ink-800 dark:bg-ink-950"
          >
            <div className="container-page flex flex-col gap-1 py-3">
              <NavLink to="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-brand-50 dark:text-ink-200 dark:hover:bg-ink-800">
                Home
              </NavLink>
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <button
                    onClick={() => setOpenGroup((g) => (g === group.label ? null : group.label))}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-brand-50 dark:text-ink-200 dark:hover:bg-ink-800"
                  >
                    {group.label}
                    <ChevronDown size={14} className={`transition-transform ${openGroup === group.label ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {openGroup === group.label && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pl-3"
                      >
                        {group.items.map((item) => (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setMobileOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-brand-50 dark:text-ink-300 dark:hover:bg-ink-800"
                          >
                            {item.label}
                          </NavLink>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              <NavLink to="/contact" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-brand-50 dark:text-ink-200 dark:hover:bg-ink-800">
                Contact
              </NavLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
