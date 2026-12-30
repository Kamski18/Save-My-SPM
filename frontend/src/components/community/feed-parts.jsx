import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Paperclip } from 'lucide-react'
import { SUBJECTS } from '../../content/subjects'
import { ago, readRef } from '../../lib/feed'
import { gsap, reducedMotion } from '../../lib/motion'
import { dateLocale, useT } from '../../lib/i18n'

// Posts are tagged with the subject's name, so Form 4 and Form 5 share a tag.
export const SUBJECT_NAMES = [...new Set(SUBJECTS.filter((subject) => subject.active).map((subject) => subject.name.en))]
export const nameIn = (name, lang) => {
  const subject = SUBJECTS.find((item) => item.name.en === name)
  return subject ? (lang === 'ms' ? subject.name.bm : subject.name.en) : name
}

export const bothNames = (name) => (name ? `${name} ${nameIn(name, 'ms')}` : '')

// The kind of post, as a word someone ran a highlighter over.
const KIND_TINT = {
  question: 'bg-highlight-blue',
  note: 'bg-highlight-yellow',
  explanation: 'bg-highlight-green',
  tip: 'bg-highlight-orange',
}

export function KindWord({ kind }) {
  const { t } = useT()
  return <span className={`-rotate-1 rounded-[4px] px-1.5 font-print text-[15.5px] leading-6 text-graphite ${KIND_TINT[kind] || KIND_TINT.question}`}>{t(`feed_kind_${kind}`)}</span>
}

export function When({ iso }) {
  const { t, lang } = useT()
  const value = ago(iso)
  return (
    <time dateTime={iso} className="shrink-0 small-print">
      {value.key === 'feed_date'
        ? value.date.toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })
        : t(value.key, value)}
    </time>
  )
}

// The paper or chapter a post is about, clipped to it.
export function RefChip({ chapter }) {
  const { label, to } = readRef(chapter)
  if (!label) return null
  if (!to) return <span className="min-w-0 truncate small-print">{label}</span>
  return (
    <Link
      to={to}
      data-ref-chip
      className="tap inline-flex min-h-9 min-w-0 max-w-full items-center gap-1.5 rounded-lg border-2 border-dashed border-graphite/35 px-2.5 font-print text-[15.5px] text-graphite hover:border-graphite hover:bg-highlight-yellow/40 dark:border-paper/35 dark:text-paper dark:hover:bg-white/5 max-sm:min-h-11"
    >
      <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </Link>
  )
}

// A text box that grows with what is written in it.
export function useAutoGrow(ref, value) {
  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    box.style.height = 'auto'
    box.style.height = `${Math.min(box.scrollHeight + 4, window.innerHeight * 0.45)}px`
  }, [ref, value])
}

// When posts are added, removed or reordered, the ones that stay slide to their
// new place and new ones fade in, instead of the page jumping.
export function useSettle(listRef, ids) {
  const key = ids.join()
  const shown = useRef(null)
  const before = useRef(null)
  // The old layout is still on screen while this render runs.
  if (shown.current !== key && listRef.current && shown.current !== null) {
    before.current = new Map([...listRef.current.children].map((item) => [item.dataset.post, item.offsetTop]))
  }
  useLayoutEffect(() => {
    const last = before.current
    shown.current = key
    before.current = null
    if (!last?.size || !listRef.current || reducedMotion()) return
    for (const item of listRef.current.children) {
      const box = item.getBoundingClientRect()
      if (box.top > window.innerHeight || box.bottom < 0) continue
      const from = last.get(item.dataset.post)
      if (from === undefined) gsap.fromTo(item, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'all' })
      else if (from !== item.offsetTop) gsap.fromTo(item, { y: from - item.offsetTop }, { y: 0, duration: 0.34, ease: 'power3.out', clearProps: 'transform' })
    }
  }, [key, listRef])
}
