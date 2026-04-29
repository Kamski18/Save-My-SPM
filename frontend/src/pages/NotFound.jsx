import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">404</div>
      <h1 className="mt-2 font-serif text-5xl font-bold">Page not found</h1>
      <p className="mt-3 text-ink-600 dark:text-ink-400">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center px-5 h-11 rounded-full bg-primary-700 text-white text-sm font-semibold"
      >
        Back to Home
      </Link>
    </div>
  )
}
