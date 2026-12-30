import { useEffect, useState } from 'react'
import { holdPlace } from './scroll-memory.js'
import { KEYS, pushStudy, readStudy } from './study.js'

const HL_KEY = KEYS.highlights
const POS_KEY = KEYS.positions
const EVENT = 'sms-annotations-changed'
// Clear of the site header and the chapter tabs.
const LINE_FROM_TOP = 170

// Every id here needs a matching `.hl-<id>` rule in index.css. A highlight
// colour may also be a #rrggbb the reader picked, which uses `.hl-custom`.
export const HIGHLIGHT_COLORS = ['butter', 'sage', 'rose']

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private mode or a full quota: the change lasts for this view only.
  }
  window.dispatchEvent(new Event(EVENT))
  // No-op while signed out; mirrors the list to the account once signed in.
  pushStudy()
}

// Text is the anchor rather than a DOM node: note bodies are static Markdown,
// so the Nth occurrence of the selected string survives a reload.
export function occurrenceOf(haystack, needle, offset) {
  if (!needle) return 0
  let count = 0
  let from = 0
  while (from <= offset) {
    const at = haystack.indexOf(needle, from)
    if (at < 0 || at >= offset) break
    count += 1
    from = at + needle.length
  }
  return count
}

export function findOccurrence(haystack, needle, occurrence = 0) {
  if (!needle) return -1
  let at = -1
  let from = 0
  for (let i = 0; i <= occurrence; i += 1) {
    at = haystack.indexOf(needle, from)
    if (at < 0) return -1
    from = at + needle.length
  }
  return at
}

// Walk the rendered note as one flat string, so a selection and a stored
// highlight can both be described as {offset, length}. Text inside
// `data-no-anchor` (the action toolbar) is not part of the note.
function textNodes(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest('[data-no-anchor]')
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  })
  const nodes = []
  let text = ''
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    nodes.push({ node, start: text.length })
    text += node.nodeValue
  }
  return { nodes, text }
}

function spansFor(nodes, start, end) {
  const spans = []
  for (const item of nodes) {
    const nodeEnd = item.start + item.node.nodeValue.length
    if (nodeEnd <= start) continue
    if (item.start >= end) break
    spans.push({
      node: item.node,
      from: Math.max(0, start - item.start),
      to: Math.min(item.node.nodeValue.length, end - item.start),
    })
  }
  return spans
}

const luminance = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

const hslHex = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return `#${[0, 8, 4].map((n) => Math.round(f(n) * 255).toString(16).padStart(2, '0')).join('')}`
}

// Dark mode paints a highlight as a block of colour under light text, so the
// picked pastel (or a near-black) has to become a mid-tone of the same hue:
// keep the hue, lift the saturation into a muted band (never more than 0.42,
// which reads as a paper tint rather than a neon block), then walk the
// lightness until the block is bright enough to see on navy but dark enough
// for 4.5:1 body text.
export function darkTint(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const span = max - min
  let h = 0
  if (span) h = max === r ? ((g - b) / span) % 6 : max === g ? (b - r) / span + 2 : (r - g) / span + 4
  const hue = (h * 60 + 360) % 360
  // A grey pick stays grey; it has no hue to keep.
  const sat = span === 0 ? 0 : Math.min(Math.max(span / (1 - Math.abs(2 * ((max + min) / 2) - 1)), 0.3), 0.42)
  let best = hslHex(hue, sat, 0.26)
  let lo = 0.1
  let hi = 0.8
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) / 2
    const candidate = hslHex(hue, sat, mid)
    if (luminance(candidate) < 0.105) {
      lo = mid
      best = candidate
    } else {
      hi = mid
    }
  }
  return best
}

function markSpans(spans, id, color) {
  // Right to left: wrapping splits a text node, which would move the offsets of
  // every span after it. Wrapping per text node also keeps the page's inline
  // markup (links, formulas) intact.
  for (let i = spans.length - 1; i >= 0; i -= 1) {
    const { node, from, to } = spans[i]
    if (to <= from) continue
    const range = document.createRange()
    range.setStart(node, from)
    range.setEnd(node, to)
    const mark = document.createElement('mark')
    mark.dataset.hl = id
    // A picked colour is stored as #rrggbb and carried in a custom property, so
    // the stylesheet still decides how strong the tint is in dark mode.
    const custom = color?.startsWith('#')
    mark.className = custom ? 'hl hl-custom' : `hl hl-${color}`
    if (custom) {
      mark.style.setProperty('--hl', color)
      mark.style.setProperty('--hl-dark', darkTint(color))
    }
    range.surroundContents(mark)
  }
}

function unwrapHighlights(root) {
  root.querySelectorAll('mark[data-hl]').forEach((mark) => {
    const parent = mark.parentNode
    if (!parent) return
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark)
    parent.removeChild(mark)
    parent.normalize()
  })
}

// Idempotent: unwraps whatever is there and re-applies the stored list, so it
// is safe to call after every render of the note body.
export function applyHighlights(root, items) {
  if (!root) return
  unwrapHighlights(root)
  for (const item of items || []) {
    const { nodes, text } = textNodes(root)
    const at = findOccurrence(text, item.text, item.occurrence)
    if (at < 0) continue
    markSpans(spansFor(nodes, at, at + item.text.length), item.id, item.color)
  }
}

function offsetAt(nodes, container, offset, edge) {
  if (container.nodeType === Node.TEXT_NODE) {
    const hit = nodes.find((item) => item.node === container)
    return hit ? hit.start + Math.min(offset, container.nodeValue.length) : -1
  }
  // A selection edge can sit on an element (triple click, some long presses).
  const child = edge === 'start' ? container.childNodes[offset] : container.childNodes[offset - 1]
  const inside = child ? nodes.find((item) => child.contains(item.node)) : null
  if (!inside) return -1
  return edge === 'start' ? inside.start : inside.start + inside.node.nodeValue.length
}

// The current selection as {text, occurrence}, or null when it is empty or
// outside this note. `occurrence` is what makes the anchor re-findable later.
export function selectionAnchor(root) {
  const selection = window.getSelection()
  if (!root || !selection || selection.isCollapsed || !selection.rangeCount) return null
  const range = selection.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return null
  const { nodes, text } = textNodes(root)
  const start = offsetAt(nodes, range.startContainer, range.startOffset, 'start')
  const end = offsetAt(nodes, range.endContainer, range.endOffset, 'end')
  if (start < 0 || end <= start) return null
  const selected = text.slice(start, end)
  const clean = selected.trim()
  if (!clean) return null
  const lead = selected.length - selected.trimStart().length
  return { text: clean, occurrence: occurrenceOf(text, clean, start + lead) }
}

export function highlightId(entry) {
  // Topic numbers repeat across subjects, so the chapter is part of the name.
  return `${entry.subject}/${entry.chapter}:${entry.topic}:${entry.occurrence}:${entry.text.slice(0, 32)}`
}

export function addHighlight(entry) {
  const id = highlightId(entry)
  // Compared by place, not by the saved id: older highlights carry a shorter one.
  const list = readStudy(HL_KEY).filter((item) => highlightId(item) !== id)
  write(HL_KEY, [...list, { ...entry, id }])
  return id
}

export function removeHighlight(id) {
  write(
    HL_KEY,
    readStudy(HL_KEY).filter((item) => item.id !== id),
  )
}

export function savePosition(position) {
  write(POS_KEY, {
    ...readStudy(POS_KEY),
    [`${position.subject}/${position.chapter}`]: { ...position, at: Date.now() },
  })
}

export function useAnnotations() {
  const [data, setData] = useState(() => ({
    highlights: readStudy(HL_KEY),
    positions: readStudy(POS_KEY),
  }))

  useEffect(() => {
    const sync = () =>
      setData({ highlights: readStudy(HL_KEY), positions: readStudy(POS_KEY) })
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return data
}

export function highlightsIn(highlights, subject, chapter, topic) {
  return (highlights || []).filter(
    (item) =>
      item.subject === subject &&
      item.chapter === chapter &&
      String(item.topic) === String(topic),
  )
}

export function positionIn(positions, subject, chapter) {
  return positions?.[`${subject}/${chapter}`] || null
}

function anchorRange(root, text, occurrence = 0) {
  if (!root || !text) return null
  const { nodes, text: all } = textNodes(root)
  const at = findOccurrence(all, text, occurrence)
  if (at < 0) return null
  const spans = spansFor(nodes, at, at + text.length)
  if (!spans.length) return null
  const range = document.createRange()
  range.setStart(spans[0].node, spans[0].from)
  const last = spans[spans.length - 1]
  range.setEnd(last.node, last.to)
  return range
}

// Draws a tinted box over the saved line, in document coordinates so it stays
// on the line while the page scrolls, then fades itself out.
function flashRange(range) {
  const boxes = []
  for (const rect of range.getClientRects()) {
    if (rect.width < 2 || rect.height < 2) continue
    const box = document.createElement('div')
    box.className = 'resume-flash'
    box.style.top = `${rect.top + window.scrollY}px`
    box.style.left = `${rect.left + window.scrollX}px`
    box.style.width = `${rect.width}px`
    box.style.height = `${rect.height}px`
    document.body.appendChild(box)
    boxes.push(box)
  }
  setTimeout(() => boxes.forEach((box) => box.remove()), 2600)
}

// Jump back to a saved reading position. The target topic's body is parsed only
// once it nears the viewport, so the topic is held on screen while the notes
// load, then the exact sentence; the topic heading is a fine fallback.
export function scrollToPosition(position) {
  if (!position) return
  const id = `topic-${position.topic}`
  if (!document.getElementById(id)) return
  holdPlace({ hash: id })
  let tries = 0
  const timer = setInterval(() => {
    tries += 1
    const node = document.getElementById(id)
    const range = anchorRange(node?.querySelector('.note-body-in'), position.text, position.occurrence)
    if (range) {
      stop()
      const gap = node.getBoundingClientRect().top - range.getBoundingClientRect().top + LINE_FROM_TOP
      holdPlace({ anchor: { id, gap } })
      flashRange(range)
    } else if (tries > 40) {
      stop()
    }
  }, 200)
  // The reader has gone somewhere else meanwhile.
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  const stop = () => {
    clearInterval(timer)
    for (const name of events) window.removeEventListener(name, stop)
  }
  for (const name of events) window.addEventListener(name, stop, { passive: true })
}
