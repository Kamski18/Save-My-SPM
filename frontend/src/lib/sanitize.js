import DOMPurify from 'dompurify'

// Allow-list of HTML tags & attributes safe to render in notes / questions / answers.
// Anything not on this list (e.g. <script>, <iframe>, on* event handlers,
// javascript: URLs) is stripped automatically by DOMPurify.
const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'em', 'b', 'i', 'u',
  'ul', 'ol', 'li',
  'h2', 'h3', 'h4',
  'blockquote', 'code', 'pre',
  'span', 'small', 'div',
  'a',
  'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
]
const ALLOWED_ATTR = [
  'class',
  'style', // Added style for formatting like text-align
  // links
  'href', 'target', 'rel', 'title',
  // images
  'src', 'alt', 'width', 'height', 'loading',
]

export function sanitizeHtml(html) {
  if (typeof html !== 'string') return ''
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    USE_PROFILES: { html: true },
    // Always force external links to be safer
    ADD_ATTR: ['target', 'rel'],
  })
}

// Back-compat alias
export const sanitizeNotes = sanitizeHtml
