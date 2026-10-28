import { memo, useMemo } from 'react'
import MarkdownRenderer from './MarkdownRenderer'
import { preprocessMarkdown } from '../lib/markdown-processing'
import 'katex/dist/katex.min.css'

// Notes are parsed here. The note-source Vite plugin has already turned LaTeX
// into HTML, so this is the only Markdown renderer. KaTeX's CSS travels with
// the lazy Markdown chunk; its fonts are only fetched for notes with formulas.
function MarkdownBasic({ children, className = '' }) {
  const content = useMemo(() => preprocessMarkdown(children), [children])
  if (!content) return null
  return (
    <MarkdownRenderer className={className}>
      {content}
    </MarkdownRenderer>
  )
}

export default memo(MarkdownBasic)
