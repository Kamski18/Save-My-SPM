import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { subjectVars } from '../../lib/subject-looks'
import BookCover, { SubjectArt } from './subject-art'
import { Cutout, hasCutout } from './cover-cutout'

export function BackLink({ to, children, testId }) {
  return (
    <Link
      to={to}
      data-testid={testId}
      className="tap-row -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 font-print text-[16px] hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {children}
    </Link>
  )
}

// The top of every page: a title, what you can do here, and at most one
// graphic. With a `subject` the whole band takes that subject's colours.
// `data-morph` marks the pieces that grow out of a card on the page before (see
// lib/page-turn.js).
export default function PageHeader({ title, subject = '', back = null, aside = null, children, id, narrow = false }) {
  const width = narrow ? 'page-container-narrow' : 'page-container'
  if (subject) {
    return (
      <header className="band" data-morph="band" style={subjectVars(subject)}>
        <div className={`${width} relative py-3 sm:py-7`}>
          {back}
          {/* On a phone the graphic sits beside the title and the buttons get the
              full width underneath, so the page itself starts sooner. */}
          <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 sm:mt-2 sm:grid-rows-[1fr_auto] sm:items-end sm:gap-x-8">
            <h1 id={id} className="title-page band-title lg:pr-[28rem]">
              <span data-morph="title" className="inline-block">
                {title}
              </span>
            </h1>
            {aside && <div className="sm:row-span-2">{aside}</div>}
            <div className="min-w-0 max-sm:col-span-full">{children}</div>
          </div>
          {hasCutout(subject) ? <Cutout name={subject} bust className="band-cutout" /> : <SubjectArt name={subject} className="band-art" />}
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
