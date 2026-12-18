import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bookmark, Eraser } from 'lucide-react'
import { useBookmarks } from '../lib/hooks'
import { useT } from '../lib/i18n'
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
// highlight tints and a colour wheel, plus a bookmark that remembers the line
// to return to.
export default function NoteActions({ rootRef, subjectSlug, chapterSlug, topic, source }) {
  const { highlights } = useAnnotations()
  const { add: addSavedChapter } = useBookmarks()
  const { t } = useT()
  const [menu, setMenu] = useState(null)
  // The note body can land after the first paint (lazy Markdown, Suspense), so
  // the stored highlights are re-applied whenever the body's text changes.
  // Wrapping text in <mark> does not change the text, so this cannot loop.
  const [bodyChars, setBodyChars] = useState(0)
  // Phones draw their own Copy / Select all menu right above the selection, so
  // the actions move to a bar at the bottom of the screen instead.
  const [coarse, setCoarse] = useState(false)
  const signature = highlightsIn(highlights, subjectSlug, chapterSlug, topic.id)
    .map((item) => `${item.id}:${item.color}`)
    .join('|')

  useEffect(() => {
    const query = window.matchMedia('(pointer: coarse)')
    const sync = () => setCoarse(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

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
    // Android can settle the selection after the long press ends; re-read it
    // once the finger is up so the bar does not miss the final range.
    document.addEventListener('pointerup', update)
    // The bottom bar follows the viewport, so only the floating one has to
    // close when the page moves under it.
    if (!coarse) window.addEventListener('scroll', hide, { passive: true })
    return () => {
      document.removeEventListener('selectionchange', update)
      document.removeEventListener('pointerup', update)
      window.removeEventListener('scroll', hide)
    }
  }, [rootRef, coarse])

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
    // Also keep the chapter in Saved chapters, so the position can be found
    // again without remembering which chapter it was.
    addSavedChapter(subjectSlug, chapterSlug)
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

  // Portalled to <body>: `.topic-card` uses `content-visibility: auto`, which
  // makes every topic a containing block for its fixed descendants. Left inside
  // the note, "fixed" meant fixed to the topic — the toolbar then sat thousands
  // of pixels below the viewport on a phone instead of above the selection.
  return createPortal(
    <div
      data-no-anchor
      role="toolbar"
      aria-label={t('noteActions')}
      // Keeps the browser from collapsing the selection before the click lands.
      onPointerDown={(event) => event.preventDefault()}
      style={coarse ? undefined : { top: menu.top, left: menu.left }}
      className={`fixed z-40 flex items-center border border-rule bg-surface-light shadow-card dark:border-white/15 dark:bg-navy print:hidden ${
        coarse
          ? 'inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom,0px))] justify-around gap-1 px-1 py-1.5'
          : '-translate-x-1/2 -translate-y-[calc(100%+10px)] gap-0.5 p-1'
      }`}
    >
      {HIGHLIGHT_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => highlight(color)}
          aria-label={t('highlightIn', { color: t(`colour_${color}`) })}
          title={t('highlightIn', { color: t(`colour_${color}`) })}
          className={`tap grid place-items-center transition-transform hover:scale-105 ${
            coarse ? 'h-10 w-10' : 'h-8 w-8'
          }`}
        >
          <span className={`hl-dot hl-dot-${color}`} aria-hidden="true" />
        </button>
      ))}
      {/* Fourth swatch: the reader's own colour. The native picker is invisible
          on top of the wheel so the toolbar keeps its size on a phone. */}
      <label
        className={`tap relative grid cursor-pointer place-items-center ${
          coarse ? 'h-10 w-10' : 'h-8 w-8'
        }`}
        title={t('pickColour')}
      >
        <span className="hl-dot hl-dot-wheel" aria-hidden="true" />
        {/* Native `change` only fires when the picker is confirmed. React's
            onChange listens to `input`, which would highlight on the first
            pixel of the drag and close the picker under the reader's finger. */}
        <input
          type="color"
          aria-label={t('pickHighlightColour')}
          defaultValue="#f6e3b4"
          ref={(node) => {
            if (node) node.onchange = (event) => highlight(event.target.value)
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
      <span className="mx-0.5 h-5 w-px bg-rule dark:bg-white/15" aria-hidden="true" />
      <button
        type="button"
        onClick={bookmark}
        className={`tap inline-flex items-center gap-1.5 px-2 text-[12.5px] font-semibold text-graphite-soft transition-colors hover:text-school dark:text-paper/70 dark:hover:text-school-light ${
          coarse ? 'h-10' : 'h-8'
        }`}
      >
        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
        {t('bookmarkAction')}
      </button>
      {menu.id ? (
        <button
          type="button"
          onClick={() => {
            removeHighlight(menu.id)
            close()
          }}
          className={`tap inline-flex items-center gap-1.5 px-2 text-[12.5px] font-semibold text-graphite-muted transition-colors hover:text-red-600 dark:text-paper/50 dark:hover:text-red-400 ${
            coarse ? 'h-10' : 'h-8'
          }`}
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          {t('remove')}
        </button>
      ) : null}
    </div>,
    document.body,
  )
}
