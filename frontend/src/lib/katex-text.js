// Reader-written text is Markdown, and the note renderer deliberately allows raw
// HTML for authored notes (rehype-raw), so an upload containing
// <img src=x onerror=...> would run inside every reader's session — and inside
// the admin queue, where a session is worth more. Escape the text; the KaTeX
// output is inserted after escaping, so formulas still render.
//
// Note and quiz content has its LaTeX baked in at build time. Community papers
// cannot be, so this renders their $...$ in the browser, importing KaTeX on
// demand: only the pages that show uploaded text pay for it.
let engine = null

const ESCAPES = { '&': '&amp;', '<': '&lt;' }

export function escapeUserHtml(value) {
  return typeof value === 'string' ? value.replace(/[&<]/g, (char) => ESCAPES[char]) : value
}

function mathPattern() {
  return /\$\$([^$]+)\$\$|\$([^$]+)\$/g
}

export async function renderMathInText(text) {
  if (typeof text !== 'string') return text

  const pattern = mathPattern()
  if (!pattern.test(text)) return escapeUserHtml(text)
  pattern.lastIndex = 0

  if (!engine) {
    engine = (await import('katex')).default
    // Uploaded notes can use mhchem's \ce{} for chemistry, like the built ones.
    await import('katex/dist/contrib/mhchem.mjs')
  }

  let out = ''
  let last = 0
  let match = pattern.exec(text)
  while (match) {
    out += escapeUserHtml(text.slice(last, match.index))
    try {
      const source = match[1] ?? match[2]
      const rendered = engine
        .renderToString(source, {
          displayMode: Boolean(match[1]),
          throwOnError: false,
          strict: false,
          macros: { '\\frac': '\\dfrac' },
        })
        // Same two fixes as the build (see build/note-html.js): newlines break
        // GFM tables, and Markdown reads the MathML annotation's underscores as
        // emphasis unless they arrive as an entity.
        .replace(/\s*\n\s*/g, ' ')
        .replace(/_/g, '&#95;')
      // Long formulas scroll on a phone, same as the built notes.
      out += !match[1] && source.length >= 30 ? `<span class="math-scroll">${rendered}</span>` : rendered
    } catch {
      out += escapeUserHtml(match[0])
    }
    last = match.index + match[0].length
    match = pattern.exec(text)
  }

  return out + escapeUserHtml(text.slice(last))
}
