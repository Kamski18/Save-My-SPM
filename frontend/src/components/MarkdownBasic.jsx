import { lazy, memo, useMemo } from 'react'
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

function MarkdownBasic({ children, className = '' }) {
  if (typeof children !== 'string' || !children.trim()) return null
  if (isNoteHtml(children)) {
    return (
      <div
        className={`prose-spm ${className}`}
        dangerouslySetInnerHTML={{ __html: children.slice(NOTE_HTML_PREFIX.length) }}
      />
    )
  }
  return <ChartNote className={className}>{children}</ChartNote>
}

export default memo(MarkdownBasic)
