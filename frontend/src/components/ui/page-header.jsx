import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { subjectVars } from '../../lib/subject-looks'
import BookCover, { SubjectArt } from './subject-art'

export function BackLink({ to, children, testId }) {
  return (
    <Link
      to={to}
      data-testid={testId}
      className="tap-row -ml-1 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-1 font-print text-[16px] opacity-80 hover:underline hover:opacity-100"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {children}
    </Link>
  )
}

// The top of every page: a title, what you can do here, and at most one
// graphic. With a `subject` the whole band takes that subject's colours.
export default function PageHeader({ title, subject = '', back = null, aside = null, children, id, narrow = false }) {
  const width = narrow ? 'page-container-narrow' : 'page-container'
  if (subject) {
    return (
      <header className="band" style={subjectVars(subject)}>
        <div className={`${width} relative py-5 sm:py-7`}>
          {back}
          <div className="mt-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div className="min-w-0 flex-1 basis-72">
              <h1 id={id} className="title-page band-title">
                {title}
              </h1>
              {children}
            </div>
            {aside}
          </div>
          <SubjectArt name={subject} className="band-art" />
        </div>
      </header>
    )
  }
  return (
    <header className={`${width} pt-6 text-graphite dark:text-paper sm:pt-9`}>
      {back}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0 max-w-3xl">
          <h1 id={id} className="title-page">
            {title}
          </h1>
          {children}
        </div>
        {aside}
      </div>
    </header>
  )
}

// A page that has nothing to show yet, or could not: one drawing, one line, one
// way on.
export function PageMessage({ art = null, title, children, actions }) {
  return (
    <div className="page-in page-container flex min-h-[60vh] flex-col items-center justify-center gap-5 py-12 text-center">
      {art}
      <h1 className="title-page max-w-2xl">{title}</h1>
      {children && (
        <p className="max-w-md text-[16px] leading-7 text-graphite-soft dark:text-paper/65">{children}</p>
      )}
      {actions && <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>}
    </div>
  )
}

// Three books held like a hand of cards: the drawing for pages with nothing on them.
export function CoverFan({ names }) {
  return (
    <span aria-hidden="true" className="flex items-end justify-center">
      {names.map((name, index) => (
        <span
          key={name}
          className={['-mr-5 -rotate-12', 'z-[1] mb-3', '-ml-5 rotate-12'][index]}
        >
          <BookCover mini name={name} className="w-20 sm:w-24" />
        </span>
      ))}
    </span>
  )
}
