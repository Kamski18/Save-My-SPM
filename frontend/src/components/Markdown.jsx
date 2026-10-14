import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'

export default function Markdown({ children, className = '' }) {
  if (typeof children !== 'string' || !children.trim()) return null
  try {
    return (
      <div className={`prose-spm ${className}`}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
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
          {children}
        </ReactMarkdown>
      </div>
    )
  } catch (e) {
    console.error('Markdown parse error:', e)
    return <div className='text-red-600'>⚠️ {e.message}</div>
  }
}
