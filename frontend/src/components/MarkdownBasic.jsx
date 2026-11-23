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

function ChartNote({ children, className = '' }) {
  const content = useMemo(() => preprocessMarkdown(children), [children])
  if (!content) return null
  return <MarkdownRenderer className={className}>{content}</MarkdownRenderer>
}

// A long formula scrolls sideways on a phone (see .math-scroll). Mark the ones
// that are actually cut so the right edge can fade, otherwise the missing half
// of an equation looks like the end of it. One pass per note, re-run when the
// phone breakpoint is crossed.
function useCutFormulaFade(ref, html) {
  useEffect(() => {
    const root = ref.current
    if (!root) return undefined
    const mark = () => {
      for (const el of root.querySelectorAll('.math-scroll')) {
        el.classList.toggle('is-cut', el.scrollWidth > el.clientWidth + 1)
      }
    }
    mark()
    // KaTeX glyphs arrive with the font, which changes the widths it measured.
    document.fonts?.ready.then(mark)
    const phone = window.matchMedia('(max-width: 640px)')
    phone.addEventListener('change', mark)
    return () => phone.removeEventListener('change', mark)
  }, [ref, html])
}

function NoteHtml({ html, className }) {
  const ref = useRef(null)
  useCutFormulaFade(ref, html)
  return (
    <div
      ref={ref}
      className={`prose-spm ${className}`}
      dangerouslySetInnerHTML={{ __html: html.slice(NOTE_HTML_PREFIX.length) }}
    />
  )
}

function MarkdownBasic({ children, className = '' }) {
  if (typeof children !== 'string' || !children.trim()) return null
  if (isNoteHtml(children)) return <NoteHtml html={children} className={className} />
  return <ChartNote className={className}>{children}</ChartNote>
}

export default memo(MarkdownBasic)
