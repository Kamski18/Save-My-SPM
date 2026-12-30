import { ALLOWED_SITES } from './allowed-sites.js'

// Text written by another account is shown as Markdown, and Markdown can carry
// raw HTML, links and pictures. This keeps what a question needs (words, tables,
// formulas, the site's own pictures) and drops everything else. It lists what is
// allowed, so a tag or attribute nobody thought of is out, not in.

const TAGS = new Set(
  ('p br hr div span strong b em i u s del ins sub sup small mark code pre blockquote ul ol li dl dt dd ' +
    'h1 h2 h3 h4 h5 h6 table thead tbody tfoot tr th td caption a img ' +
    // What KaTeX makes. No foreignObject, use, image, animate or links in here.
    'math semantics annotation mrow mi mn mo mtext mspace ms msup msub msubsup mfrac msqrt mroot mover munder munderover ' +
    'mtable mtr mtd mlabeledtr mstyle mpadded mphantom menclose mglyph svg path line g').split(' '),
)

// Gone with everything inside them. Any other unknown tag only loses the tag.
const DROP = new Set('script style iframe object embed template noscript title textarea select option audio video canvas foreignobject'.split(' '))

const PLAIN = new Set(
  ('alt title start colSpan rowSpan align width height ariaHidden role ' +
    'xmlns encoding display mathvariant mathcolor mathbackground mathsize stretchy fence separator accent accentUnder lspace rspace minsize maxsize ' +
    'columnalign rowspacing columnspacing columnlines rowlines scriptlevel displaystyle linethickness notation voffset depth symmetric largeop movablelimits ' +
    'viewBox preserveAspectRatio d x1 x2 y1 y2 stroke strokeWidth strokeLineCap fill').split(' ').map((name) => name.toLowerCase()),
)

// Class names from katex.min.css, plus the few the site's own Markdown makes.
// A free choice of class would reach the page's own ones, such as "fixed inset-0".
const CLASSES = new Set(
  ('accent-body accent-full amsrm angl anglpad arraycolsep boldsymbol boxpad brace-center brace-left brace-right cancel-lap cancel-pad cd-arrow-pad cd-label-left cd-label-right cd-vert-arrow clap col-align-c col-align-l col-align-r delim-size1 delim-size4 delimcenter delimsizing eqn-num fbox fcolorbox fleqn fontsize-ensurer frac-line halfarrow-left halfarrow-right hide-tail katex katex-accent katex-base katex-display katex-fix katex-hdashline katex-hline katex-html katex-inner katex-mathml katex-newline katex-overlay katex-overline katex-root katex-rule katex-sizing katex-smash katex-sout katex-stretchy katex-strut katex-tag katex-thinbox katex-underline katex-vbox katex-version large-op leqno llap mainrm mathbb mathbf mathboldfrak mathboldsf mathcal mathfrak mathit mathitsf mathnormal mathrm mathscr mathsf mathsfit mathtt mfrac mml-eqn-num mover mspace msupsub mtable mtr-glue mult munder nulldelimiter op-limits op-symbol overline-line pstrut reflectbox reset-size1 reset-size10 reset-size11 reset-size2 reset-size3 reset-size4 reset-size5 reset-size6 reset-size7 reset-size8 reset-size9 rlap size1 size10 size11 size2 size3 size4 size5 size6 size7 size8 size9 small-op sqrt svg-align textbb textbf textboldfrak textboldsf textfrak textit textitsf textrm textscr textsf texttt underline-line vertical-separator vlist vlist-r vlist-s vlist-t vlist-t2 x-arrow x-arrow-pad ' +
    'mord mbin mrel mopen mclose mpunct minner mop mtight text nobreak math-scroll roman-marker md-center-box md-center-text md-arabic md-note md-important md-tip md-warning md-info').split(' '),
)

// KaTeX places its glyphs with these, always in em.
const STYLES = /^(?:height|width|min-width|max-width|vertical-align|margin|margin-(?:left|right|top|bottom)|padding|padding-(?:left|right|top|bottom)|top|left|right|bottom|border-(?:top|right|bottom|left)-width|border-width)$/
const LENGTH = /^-?\d{0,2}(?:\.\d+)?(?:em|ex|%)?$|^100%$/
const COLOUR = /^(?:#[0-9a-f]{3,8}|[a-z]{3,20})$/i

export function safeStyle(value) {
  return String(value || '')
    .split(';')
    .map((rule) => {
      const at = rule.indexOf(':')
      return [rule.slice(0, at).trim().toLowerCase(), rule.slice(at + 1).trim()]
    })
    .filter(
      ([name, text]) =>
        (STYLES.test(name) && LENGTH.test(text)) ||
        (['color', 'background-color', 'border-color'].includes(name) && COLOUR.test(text)) ||
        (name === 'position' && text === 'relative'),
    )
    .map(([name, text]) => `${name}:${text}`)
    .join(';')
}

// The site's own pictures. A picture from anywhere else would show the reader
// something nobody checked, and tell its owner who opened the page and from where.
export function safeImage(src) {
  const path = String(src || '')
  return /^\/(?:images|trials)\/[\w./~-]+$/.test(path) && !path.includes('..') && !path.includes('//') ? path : ''
}

// A page of this site, or one of the sites students may share.
export function safeLink(href) {
  const text = String(href || '')
  if (/^\/(?![/\\])[\w./~?=&#%-]*$/.test(text)) return text
  if (!/^https:\/\//i.test(text)) return ''
  try {
    const url = new URL(text)
    const known = ALLOWED_SITES.some((site) => url.hostname === site || url.hostname.endsWith(`.${site}`))
    return known && !url.username && !url.password && !url.port ? url.href : ''
  } catch {
    return ''
  }
}

function cleanProperties(tag, properties = {}, depth) {
  const kept = {}
  for (const [name, value] of Object.entries(properties)) {
    const key = name.toLowerCase()
    if (key === 'classname') {
      const names = (Array.isArray(value) ? value : String(value).split(/\s+/)).filter((item) => CLASSES.has(item) || /^language-(?:tree|chart)$/.test(item))
      if (names.length) kept.className = names
    } else if (key === 'style') {
      const style = safeStyle(value)
      if (style) kept.style = style
    } else if (key === 'datamdcontent' || key === 'data-md-content') {
      // Markdown inside \note{...}: it is read again, and comes back through here.
      if (tag === 'div' && depth < 40) kept[name] = value
    } else if (PLAIN.has(key) && ['string', 'number', 'boolean'].includes(typeof value) && !/url\(|javascript:/i.test(String(value))) {
      kept[name] = value
    }
  }
  return kept
}

function cleanChildren(node, depth) {
  return (node.children || []).flatMap((child) => {
    if (child.type === 'text') return [child]
    // Comments, doctypes and raw leftovers.
    if (child.type !== 'element') return []
    const tag = String(child.tagName).toLowerCase()
    if (DROP.has(tag) || depth > 60) return []
    const children = cleanChildren(child, depth + 1)
    if (!TAGS.has(tag)) return children
    const properties = cleanProperties(tag, child.properties, depth)
    if (tag === 'img') {
      const src = safeImage(child.properties?.src)
      return src ? [{ ...child, properties: { ...properties, src }, children: [] }] : []
    }
    if (tag === 'a') {
      const href = safeLink(child.properties?.href)
      return href ? [{ ...child, properties: { ...properties, href }, children }] : children
    }
    return [{ ...child, properties, children }]
  })
}

// The rehype plugin. It has to be the last one, after raw HTML has been parsed.
export const keepSafe = () => (tree) => {
  tree.children = cleanChildren(tree, 0)
}
