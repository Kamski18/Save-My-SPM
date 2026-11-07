// One-off: rewrite Form 4 chemistry notes (src/content/notes/chemistry-t4) so
// chemical formulas and equations use mhchem. Mirrors the conventions already
// applied to the Form 5 notes: $...$ inline, braced sub/superscripts, `->`,
// `<=>` for equilibrium, state symbols and hydrate dots left as they read.
import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { join } from 'path'

const DIR = process.argv[2] || 'src/content/notes/chemistry-t4'

const ELEMENTS = `H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr
Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu
Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr
Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og`.split(/\s+/)

const EL_RE = new RegExp(`^(?:${[...ELEMENTS].sort((a, b) => b.length - a.length).join('|')})`)

const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', 'ₓ': 'x' }
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' }

const isEl = (ch) => /[A-Za-z0-9₀-₉⁰-⁹⁺⁻·.()[\]]/.test(ch)

// Parse one token (a formula, ion, or `e-`) into an mhchem body.
// Returns { body, parts, hasSub, hasCharge, hasGroup } or null.
function parseToken(src) {
  let i = 0
  const st = { parts: 0, hasSub: false, hasCharge: false, hasGroup: false }

  const subs = () => {
    let s = ''
    while (SUB[src[i]] !== undefined) { s += SUB[src[i++]]; st.hasSub = true }
    return s
  }
  const sups = () => {
    let s = ''
    while (SUP[src[i]] !== undefined) { s += SUP[src[i++]]; st.hasCharge = true }
    return s
  }
  const group = () => {
    const open = src[i]
    const close = open === '(' ? ')' : ']'
    const save = { ...st, i }
    const partsBefore = st.parts
    i++
    const inner = seq(false)
    if (inner === null || src[i] !== close) { Object.assign(st, save); i = save.i; return null }
    i++
    st.hasGroup = true
    // An oxidation state such as iron(II) is read by the parser, but it must
    // not make a bare element look like a formula worth wrapping.
    if (/^(?:I{1,3}|IV|V|VI{0,3})$/.test(inner)) st.parts = partsBefore
    return `(${inner})`
  }
  const unit = (coeff) => {
    let lead = ''
    if (coeff) while (/[0-9]/.test(src[i] || '')) lead += src[i++]
    let out = ''
    if (src[i] === '(' || src[i] === '[') {
      const g = group()
      if (g === null) return null
      out = g
    } else {
      const m = EL_RE.exec(src.slice(i))
      if (!m) return null
      out = m[0]
      i += m[0].length
      st.parts++
    }
    const sub = subs()
    if (sub) out += `_{${sub}}`
    const sup = sups()
    if (sup) out += `^{${sup}}`
    return lead + out
  }
  function seq(coeff) {
    let out = unit(coeff)
    if (out === null) return null
    for (;;) {
      if (src[i] === '·' || src[i] === '.') {
        i++
        const next = unit(true)
        if (next === null) return null
        out += `.${next}`
      } else if (/[A-Z]/.test(src[i] || '')) {
        // Another element in the same formula, e.g. NaCl, CaCO3, 2KI.
        const next = unit(false)
        if (next === null) return null
        out += next
      } else if (src[i] === '(' || src[i] === '[') {
        // A group directly after an element, e.g. Pb(NO3)2. A state symbol
        // like (l) fails here and is handled by the caller instead.
        const save = { ...st, i }
        const g = group()
        if (g === null) { Object.assign(st, save); i = save.i; break }
        const sub = subs()
        out += g + (sub ? `_{${sub}}` : '')
        const sup = sups()
        if (sup) out += `^{${sup}}`
      } else break
    }
    return out
  }

  // Electrons: e- / e⁻
  if (src[0] === 'e') {
    i = 1
    const sup = sups()
    if (sup && i === src.length) return { body: `e^{${sup}}`, parts: 1, hasCharge: true }
    return null
  }

  let body = seq(true)
  if (body === null) return null
  // Physical state at the end, e.g. H2O(l) or NaCl(aq).
  const state = /^\((s|l|g|aq)\)/.exec(src.slice(i))
  if (state) { body += state[0]; i += state[0].length }
  if (i !== src.length) return null
  return { body, ...st }
}

// Strip punctuation that belongs to the sentence, not the formula, and note
// parentheses that close prose rather than a formula group.
function peel(tok) {
  let lead = ''
  let tail = ''
  for (;;) {
    if (/[.,;:?!]/.test(tok.slice(-1))) { tail = tok.slice(-1) + tail; tok = tok.slice(0, -1); continue }
    if (tok.endsWith(')') && (tok.match(/\)/g) || []).length > (tok.match(/\(/g) || []).length) {
      tail = tok.slice(-1) + tail; tok = tok.slice(0, -1); continue
    }
    if (tok.startsWith('(') && (tok.match(/\(/g) || []).length > (tok.match(/\)/g) || []).length) {
      lead += '('; tok = tok.slice(1); continue
    }
    break
  }
  return { lead, tok, tail }
}

const isArrow = (tok) => /^(?:→|⇌|->|<=>)(?:\([^)]*\))?$/.test(tok)
function arrowBody(tok) {
  const ann = /\(([^)]*)\)/.exec(tok)?.[1]
  const base = tok.startsWith('⇌') || tok.startsWith('<=>') ? '<=>' : '->'
  if (!ann) return base
  const text = ann.trim() === 'Δ' ? '\\Delta' : ann.trim()
  return `${base}[${text}]`
}

// Abbreviations that happen to spell element symbols (SI units, bahan pengukuh,
// UV light, YBCO), Roman numerals and volume/molarity variables are not formulas.
function qualifies(parsed) {
  const bare = parsed.body.replace(/^\((.*)\)$/, '$1')
  if (/^(?:SI|BP|UV|YBCO|[A-Z]{3,}|I{2,3}|IV|VI{0,3}|[VM]_\{\w+\})$/.test(bare)) return false
  return parsed.parts >= 2 || parsed.hasSub || parsed.hasCharge
}

// Convert one piece of plain prose (no bold markers, no table pipes).
function convertPiece(text) {
  // split() yields an empty piece between adjacent separators (space then +);
  // dropping them is lossless because they carry no characters.
  const parts = text.split(/(\s+|\+)/).filter((piece) => piece !== '')
  const out = []
  let i = 0

  const tokenAt = (k) => {
    const raw = parts[k]
    if (raw === undefined || /^\s+$/.test(raw) || raw === '+') return null
    const { lead, tok, tail } = peel(raw)
    if (!tok) return null
    const parsed = isArrow(tok) ? null : parseToken(tok)
    return { raw, lead, tok, tail, parsed }
  }

  while (i < parts.length) {
    // Equations: a run of formulas and `+` around one or more arrows. A token
    // with attached sentence punctuation ends the run, so `;`, `)` and `,` stay
    // outside the maths instead of being swallowed.
    const first = tokenAt(i)
    if (first && first.parsed && !first.tail) {
      let j = i
      let lastFormulaPart = -1
      let lastArrowPart = -1
      let tail = ''
      const bodies = []
      while (j < parts.length) {
        const raw = parts[j]
        if (/^\s+$/.test(raw) || raw === '+') {
          bodies.push(raw === '+' ? '+' : null)
          j++
          continue
        }
        const t = tokenAt(j)
        if (!t) break
        if (isArrow(t.tok)) {
          if (t.lead || t.tail) break
          bodies.push(arrowBody(t.tok))
          lastArrowPart = j
          j++
          continue
        }
        if (!t.parsed) break
        bodies.push(t.parsed.body)
        lastFormulaPart = j
        // The run's first token may carry an opening bracket, which is printed
        // before the maths; any other attached punctuation ends the run.
        if (t.tail || (j !== i && t.lead)) {
          tail = t.lead + t.tail
          j++
          break
        }
        j++
      }
      // A run only counts when it ends on a formula that comes after the arrow;
      // a dangling arrow must stay as text.
      const trimmed = bodies.slice(0, lastFormulaPart - i + 1).filter((b) => b !== null)
      const body = trimmed.join(' ')
      if (
        lastArrowPart >= 0 &&
        lastFormulaPart > lastArrowPart &&
        body &&
        !/^(?:->|<=>|\+)/.test(body) &&
        !/(?:->|<=>|\+)$/.test(body)
      ) {
        out.push(first.lead + '$\\ce{' + body + '}$' + tail)
        i = lastFormulaPart + 1
        continue
      }
    }
    if (/^\s+$/.test(parts[i]) || parts[i] === '+') { out.push(parts[i]); i++; continue }
    const t = tokenAt(i)
    if (t && t.parsed && qualifies(t.parsed)) {
      out.push(t.lead + '$\\ce{' + t.parsed.body + '}$' + t.tail)
    } else {
      out.push(parts[i])
    }
    i++
  }
  return out.join('')
}

function convertLine(line) {
  // Never touch link targets or inline code; bold/italic markers are handled by
  // splitting so a wrapped equation cannot swallow them.
  return line
    .split(/(`[^`]*`|\*\*|__|\[[^\]]*\]\([^)]*\))/)
    .map((chunk, index) => (index % 2 === 1 ? chunk : chunk.split(/(\|)/).map(convertPiece).join('')))
    .join('')
}

const files = readdirSync(DIR).filter((name) => name.endsWith('.md'))
let changed = 0
const skipped = []

for (const name of files) {
  const path = join(DIR, name)
  const text = readFileSync(path, 'utf8')
  const nl = text.includes('\r\n') ? '\r\n' : '\n'
  const lines = text.split(/\r?\n/)
  const next = lines.map((line, n) => {
    const converted = convertLine(line)
    if (converted !== line) changed++
    if (converted.includes('→') || converted.includes('⇌')) skipped.push(`${name}:${n + 1}: ${converted.slice(0, 160)}`)
    return converted
  })
  const out = next.join(nl)
  if (out !== text) writeFileSync(path, out)
}

console.log(`converted ${changed} line(s) in ${files.length} file(s)`)
console.log(`\n${skipped.length} line(s) still contain a bare arrow:`)
for (const line of skipped) console.log(line)
