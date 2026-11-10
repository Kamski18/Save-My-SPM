import { useEffect, useState } from 'react'
import { Bookmark, Eraser } from 'lucide-react'
import {
  HIGHLIGHT_COLORS,
  addHighlight,
  applyHighlights,
  highlightsIn,
  removeHighlight,
  savePosition,
  selectionAnchor,
  useAnnotations,
} from '../lib/annotations'

const SIZE = 34

// Hold (or drag-select) text inside a note and this appears above it: three
// highlight tints, plus a bookmark that remembers the line to return to.
export default function NoteActions({ rootRef, subjectSlug, chapterSlug, topic, source }) {
  const { highlights } = useAnnotations()
  const [menu, setMenu] = useState(null)
  // The note body can land after the first paint (lazy Markdown, Suspense), so
  // the stored highlights are re-applied whenever the body's text changes.
  // Wrapping text in <mark> does not change the text, so this cannot loop.
  const [bodyChars, setBodyChars] = useState(0)
  const signature = highlightsIn(highlights, subjectSlug, chapterSlug, topic.id)
    .map((item) => `${item.id}:${item.color}`)
    .join('|')

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const observer = new MutationObserver(() => setBodyChars(root.textContent.length))
    observer.observe(root, { childList: true, subtree: true })
    setBodyChars(root.textContent.length)
    return () => observer.disconnect()
  }, [rootRef])

  // Re-anchor the saved highlights after the body is parsed, re-rendered or a
  // highlight is added or removed. `signature` is the dependency that matters;
  // `source` covers a note that arrives or changes language.
  useEffect(() => {
    applyHighlights(
      rootRef.current,
      highlightsIn(highlights, subjectSlug, chapterSlug, topic.id),
    )
  }, [signature, source, bodyChars, rootRef, subjectSlug, chapterSlug, topic.id])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const update = () => {
      const anchor = selectionAnchor(root)
      if (!anchor) {
        setMenu(null)
        return
      }
      const selection = window.getSelection()
      const rect = selection?.rangeCount ? selection.getRangeAt(0).getBoundingClientRect() : null
      const node = selection?.anchorNode
      const element = node?.nodeType === 1 ? node : node?.parentElement
      const id = element?.closest?.('mark[data-hl]')?.dataset.hl || null
      const centre = rect
        ? Math.min(Math.max(rect.left + rect.width / 2, SIZE * 2), window.innerWidth - SIZE * 2)
        : window.innerWidth / 2
      setMenu({ ...anchor, id, left: centre, top: Math.max(rect?.top ?? 160, 64) })
    }
    const hide = () => setMenu(null)
    document.addEventListener('selectionchange', update)
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      document.removeEventListener('selectionchange', update)
      window.removeEventListener('scroll', hide)
    }
  }, [rootRef])

  if (!menu) return null

  const close = () => {
    setMenu(null)
    window.getSelection()?.removeAllRanges()
  }

  const highlight = (color) => {
    addHighlight({
      subject: subjectSlug,
      chapter: chapterSlug,
      topic: topic.id,
      text: menu.text,
      occurrence: menu.occurrence,
      color,
    })
    close()
  }

  const bookmark = () => {
    savePosition({
      subject: subjectSlug,
      chapter: chapterSlug,
      topic: topic.id,
      title: topic.title,
      text: menu.text,
      occurrence: menu.occurrence,
    })
    close()
  }

  return (
    <div
      data-no-anchor
      role="toolbar"
      aria-label="Note actions"
      // Keeps the browser from collapsing the selection before the click lands.
      onPointerDown={(event) => event.preventDefault()}
      style={{ top: menu.top, left: menu.left }}
      className="fixed z-40 flex -translate-x-1/2 -translate-y-[calc(100%+10px)] items-center gap-0.5 border border-rule bg-surface-light p-1 shadow-card dark:border-white/15 dark:bg-navy print:hidden"
    >
      {HIGHLIGHT_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => highlight(color)}
          aria-label={`Highlight in ${color}`}
          title={`Highlight in ${color}`}
          className="tap grid h-8 w-8 place-items-center transition-transform hover:scale-105"
        >
          <span className={`hl-dot hl-dot-${color}`} aria-hidden="true" />
        </button>
      ))}
      <span className="mx-0.5 h-5 w-px bg-rule dark:bg-white/15" aria-hidden="true" />
      <button
        type="button"
        onClick={bookmark}
        className="tap inline-flex h-8 items-center gap-1.5 px-2 text-[11px] font-semibold text-graphite-soft transition-colors hover:text-school dark:text-paper/70 dark:hover:text-school-light"
      >
        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
        Bookmark
      </button>
      {menu.id ? (
        <button
          type="button"
          onClick={() => {
            removeHighlight(menu.id)
            close()
          }}
          className="tap inline-flex h-8 items-center gap-1.5 px-2 text-[11px] font-semibold text-graphite-muted transition-colors hover:text-red-600 dark:text-paper/50 dark:hover:text-red-400"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Remove
        </button>
      ) : null}
    </div>
  )
}
