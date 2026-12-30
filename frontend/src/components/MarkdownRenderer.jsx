import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import IMAGE_DIMENSIONS from '../image-dimensions.json'
import { customBlockClasses, preprocessCustomCommands } from '../lib/markdown-processing'
import TreeDiagram from './TreeDiagram'
import EconChart from './EconChart'

const REMARK_PLUGINS = [remarkGfm]

// A challenge carries its questions from another account, so raw HTML may hold
// anything. React ignores inline handlers; these elements would still run code
// or imitate the site.
const UNSAFE = new Set(['script', 'iframe', 'object', 'embed', 'form', 'style', 'link', 'meta', 'base'])
const dropUnsafe = () => (tree) => {
  const clean = (node) => {
    if (!node.children) return
    node.children = node.children.filter((child) => !UNSAFE.has(child.tagName?.toLowerCase()))
    node.children.forEach(clean)
  }
  clean(tree)
}
const REHYPE_PLUGINS = [rehypeRaw, dropUnsafe]

// ```tree and ```chart fences are note diagrams, not code. Every other fence
// keeps the browser's <pre> so existing notes do not change.
function CodeBlock({ node, children, ...rest }) {
  const child = Array.isArray(children) ? children[0] : children
  const language = child?.props?.className || ''
  if (/\blanguage-tree\b/.test(language)) {
    return <TreeDiagram source={String(child.props.children ?? '')} />
  }
  if (/\blanguage-chart\b/.test(language)) {
    return <EconChart name={String(child.props.children ?? '').trim()} />
  }
  return <pre {...rest}>{children}</pre>
}

// Wide GFM tables can be wider than the note column. Wrap every table in a
// horizontal scroller so it stays inside the content area. Do not mark this
// wrapper as `data-lenis-prevent`: it only overflows horizontally, so Lenis
// must keep handling the wheel or the page cannot scroll over a table.
function ScrollTable({ node, children, ...rest }) {
  return (
    <div className="md-table-scroll">
      <table {...rest}>{children}</table>
    </div>
  )
}

// Local note images carry intrinsic dimensions in a generated manifest. Giving
// the browser width/height (plus an aspect-ratio fallback) reserves the right
// box before the bitmap arrives, which removes the image-induced CLS on long
// chapters. Images sized explicitly in Markdown keep their authored size.
function NoteImage({
  node,
  alt,
  src,
  title,
  width,
  height,
  style,
  loading,
  decoding,
  ...rest
}) {
  const meta = src ? IMAGE_DIMENSIONS[src] : null
  const authoredSize = width != null || height != null
  const intrinsic = meta && !authoredSize ? { width: meta.w, height: meta.h } : {}
  const aspect = meta && !authoredSize ? { aspectRatio: `${meta.w} / ${meta.h}` } : null
  const srcSet =
    meta?.s && !authoredSize
      ? `${meta.s} ${meta.sw || 1000}w, ${src} ${meta.w}w`
      : undefined

  return (
    <span className="md-figure">
      <img
        src={src}
        alt={alt || ''}
        {...intrinsic}
        width={width ?? intrinsic.width}
        height={height ?? intrinsic.height}
        srcSet={srcSet}
        sizes={srcSet ? '(max-width: 768px) calc(100vw - 32px), 768px' : undefined}
        loading={loading || 'lazy'}
        decoding={decoding || 'async'}
        style={aspect ? { ...aspect, ...style } : style}
        {...rest}
      />
      {title ? <span className="md-figcaption">{title}</span> : null}
    </span>
  )
}

export default function MarkdownRenderer({
  children,
  className = '',
  remarkPlugins = REMARK_PLUGINS,
  rehypePlugins = REHYPE_PLUGINS,
}) {
  if (!children) return null

  try {
    return (
      <div className={`prose-spm ${className}`}>
        <ReactMarkdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          components={{
            div: ({ node, className: divClassName, 'data-md-content': mdContent, ...rest }) => {
              if (divClassName && customBlockClasses.some((cls) => divClassName.includes(cls))) {
                return (
                  <div className={divClassName} {...rest}>
                    <ReactMarkdown
                      remarkPlugins={remarkPlugins}
                      rehypePlugins={rehypePlugins}
                      components={{
                        a: ({ node, href, children: nestedChildren, ...nestedRest }) => (
                          <a
                            href={href}
                            target={href && href.startsWith('http') ? '_blank' : undefined}
                            rel={href && href.startsWith('http') ? 'noreferrer' : undefined}
                            {...nestedRest}
                          >
                            {nestedChildren}
                          </a>
                        ),
                        img: NoteImage,
                        table: ScrollTable,
                        pre: CodeBlock,
                        div: ({ node, className: nestedClassName, 'data-md-content': nestedMdContent, ...nestedRest }) => {
                          if (nestedClassName && customBlockClasses.some((cls) => nestedClassName.includes(cls))) {
                            return (
                              <div className={nestedClassName} {...nestedRest}>
                                <ReactMarkdown
                                  remarkPlugins={remarkPlugins}
                                  rehypePlugins={rehypePlugins}
                                  components={{
                                    a: ({ node, href, children: nestedChildren, ...nestedRest2 }) => (
                                      <a
                                        href={href}
                                        target={href && href.startsWith('http') ? '_blank' : undefined}
                                        rel={href && href.startsWith('http') ? 'noreferrer' : undefined}
                                        {...nestedRest2}
                                      >
                                        {nestedChildren}
                                      </a>
                                    ),
                                    img: NoteImage,
                                    table: ScrollTable,
                                    pre: CodeBlock,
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
              return <div className={divClassName} {...rest}>{rest.children}</div>
            },
            a: ({ node, href, children: linkChildren, ...rest }) => (
              <a
                href={href}
                target={href && href.startsWith('http') ? '_blank' : undefined}
                rel={href && href.startsWith('http') ? 'noreferrer' : undefined}
                {...rest}
              >
                {linkChildren}
              </a>
            ),
            img: NoteImage,
            table: ScrollTable,
            pre: CodeBlock,
          }}
        >
          {children}
        </ReactMarkdown>
      </div>
    )
  } catch (error) {
    console.error('Markdown parse error:', error)
    return <div className="text-red-600">⚠️ {error.message}</div>
  }
}
