import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, LogOut } from 'lucide-react'
import { AdminAuthProvider, useAdminAuth } from '../../context/AdminAuthContext.jsx'
import { ThemeProvider } from '../../context/ThemeContext.jsx'
import AdminLogin from './AdminLogin.jsx'
import UploadPanel from '../../components/admin/UploadPanel.jsx'
import DocumentsPanel from '../../components/admin/DocumentsPanel.jsx'
import ReindexPanel from '../../components/admin/ReindexPanel.jsx'
import StatusPanel from '../../components/admin/StatusPanel.jsx'

const TABS = [
  { id: 'documents', label: 'Documents' },
  { id: 'upload', label: 'Upload' },
  { id: 'reindex', label: 'Reindex' },
  { id: 'status', label: 'Status & Usage' },
]

function DashboardShell() {
  const { isAuthenticated, setAdminKey } = useAdminAuth()
  const [tab, setTab] = useState('documents')
  const [refreshKey, setRefreshKey] = useState(0)

  if (!isAuthenticated) return <AdminLogin />

  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-950">
      <header className="border-b border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-brand-700 dark:text-ink-400 dark:hover:text-gold-300">
              <ArrowLeft size={15} /> Back to site
            </Link>
            <span className="text-ink-300">|</span>
            <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-white">Admin Dashboard</h1>
          </div>
          <button onClick={() => setAdminKey('')} className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-red-600 dark:text-ink-400">
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>

      <div className="container-page py-8">
        <div className="mb-6 flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? 'bg-brand-700 text-white shadow-card'
                  : 'border border-ink-200 text-ink-600 hover:border-brand-300 dark:border-ink-700 dark:text-ink-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'documents' && <DocumentsPanel refreshKey={refreshKey} />}
        {tab === 'upload' && <UploadPanel onUploaded={() => setRefreshKey((k) => k + 1)} />}
        {tab === 'reindex' && <ReindexPanel onReindexed={() => setRefreshKey((k) => k + 1)} />}
        {tab === 'status' && <StatusPanel />}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  return (
    <ThemeProvider>
      <AdminAuthProvider>
        <DashboardShell />
      </AdminAuthProvider>
    </ThemeProvider>
  )
}
