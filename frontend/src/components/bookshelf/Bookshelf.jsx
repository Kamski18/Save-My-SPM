import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SUBJECTS, formLabel } from '../../content/subjects'
import { useT, localized } from '../../lib/i18n'
import { pullBook } from './pull-book'
import { CATALOG } from 'virtual:content-catalog'
import './bookshelf.css'

// One shelf, one book per subject. A subject taught in both forms opens on its
// newest form; the subject page has the tabs for the other one. Every book is a
// plain link, so keyboard, middle-click and "open in new tab" keep working; an
// ordinary click plays the pull-out first and navigates at the end of it.

const loadSubjectPage = () => import('../../pages/Subject')

const CREAM = '#FFF8E6'
const INK = '#1F2A40'

// Sizes are in shelf units (see --u in bookshelf.css). `lean` is in degrees:
// a negative book rests on its left neighbour, a positive one on its right.
// `flat` books lie on their side in the stack.
const LOOKS = {
  History: { color: '#B5533C', trim: '#8C3B28', text: CREAM, w: 104, h: 286, style: 'caps' },
  Mathematics: { color: '#5A6E94', trim: '#34486E', text: CREAM, w: 84, h: 262, style: 'stripes' },
  Physics: { color: '#35B3D1', trim: '#C9F0F5', text: INK, w: 70, h: 254, lean: -6, style: 'block' },
  Chemistry: { color: '#7DB13C', trim: '#4C7A1E', text: INK, w: 76, h: 270, lean: 5, style: 'stripes' },
  Biology: { color: '#3B7A44', trim: '#F2C14B', text: CREAM, w: 100, h: 296, style: 'block' },
  'Additional Mathematics': { color: '#F08D4B', trim: '#B5533C', text: INK, w: 70, h: 316, flat: true, style: 'stripes' },
  'Islamic Studies': { color: '#1F7A76', trim: '#F2C14B', text: CREAM, w: 62, h: 270, flat: true, style: 'block' },
  'Moral Education': { color: '#7A5286', trim: '#D9B8E0', text: CREAM, w: 56, h: 244, flat: true, style: 'stripes' },
  Science: { color: '#F7C02F', trim: '#B5533C', text: INK, w: 74, h: 276, style: 'stripes' },
  Economics: { color: '#7A6350', trim: '#D8B877', text: CREAM, w: 82, h: 258, lean: -8, style: 'block' },
}
const FALLBACK = { color: '#5A6E94', trim: '#34486E', text: CREAM, w: 80, h: 264, style: 'stripes' }
const ORDER = Object.keys(LOOKS)
const rank = (name) => (ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length)

const books = (() => {
  const byName = new Map()
  for (const subject of SUBJECTS) {
    if (!subject.active || !CATALOG[subject.slug]) continue
    const rows = byName.get(subject.name.en) || []
    byName.set(subject.name.en, [...rows, subject])
  }
  return [...byName.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([name, rows], index) => {
      const forms = [...rows].sort((a, b) => a.form.localeCompare(b.form))
      const newest = forms[forms.length - 1]
      const chapters = forms.reduce((sum, row) => sum + (CATALOG[row.slug].chapterCount || 0), 0)
      const look = LOOKS[name] || FALLBACK
      return {
        ...look,
        index,
        names: newest.name,
        slug: newest.slug,
        code: newest.code,
        forms: forms.map((row) => row.form),
        chapterCount: chapters,
        angle: look.flat ? -90 : look.lean || 0,
      }
    })
})()

// Phones split the shelf into two planks; from tablets up it is one.
const stack = books.filter((book) => book.flat)
const upright = books.filter((book) => !book.flat)
const rows = [upright.slice(0, 5), upright.slice(5)]

function Book({ book }) {
  const navigate = useNavigate()
  const { t, lang } = useT()
  const name = localized(book.names, lang)
  const form = book.forms.map((value) => formLabel(value, lang)).join(' & ')
  const chapters = t(book.chapterCount === 1 ? 'chapterCountOne' : 'chapterCount', {
    n: book.chapterCount,
  })
  const spineRef = useRef(null)

  const open = (event) => {
    // Leave new-tab and new-window clicks to the browser.
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    event.preventDefault()
    pullBook({
      spine: spineRef.current,
      book: { ...book, name, form, chapters },
      ready: loadSubjectPage(),
      onOpen: () => navigate(`/subject/${book.slug}`),
    })
  }

  return (
    <li
      className={`shelf-slot ${book.flat ? 'is-flat' : ''}`}
      data-lean={Math.sign(book.lean || 0)}
      style={{
        '--i': book.index,
        '--w': book.w,
        '--h': book.h,
        '--angle': `${book.angle}deg`,
        // How far a leaning book's top reaches past its foot.
        '--reach': book.h * Math.sin((Math.abs(book.lean || 0) * Math.PI) / 180),
        '--cover': book.color,
        '--trim': book.trim,
        '--text': book.text,
      }}
    >
      <Link
        to={`/subject/${book.slug}`}
        className="shelf-link"
        data-testid={`shelf-book-${book.slug}`}
        aria-label={`${name}, ${form}, ${chapters}`}
        onClick={open}
        onPointerEnter={loadSubjectPage}
        onFocus={loadSubjectPage}
        draggable={false}
      >
        <span className="shelf-idle" aria-hidden="true">
          <span ref={spineRef} className={`book-spine spine-${book.style} ${book.flat ? 'is-lying' : ''}`}>
            <span className="book-title">{name}</span>
          </span>
        </span>
      </Link>
    </li>
  )
}

function Plant() {
  return (
    <li className="shelf-plant" aria-hidden="true">
      <svg viewBox="0 0 80 110">
        <g className="plant-leaves">
          <path d="M40 76C22 68 12 52 14 32c16 4 26 20 26 44Z" fill="#3B7A44" />
          <path d="M40 76c18-8 28-24 26-44-16 4-26 20-26 44Z" fill="#5C9A3A" />
          <path d="M40 76C28 54 28 28 40 8c12 20 12 46 0 68Z" fill="#7DB13C" />
        </g>
        <path d="M18 78h44l-5 32H23Z" fill="#D9705A" />
        <path d="M14 72h52v11H14Z" fill="#B5533C" />
      </svg>
    </li>
  )
}

export default function Bookshelf() {
  const { t } = useT()
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  const [live, setLive] = useState(false)

  // Books land the first time the shelf is seen; the idle nudge only runs
  // while it is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setLive(entry.isIntersecting)
        if (entry.isIntersecting) setShown(true)
      },
      { threshold: 0.15 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="shelf"
      role="group"
      aria-label={t('landing_subjectsEyebrow')}
      data-testid="bookshelf"
      data-shown={shown}
      data-live={live}
      style={{ '--n': books.length }}
    >
      <div className="shelf-rows">
        <ul className="shelf-row">
          {rows[0].map((book) => (
            <Book key={book.slug} book={book} />
          ))}
        </ul>
        <ul className="shelf-row">
          {stack.length ? (
            <li className="shelf-stack">
              <ul>
                {[...stack].reverse().map((book) => (
                  <Book key={book.slug} book={book} />
                ))}
              </ul>
            </li>
          ) : null}
          {rows[1].map((book) => (
            <Book key={book.slug} book={book} />
          ))}
          <Plant />
        </ul>
      </div>
    </div>
  )
}
