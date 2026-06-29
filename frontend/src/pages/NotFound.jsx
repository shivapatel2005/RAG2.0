import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-display text-6xl font-bold text-brand-700 dark:text-gold-300">404</p>
      <h1 className="mt-3 text-xl font-semibold text-ink-900 dark:text-white">Page not found</h1>
      <p className="mt-2 text-ink-600 dark:text-ink-300">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="mt-6 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
        Back to Home
      </Link>
    </div>
  )
}
