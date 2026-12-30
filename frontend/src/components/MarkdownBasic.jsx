import { lazy, memo, useEffect, useMemo, useRef } from 'react'
import { isNoteHtml, NOTE_HTML_PREFIX } from '../lib/note-format'
import { preprocessMarkdown } from '../lib/markdown-processing'
import 'katex/dist/katex.min.css'

// Chapter notes are already full HTML when they arrive (build/note-html.js).
// React only has to inject the string, which skips the Markdown parse, the
// KaTeX-heavy tree walk and ~14k React elements for a Chemistry topic.
//
// The few notes with a ```chart fence still need the React renderer, so it
// stays behind a lazy import: Chem/Physics never download react-markdown.
const MarkdownRenderer = lazy(() => import('./MarkdownRenderer'))

function ChartNote({ children, className = '', untrusted }) {
  const ref = useRef(null)
  const content = useMemo(() => preprocessMarkdown(children), [children])
  useCutFade(ref, content)
  if (!content) return null
  return (
    <div ref={ref}>
      <MarkdownRenderer className={className} untrusted={untrusted}>{content}</MarkdownRenderer>
    </div>
  )
}

// A long formula or a wide table scrolls sideways on a phone. Split the ones that
// really are cut from the ones that only overhang by a hair: the cut ones fade at
// the right edge instead of looking finished, until they are scrolled to the end.
// One pass per note, re-run when the phone breakpoint is crossed.
function useCutFade(ref, html) {
  useEffect(() => {
    const root = ref.current
    if (!root) return undefined
    const mark = () => {
      for (const el of root.querySelectorAll('.math-scroll, .md-table-scroll')) {
        // KaTeX hangs its last atom about 10px past its own box, which read as
        // "cut": such a formula stops clipping (see .is-fitted) and paints over
        // the space after it instead of looking chopped off.
        const cut = el.scrollWidth > el.clientWidth + 12
        el.classList.toggle('is-cut', cut)
        el.classList.toggle('is-fitted', !cut)
        // Safari does not give a scroll box a place in the tab order by itself.
        if (cut) el.tabIndex = 0
        else el.removeAttribute('tabindex')
      }
      // Safari does not let the keyboard reach a scrolling box by itself.
      for (const el of root.querySelectorAll('.md-table-scroll')) {
        if (el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0
        else el.removeAttribute('tabindex')
      }
    }
    // Scroll events do not bubble, but they can be caught on the way down.
    const onScroll = ({ target }) => {
      if (!target.matches?.('.is-cut')) return
      target.classList.toggle('is-end', target.scrollLeft + target.clientWidth > target.scrollWidth - 12)
    }
    mark()
    // KaTeX glyphs arrive with the font, which changes the widths it measured.
    document.fonts?.ready.then(mark)
    const phone = window.matchMedia('(max-width: 640px)')
    phone.addEventListener('change', mark)
    root.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      phone.removeEventListener('change', mark)
      root.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [ref, html])
}

function NoteHtml({ html, className }) {
  const ref = useRef(null)
  useCutFade(ref, html)
  return (
    <div
      ref={ref}
      className={`prose-spm ${className}`}
      dangerouslySetInnerHTML={{ __html: html.slice(NOTE_HTML_PREFIX.length) }}
    />
  )
}

function MarkdownBasic({ children, className = '', untrusted = false }) {
  if (typeof children !== 'string' || !children.trim()) return null
  // Ready-made HTML only ever comes from the build.
  if (isNoteHtml(children) && !untrusted) return <NoteHtml html={children} className={className} />
  return <ChartNote className={className} untrusted={untrusted}>{children}</ChartNote>
}

export default memo(MarkdownBasic)
