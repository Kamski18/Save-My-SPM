import DOMPurify from 'dompurify'

// Tight allow-list matching what we actually use in our notes JSON.
// Prevents script/iframe/style injection if a contributor pastes malicious HTML
// in a PR to /src/content/*.json.
const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'em', 'b', 'i', 'u',
  'ul', 'ol', 'li',
  'h2', 'h3', 'h4',
  'blockquote', 'code', 'pre',
  'span',
]
const ALLOWED_ATTR = ['class']

export function sanitizeNotes(html) {
  if (typeof html !== 'string') return ''
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    USE_PROFILES: { html: true },
  })
}
