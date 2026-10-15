import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import 'katex/dist/katex.min.css'

/**
 * Convert \center{...} and \note{...} / \important{...} / \tip{...} /
 * \warning{...} / \info{...} commands into styled <div> blocks.
 * Handles nested braces so LaTeX inside the braces is preserved.
 */
function preprocessCenter(text) {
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
  const processed = preprocessCenter(children)
  try {
    return (
      <div className={`prose-spm ${className}`}>
        <ReactMarkdown
          html={true}
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeRaw, rehypeKatex]}
          components={{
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
