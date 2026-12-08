export const customBlockClasses = [
  'md-center-box',
  'md-center-text',
  'md-arabic',
  'md-note',
  'md-important',
  'md-tip',
  'md-warning',
  'md-info',
]

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\r/g, '&#13;')
    .replace(/\n/g, '&#10;')
}

/**
 * Convert `![alt](src =Nx)` syntax into HTML.
 *
 * Supported formats:
 *   ![alt](src =2x)              - scale up to 2x
 *   ![alt](src =0.5x)            - scale down to 0.5x
 *   ![alt](src =400x400)         - resize to 400x400 (object-fit: cover)
 *   ![alt](src =400x)            - width only, height auto
 *   ![alt](src =x400)            - height only, width auto
 *   ![alt](src =400x400@200,100,400,700) - crop region and resize to 400x400
 *   ![alt](src =@200,100,400,700)       - crop region only, keep original size
 */
function preprocessImageSizes(text) {
  if (typeof text !== 'string') return text
  const regex = /!\[([^\]]*)\]\(([^)\s]+)\s*=\s*(?:(\d+\.?\d*)x|(\d+)x(\d+)?|x(\d+))?(@?(\d+),(\d+),(\d+),(\d+)?)?\)/g
  return text.replace(regex, (match, alt, src, scale, w, h, hOnly, x1, y1, x2, y2) => {
    if (x1 && y1 && x2 && y2) {
      const cropW = x2 - x1
      const cropH = y2 - y1
      const width = w ? ` width="${w}"` : 'width="100%"'
      const height = (h || hOnly) ? ` height="${h || hOnly}"` : ''
      return `<svg class="md-crop-svg" viewBox="${x1} ${y1} ${cropW} ${cropH}" ${width} ${height} style="display:block;margin:1.5rem auto;max-width:100%;"><image href="${src}" x="${x1}" y="${y1}" width="612" height="792"/></svg>\n\n`
    }
    if (scale) {
      const factor = parseFloat(scale)
      return `<img src="${src}" alt="${alt}" style="width:${factor * 100}%;height:auto;display:block;margin:1.5rem auto;max-width:100%;" loading="lazy" />\n\n`
    }
    const width = w ? ` width="${w}"` : ''
    const height = (h || hOnly) ? ` height="${h || hOnly}"` : ''
    const cropStyle = (w && (h || hOnly)) ? ' style="object-fit:cover;"' : ''
    return `<img src="${src}" alt="${alt}"${width}${height}${cropStyle} loading="lazy" />\n\n`
  })
}

/**
 * Convert LaTeX-like commands (e.g., \center{...}, \note{...}) into styled
 * <div> blocks. Handles nested braces so Markdown inside the braces survives.
 */
export function preprocessCustomCommands(text) {
  if (typeof text !== 'string') return text

  const commands = [
    { marker: '\\definition', cls: 'md-center-box' },
    { marker: '\\center',     cls: 'md-center-text' },
    { marker: '\\arabic',     cls: 'md-arabic' },
    { marker: '\\note',       cls: 'md-note' },
    { marker: '\\important',  cls: 'md-important' },
    { marker: '\\tip',        cls: 'md-tip' },
    { marker: '\\warning',    cls: 'md-warning' },
    { marker: '\\info',       cls: 'md-info' },
  ]

  let result = ''
  let i = 0
  while (i < text.length) {
    let bestIdx = -1
    let bestCmd = null
    for (const cmd of commands) {
      const idx = text.indexOf(cmd.marker, i)
      if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
        bestIdx = idx
        bestCmd = cmd
      }
    }

    if (bestIdx === -1) {
      result += text.slice(i)
      break
    }

    result += text.slice(i, bestIdx)

    let j = bestIdx + bestCmd.marker.length
    if (text[j] !== '{') {
      result += text.slice(bestIdx, j)
      i = j
      continue
    }

    let depth = 1
    let k = j + 1
    while (k < text.length && depth > 0) {
      if (text[k] === '{') depth++
      else if (text[k] === '}') depth--
      k++
    }
    if (depth !== 0) {
      result += text.slice(bestIdx, k)
      i = k
      continue
    }

    const inner = text.slice(j + 1, k - 1)
    // Custom commands are used nested (`\info{\center{...}}`). Process the
    // inner block first so the inner command becomes real HTML instead of
    // leaking its literal marker into the note.
    const processedInner = preprocessCustomCommands(inner).replace(
      /<\/div>\n\n(?=<div class="md-)/g,
      '</div>\n',
    )
    // The renderer reads the block source from data-md-content and re-parses
    // it as Markdown. Keep the element body empty: an attribute can carry the
    // source without a blank line prematurely ending the raw HTML block.
    result += `<div class="${bestCmd.cls}" data-md-content="${escapeHtml(processedInner)}"></div>\n\n`
    i = k
  }
  return result
}

/**
 * Convert (i), (ii), (iii), (iv), (v) markers into styled roman-numeral list
 * items that preserve the original notation.
 */
function preprocessRomanLists(text) {
  if (typeof text !== 'string') return text
  return text.replace(/^(\s*)\(((?=[ivx])x{0,3}(?:ix|iv|v?i{0,3}))\)/gm, (match, indent, roman) => {
    return `${indent}- <span class="roman-marker">(${roman})</span>`
  })
}

// Normalise multiple newlines and make $$...$$ blocks render as display math.
export function normalizeMarkdown(children) {
  if (typeof children !== 'string' || !children.trim()) return ''
  return children
    .replace(/\n{3,}/g, '\n\n&nbsp;\n\n')
    .replace(/\n\$\$/g, () => '\n\n$$')
    .replace(/\$\$([\s\S]*?)\$\$/g, (m, inner) => {
      const lines = inner
        .split('\n')
        .map((line) => line.trim().replace(/\\+$/, '').trim())
        .filter(Boolean)
      let body = lines.join(' \\\\ ')
      if (lines.length > 1 && !/\\begin\{/.test(inner)) {
        const env = /&/.test(inner) ? 'aligned' : 'gathered'
        body = `\\begin{${env}}\n` + lines.join(' \\\\\n') + `\n\\end{${env}}`
      }
      return '\n\n$$\n' + body + '\n$$\n\n'
    })
}

// A lone `180.` is an ordered-list marker, so a one-number answer rendered as
// an empty numbered list (`<ol start="180"><li></li></ol>`). Escape the dot;
// a list item with no text after the marker has nothing to lose.
function escapeLoneNumbers(text) {
  if (typeof text !== 'string') return text
  return text.replace(/^\s*(\d+)\.\s*$/gm, '$1\\.')
}

export function preprocessMarkdown(children) {
  return preprocessRomanLists(
    escapeLoneNumbers(preprocessCustomCommands(preprocessImageSizes(normalizeMarkdown(children)))),
  )
}
