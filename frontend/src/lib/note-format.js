// Chapter notes reach the browser in one of two shapes: pre-rendered HTML from
// the build (prefix below), or Markdown that still needs the React renderer
// because it contains a ```chart fence. The prefix is a control character, so
// it can never appear in an authored note.
export const NOTE_HTML_PREFIX = '\u0000note-html\u0000'

export function isNoteHtml(value) {
  return typeof value === 'string' && value.startsWith(NOTE_HTML_PREFIX)
}
