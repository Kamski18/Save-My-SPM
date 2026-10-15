import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import 'katex/dist/katex.min.css'

const customBlockClasses = [
  'md-center-box',
  'md-note',
  'md-important',
  'md-tip',
  'md-warning',
  'md-info',
]

/**
 * Convert LaTeX-like commands (e.g., \center{...}, \note{...}) into styled <div> blocks.
 * Handles nested braces so Markdown/LaTeX inside the braces is preserved.
 */
function preprocessCustomCommands(text) {
  if (typeof text !== 'string') return text

  const commands = [
    { marker: '\\center',   cls: 'md-center-box' },
    { marker: '\\note',     cls: 'md-note' },
    { marker: '\\important',cls: 'md-important' },
    { marker: '\\tip',      cls: 'md-tip' },
    { marker: '\\warning',  cls: 'md-warning' },
    { marker: '\\info',     cls: 'md-info' },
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
    result += `<div class="${bestCmd.cls}">${inner}</div>`
    i = k
  }
  return result
}

export default function Markdown({ children, className = '' }) {
  if (typeof children !== 'string' || !children.trim()) return null
  const processed = preprocessCustomCommands(children)
  try {
    return (
      <div className={`prose-spm ${className}`}>
        <ReactMarkdown
          html={true}
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeRaw, rehypeKatex]}
          components={{
            // Custom renderer for <div> elements with our specific classes
            div: ({ node, children, className: divClassName, ...rest }) => {
              if (divClassName && customBlockClasses.some(cls => divClassName.includes(cls))) {
                // If it's one of our custom blocks, re-render its children as Markdown
                return (
                  <div className={divClassName} {...rest}>
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeRaw, rehypeKatex]}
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
                        div: (props) => <div>{props.children}</div>,
                      }}
                    >
                      {children}
                    </ReactMarkdown>
                  </div>
                )
              }
              // For regular <div>s, just render them normally
              return <div className={divClassName} {...rest}>{children}</div>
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