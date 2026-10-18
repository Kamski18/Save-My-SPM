import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import 'katex/dist/katex.min.css'

const customBlockClasses = [
  'md-center-box',
  'md-center-text',
  'md-note',
  'md-important',
  'md-tip',
  'md-warning',
  'md-info',
]

// Shared parser config (reused by the top-level render and the nested renders
// inside callout boxes). KaTeX's text-style fractions — the small inline form
// \frac falls back to — place the denominator hard against the fraction bar,
// which reads as "overlapping". Aliasing \frac to \dfrac renders every fraction
// at display size, so authors get the roomy version without typing \dfrac.
const REMARK_PLUGINS = [remarkGfm, remarkMath]
const REHYPE_PLUGINS = [rehypeRaw, [rehypeKatex, { macros: { '\\frac': '\\dfrac' } }]]

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/**
 * Convert `![alt](src =Nx)` syntax into HTML.
 *
 * Supported formats:
 *   ![alt](src =2x)              — scale up to 2x
 *   ![alt](src =0.5x)            — scale down to 0.5x
 *   ![alt](src =400x400)         — resize to 400x400 (object-fit: cover)
 *   ![alt](src =400x)            — width only, height auto
 *   ![alt](src =x400)            — height only, width auto
 *   ![alt](src =400x400@200,100,400,700) — crop region and resize to 400x400
 *   ![alt](src =@200,100,400,700)       — crop region only, keep original size
 *
 * The `=Nx` syntax scales the image relative to its natural size.
 * The `=WxH` syntax sets explicit pixel dimensions.
 * The `@x1,y1,x2,y2` syntax crops the source image to that region.
 */
function preprocessImageSizes(text) {
  if (typeof text !== 'string') return text
  // Match ![alt](src =Nx) or ![alt](src =WxH@x1,y1,x2,y2) or ![alt](src =WxH) or ![alt](src =@x1,y1,x2,y2)
  const regex = /!\[([^\]]*)\]\(([^)\s]+)\s*=\s*(?:(\d+\.?\d*)x|(\d+)x(\d+)?|x(\d+))?(@?(\d+),(\d+),(\d+),(\d+)?)?\)/g
  return text.replace(regex, (match, alt, src, scale, w, h, hOnly, x1, y1, x2, y2) => {
    // If crop coordinates are specified, wrap in inline SVG with custom viewBox
    if (x1 && y1 && x2 && y2) {
      const cropW = x2 - x1
      const cropH = y2 - y1
      const width = w ? ` width="${w}"` : 'width="100%"'
      const height = (h || hOnly) ? ` height="${h || hOnly}"` : ''
      return `<svg class="md-crop-svg" viewBox="${x1} ${y1} ${cropW} ${cropH}" ${width} ${height} style="display:block;margin:1.5rem auto;max-width:100%;"><image href="${src}" x="${x1}" y="${y1}" width="612" height="792"/></svg>\n\n`
    }
    // Scale mode: =Nx
    if (scale) {
      const factor = parseFloat(scale)
      return `<img src="${src}" alt="${alt}" style="width:${factor * 100}%;height:auto;display:block;margin:1.5rem auto;max-width:100%;" loading="lazy" />\n\n`
    }
    // Width/height mode: =WxH or =Wx or =xH
    const width = w ? ` width="${w}"` : ''
    const height = (h || hOnly) ? ` height="${h || hOnly}` : ''
    const cropStyle = (w && (h || hOnly)) ? ' style="object-fit:cover;"' : ''
    return `<img src="${src}" alt="${alt}"${width}${height}${cropStyle} loading="lazy" />\n\n`
  })
}

/**
 * Convert LaTeX-like commands (e.g., \center{...}, \note{...}) into styled <div> blocks.
 * Handles nested braces so Markdown/LaTeX inside the braces is preserved.
 */
function preprocessCustomCommands(text) {
  if (typeof text !== 'string') return text

  const commands = [
    { marker: '\\definition', cls: 'md-center-box' },
    { marker: '\\center',     cls: 'md-center-text' },
    { marker: '\\note',       cls: 'md-note' },
    { marker: '\\important',  cls: 'md-important' },
    { marker: '\\tip',        cls: 'md-tip' },
    { marker: '\\warning',    cls: 'md-warning' },
    { marker: '\\info',       cls: 'md-info' },
  ]

  let result = ''
  let i = 0
  while (i < text.length) {
    // Find the earliest command marker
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

    // Copy everything before the marker
    result += text.slice(i, bestIdx)

    let j = bestIdx + bestCmd.marker.length
    if (text[j] !== '{') {
      // Not a valid command{...} — leave it alone
      result += text.slice(bestIdx, j)
      i = j
      continue
    }

    // Find matching closing brace
    let depth = 1
    let k = j + 1
    while (k < text.length && depth > 0) {
      if (text[k] === '{') depth++
      else if (text[k] === '}') depth--
      k++
    }
    if (depth !== 0) {
      // Unbalanced braces — leave it alone
      result += text.slice(bestIdx, k)
      i = k
      continue
    }

    const inner = text.slice(j + 1, k - 1)
    // We pass the raw inner text (with Markdown) to the div renderer via data-md-content
    result += `<div class="${bestCmd.cls}" data-md-content="${escapeHtml(inner)}">${inner}</div>\n\n`
    i = k
  }
  return result
}

/**
 * Convert (i), (ii), (iii), (iv), (v) … markers into styled roman-numeral list
 * items that preserve the original notation.
 *
 * The numeral is validated rather than matched as `[ivx]+`, which would accept
 * nonsense like `(iiv)`. The lookahead keeps the group from matching empty, and
 * the alternation order (ix|iv before v?i{0,3}) is what lets it read "iv" and
 * "ix" as single numerals instead of stopping at the leading "i".
 */
function preprocessRomanLists(text) {
  if (typeof text !== 'string') return text
  return text.replace(/^(\s*)\(((?=[ivx])x{0,3}(?:ix|iv|v?i{0,3}))\)/gm, (match, indent, roman) => {
    return `${indent}- <span class="roman-marker">(${roman})</span>`
  })
}

export default function Markdown({ children, className = '' }) {
  if (typeof children !== 'string' || !children.trim()) return null
  // Normalise multiple newlines: 3+ consecutive \n become visible spacing blocks
  // Also turn $$...$$ into display (block) math even when the user writes it on a
  // single line. The delimiters must each sit on their own line or micromark parses
  // the block as inline math; the old code also used the string replacement
  // '\n\n$$', where '$$' means a literal single '$', which corrupted every $$ that
  // started a line into '$\tan...$$' and rendered it as raw text. Use functions so
  // the dollars are inserted verbatim.
  const normalized = children
    .replace(/\n{3,}/g, '\n\n&nbsp;\n\n')
    .replace(/\n\$\$/g, () => '\n\n$$')
    .replace(/\$\$([\s\S]*?)\$\$/g, (m, inner) => {
      // LaTeX treats a raw newline in math mode as plain whitespace, so a
      // multi-line $$...$$ block would otherwise collapse onto one line. Render
      // each source line as its own row. A bare `\\` does work in KaTeX but is
      // invalid in display mode and logs a strict warning, so multiple lines go
      // inside a `gathered` environment (centred rows) unless the author already
      // supplied an environment. A trailing `\\` is stripped first so authors
      // can use either style.
      const lines = inner
        .split('\n')
        .map((line) => line.trim().replace(/\\+$/, '').trim())
        .filter(Boolean)
      let body = lines.join(' \\\\ ')
      if (lines.length > 1 && !/\\begin\{/.test(inner)) {
        // `aligned` if the author used & alignment points, otherwise centred rows.
        const env = /&/.test(inner) ? 'aligned' : 'gathered'
        body = `\\begin{${env}}\n` + lines.join(' \\\\\n') + `\n\\end{${env}}`
      }
      return '\n\n$$\n' + body + '\n$$\n\n'
    })
  const processed = preprocessRomanLists(
    preprocessCustomCommands(preprocessImageSizes(normalized))
  )
  try {
    return (
      <div className={`prose-spm ${className}`}>
        <ReactMarkdown
          html={true}
          remarkPlugins={REMARK_PLUGINS}
          rehypePlugins={REHYPE_PLUGINS}
          components={{
            // Custom renderer for <div> elements with our specific classes
            div: ({ node, className: divClassName, 'data-md-content': mdContent, ...rest }) => {
              if (divClassName && customBlockClasses.some(cls => divClassName.includes(cls))) {
                // If it's one of our custom blocks, re-render its content as Markdown
                // Use the data-md-content attribute to get the original string
                return (
                  <div className={divClassName} {...rest}>
                    <ReactMarkdown
                      remarkPlugins={REMARK_PLUGINS}
                      rehypePlugins={REHYPE_PLUGINS}
                      components={{
                        a: ({ node, href, children, ...nestedRest }) => (
                          <a
                            href={href}
                            target={href && href.startsWith('http') ? '_blank' : undefined}
                            rel={href && href.startsWith('http') ? 'noreferrer' : undefined}
                            {...nestedRest}
                          >
                            {children}
                          </a>
                        ),
                        img: ({ node, alt, src, title, ...nestedRest }) => (
                          <span className="md-figure">
                            <img src={src} alt={alt || ''} loading="lazy" {...nestedRest} />
                            {title ? <span className="md-figcaption">{title}</span> : null}
                          </span>
                        ),
                        div: ({ className: nestedClassName, 'data-md-content': nestedMdContent, ...nestedRest }) => {
                        if (nestedClassName && customBlockClasses.some(cls => nestedClassName.includes(cls))) {
                          return (
                            <div className={nestedClassName} {...nestedRest}>
                              <ReactMarkdown
                                remarkPlugins={REMARK_PLUGINS}
                                rehypePlugins={REHYPE_PLUGINS}
                                components={{
                                  a: ({ node, href, children, ...nestedRest2 }) => (
                                    <a
                                      href={href}
                                      target={href && href.startsWith('http') ? '_blank' : undefined}
                                      rel={href && href.startsWith('http') ? 'noreferrer' : undefined}
                                      {...nestedRest2}
                                    >
                                      {children}
                                    </a>
                                  ),
                                  img: ({ node, alt, src, title, ...nestedRest2 }) => (
                                    <span className="md-figure">
                                      <img src={src} alt={alt || ''} loading="lazy" {...nestedRest2} />
                                      {title ? <span className="md-figcaption">{title}</span> : null}
                                    </span>
                                  ),
                                  div: (props) => <div>{props.children}</div>,
                                }}
                              >
                                {preprocessCustomCommands(nestedMdContent)}
                              </ReactMarkdown>
                            </div>
                          )
                        }
                        return <div className={nestedClassName} {...nestedRest}>{nestedRest.children}</div>
                      },
                      }}
                    >
                      {preprocessCustomCommands(mdContent)}
                    </ReactMarkdown>
                  </div>
                )
              }
              // For regular <div>s, just render them normally
              return <div className={divClassName} {...rest}>{rest.children}</div>
            },
            a: ({ node, href, children, ...rest }) => (
              <a
                href={href}
                target={href && href.startsWith('http') ? '_blank' : undefined}
                rel={href && href.startsWith('http') ? 'noreferrer' : undefined}
                {...rest}
              >
                {children}
              </a>
            ),
            img: ({ node, alt, src, title, ...rest }) => (
              <span className="md-figure">
                <img src={src} alt={alt || ''} loading="lazy" {...rest} />
                {title ? <span className="md-figcaption">{title}</span> : null}
              </span>
            ),
          }}
        >
          {processed}
        </ReactMarkdown>
      </div>
    )
  } catch (e) {
    console.error('Markdown parse error:', e)
    return <div className='text-red-600'>⚠️ {e.message}</div>
  }
}