// Build-time note rendering.
//
// A Chemistry note is ~13 KB of Markdown, but the KaTeX-expanded formulas make
// it ~520 KB of HTML and ~14k DOM nodes. Rendering that through react-markdown
// happens in the browser: parse the Markdown, walk the tree, then create every
// node through React's DOM path. On a phone that is seconds of main thread for
// a subject students open constantly.
//
// So the note is turned into plain HTML once, here, and the client just injects
// it. KaTeX already runs at build time (renderNoteMath), which means the only
// runtime work left is the browser's native HTML parser - far cheaper than a JS
// tree walk plus React's element creation.
//
// Notes with a ```chart fence keep the old Markdown path: EconChart is a React
// component that needs the fence source, so those notes are emitted as
// Markdown and rendered by MarkdownRenderer at runtime.
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkMath from 'remark-math'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import { visit } from 'unist-util-visit'
import { toParse5 } from 'hast-util-to-parse5'
import { serialize } from 'parse5'
import katex from 'katex'
// Chemistry notes use mhchem's \ce{} for formulas and equations. The extension
// registers new KaTeX macros, so it must be imported before any render.
import 'katex/dist/contrib/mhchem.mjs'
import IMAGE_DIMENSIONS from '../src/image-dimensions.json' with { type: 'json' }
import {
  customBlockClasses,
  normalizeMarkdown,
  preprocessMarkdown,
} from '../src/lib/markdown-processing.js'
import { NOTE_HTML_PREFIX } from '../src/lib/note-format.js'
import { parseTree } from '../src/lib/tree-diagram.js'

// LaTeX is rendered here, not in the browser. The output is inline HTML that
// the Markdown pipeline carries along with the rest of the note.
const mathParser = unified().use(remarkParse).use(remarkMath)

function collectMathNodes(node, math) {
  if (node.type === 'inlineMath' || node.type === 'math') {
    math.push(node)
    return
  }
  for (const child of node.children || []) collectMathNodes(child, math)
}

export function renderNoteMath(source) {
  const normalized = normalizeMarkdown(source)
  const tree = mathParser.parse(normalized)
  const math = []
  collectMathNodes(tree, math)
  if (!math.length) return source

  let output = normalized
  for (const node of math.sort((a, b) => b.position.start.offset - a.position.start.offset)) {
    const html = katex
      .renderToString(node.value, {
        displayMode: node.type === 'math',
        throwOnError: false,
        strict: false,
        macros: { '\\frac': '\\dfrac' },
      })
      // KaTeX wraps long SVG path data (√, overline, arrows) onto several
      // lines. A newline inside a GFM table row ends the table, so the path
      // leaks out as text and the cell empties. Collapse it; whitespace inside
      // an attribute value is harmless.
      .replace(/\s*\n\s*/g, ' ')
      // The rendered KaTeX HTML is inline HTML in the Markdown source, so the
      // Markdown parser still treats underscores in its MathML annotation as
      // emphasis (KClO_{4} became KClO + a stray {4}). Encode them; the entity
      // decodes back to "_" inside the annotation when the HTML is parsed.
      .replace(/_/g, '&#95;')
    let start = node.position.start.offset
    const end = node.position.end.offset
    // A long formula is one unbreakable box, so on a phone it used to be cut
    // off at the right edge and the end of the equation was simply missing. Give
    // the long ones their own scroll box instead; the prose keeps its place.
    let replacement =
      node.type !== 'math' && node.value.length >= 30 ? `<span class="math-scroll">${html}</span>` : html
    if (node.type === 'math') {
      // Re-add the leading blank line, but never consume the whitespace that
      // follows: consuming it pulls the next block (heading, table or fence)
      // onto the KaTeX line, and rehype-raw then swallows that block as part of
      // the HTML node.
      while (start > 0 && /\s/.test(output[start - 1])) start--
      replacement = `

${html}`
    }
    output = output.slice(0, start) + replacement + output.slice(end)
  }
  return output
}

const htmlProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeNoteBlocks)

function renderToHast(source) {
  return htmlProcessor.runSync(htmlProcessor.parse(source)).children
}

function treeToHast(nodes) {
  return {
    type: 'element',
    tagName: 'ul',
    properties: { className: ['md-tree-list'] },
    children: nodes.map((node) => ({
      type: 'element',
      tagName: 'li',
      properties: { className: ['md-tree-node'] },
      children: [
        {
          type: 'element',
          tagName: 'span',
          properties: { className: ['md-tree-label'] },
          children: [{ type: 'text', value: node.text }],
        },
        ...(node.children.length ? [treeToHast(node.children)] : []),
      ],
    })),
  }
}

function fenceSource(pre) {
  const code = (pre.children || []).find(
    (child) => child.type === 'element' && child.tagName === 'code',
  )
  return (code?.children || []).map((child) => child.value || '').join('')
}

function rehypeNoteBlocks() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || index == null) return
      const props = node.properties || {}

      // \info{}, \note{}, ... become a div whose source waits in a data
      // attribute (see preprocessCustomCommands). Parse that source now, so the
      // callout body in the built HTML is the same tree MarkdownRenderer built.
      if (node.tagName === 'div') {
        const classes = Array.isArray(props.className) ? props.className : []
        if (
          classes.some((cls) => customBlockClasses.includes(cls)) &&
          typeof props.dataMdContent === 'string'
        ) {
          const inner = props.dataMdContent
          delete props.dataMdContent
          node.children = renderToHast(inner)
        }
        return
      }

      if (node.tagName === 'table') {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['md-table-scroll'] },
          children: [node],
        }
        return
      }

      if (node.tagName === 'img') {
        const src = props.src
        const meta = src ? IMAGE_DIMENSIONS[src] : null
        const authored = props.width != null || props.height != null
        if (meta && !authored) {
          props.width = meta.w
          props.height = meta.h
          const aspect = `aspect-ratio: ${meta.w} / ${meta.h}`
          props.style = props.style ? `${aspect};${props.style}` : aspect
          if (meta.s) {
            props.srcSet = `${meta.s} ${meta.sw || 1000}w, ${src} ${meta.w}w`
            props.sizes = '(max-width: 768px) calc(100vw - 32px), 768px'
          }
        }
        props.loading ||= 'lazy'
        props.decoding ||= 'async'
        const title = props.title
        delete props.title
        const children = [node]
        if (title) {
          children.push({
            type: 'element',
            tagName: 'span',
            properties: { className: ['md-figcaption'] },
            children: [{ type: 'text', value: String(title) }],
          })
        }
        parent.children[index] = {
          type: 'element',
          tagName: 'span',
          properties: { className: ['md-figure'] },
          children,
        }
        return
      }

      // Note links open in a new tab, same as MarkdownRenderer's <a>.
      if (node.tagName === 'a') {
        const href = props.href
        if (typeof href === 'string' && href.startsWith('http')) {
          props.target = '_blank'
          props.rel = ['noreferrer']
        }
        return
      }

      // ```tree is a diagram, not code. ```chart never reaches this processor:
      // renderNoteHtml refuses chart notes and leaves them to the runtime
      // renderer.
      if (node.tagName === 'pre') {
        const code = (node.children || []).find(
          (child) => child.type === 'element' && child.tagName === 'code',
        )
        const classes = code?.properties?.className || []
        if (classes.includes('language-tree')) {
          const roots = parseTree(fenceSource(node))
          parent.children[index] = {
            type: 'element',
            tagName: 'div',
            properties: { className: ['md-tree'] },
            children: [treeToHast(roots)],
          }
        }
      }
    })
  }
}

// Returns the note as HTML with NOTE_HTML_PREFIX, or null when the note must
// keep the runtime renderer (a ```chart fence needs EconChart).
export function renderNoteHtml(source) {
  if (/^```chart\b/m.test(source)) return null
  const markdown = preprocessMarkdown(renderNoteMath(source))
  const tree = htmlProcessor.runSync(htmlProcessor.parse(markdown))
  return NOTE_HTML_PREFIX + serialize(toParse5(tree))
}
