import { memo } from 'react'
import MarkdownBasic from './MarkdownBasic'

// Notes arrive pre-rendered from the build (see build/note-html.js). Keeping
// this module small also keeps the lazy Markdown chunk small.
function Markdown({ children, className = '' }) {
  if (typeof children !== 'string' || !children.trim()) return null
  return <MarkdownBasic className={className}>{children}</MarkdownBasic>
}

// Parent panels (especially the chapter tabs) re-render on UI state changes.
// Memoising here keeps an unchanged note tree from being parsed again.
export default memo(Markdown)
