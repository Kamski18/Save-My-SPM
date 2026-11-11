// One-off: wrap the plain ASCII formulas and equations in chemistry practice
// explanations with mhchem, mirroring tools/mhchem-notes.mjs. mhchem already
// reads `H2O`, `Al3+`, `->` and `(aq)` as written, so the strings only need
// wrapping: `Zn + 2AgNO3 -> Zn(NO3)2 + 2Ag` becomes `$\ce{Zn + 2AgNO3 -> ...}$`.
// Run with `--dry` to print every rewrite without touching the files.
import { readFileSync, writeFileSync } from 'fs'

const DRY = process.argv.includes('--dry')
const FILES = ['src/content/chemistry-form-4.json', 'src/content/chemistry-form-5.json']

const ELEMENTS = new Set(
  `H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr
Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu
Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr
Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og`.split(/\s+/),
)

// Abbreviations that decompose into element symbols but are not formulas.
const NOT_FORMULAS = new Set(['SI', 'BP', 'UV', 'IV', 'PT', 'SPM', 'CSDS', 'DNA', 'RNA', 'NMR', 'MRI'])

const isDigit = (c) => c !== undefined && c >= '0' && c <= '9'

function matchElement(s, i) {
  const two = s.slice(i, i + 2)
  if (/^[A-Z][a-z]$/.test(two) && ELEMENTS.has(two)) return two
  const one = s.slice(i, i + 1)
  if (/^[A-Z]$/.test(one) && ELEMENTS.has(one)) return one
  return null
}

// Parse one formula token (`H2O`, `Al3+`, `Zn(NO3)2`, `CuSO4.5H2O`, `H+(aq)`).
// Returns { parts, digits, charge } or null when the token is not chemistry.
function parseFormula(token) {
  let i = 0
  const st = { parts: 0, digits: 0, charge: false }

  function subs() {
    const start = i
    while (isDigit(token[i])) i++
    if (i > start) st.digits++
  }

  function unit(coeff) {
    if (coeff) while (isDigit(token[i])) i++
    if (token[i] === '(' || token[i] === '[') {
      // A physical state belongs to the formula, not to a group.
      const state = /^\((s|l|g|aq)\)/.exec(token.slice(i))
      if (state) {
        i += state[0].length
        return true
      }
      const close = token[i] === '(' ? ')' : ']'
      i++
      if (!seq(false, close)) return false
      if (token[i] !== close) return false
      i++
      subs()
      if (token[i] === '+' || token[i] === '-') {
        st.charge = true
        i++
      }
      return true
    }
    if (token[i] === 'e' && (token[i + 1] === '+' || token[i + 1] === '-')) {
      i += 2
      st.parts++
      st.charge = true
      return true
    }
    const el = matchElement(token, i)
    if (!el) return false
    i += el.length
    st.parts++
    subs()
    if (token[i] === '^') {
      i++
      while (isDigit(token[i]) || token[i] === '+' || token[i] === '-') i++
      st.charge = true
    }
    if (token[i] === '+' || token[i] === '-') {
      st.charge = true
      i++
    }
    return true
  }

  function seq(coeff, close) {
    if (!unit(coeff)) return false
    for (;;) {
      const c = token[i]
      if (c === undefined || (close && c === close)) return true
      if (c === '.' || c === '·') {
        i++
        if (!unit(true)) return false
      } else if (/[A-Z]/.test(c) || c === '(' || c === '[') {
        if (!unit(false)) return false
      } else if (c === 'x' || c === 'n') {
        // Unknown subscript in a general formula, e.g. NOx.
        i++
        st.digits++
      } else return false
    }
  }

  if (!seq(true)) return null
  if (i !== token.length) return null
  return st
}

const isArrow = (token) => /^(?:->|→|⇌|<=>)$/.test(token)
const isCharge = (token) => /^\d*[+-]$/.test(token)

// A lone element symbol is chemistry only inside an equation; standing alone in
// prose (`Cu`, `Ag`) it stays text.
const parses = (token) => !NOT_FORMULAS.has(token) && parseFormula(token) !== null
const isFormula = (token) => {
  const st = parseFormula(token)
  return !!st && !NOT_FORMULAS.has(token) && (st.parts >= 2 || st.digits > 0 || st.charge)
}

// Punctuation belongs to the sentence, not the formula.
const TAIL = '.,;:!?)]}' + '*_"'
const LEAD = '([{' + '*_"'

function peel(raw) {
  let lead = ''
  let tail = ''
  let tok = raw
  for (;;) {
    const last = tok[tok.length - 1]
    if (tok && TAIL.includes(last)) {
      // Keep a bracket that closes a group the token opened, e.g. Zn(NO3)2.
      if (/[)\]]/.test(last) && (tok.match(/\(/g) || []).length >= (tok.match(/\)/g) || []).length) break
      tail = last + tail
      tok = tok.slice(0, -1)
      continue
    }
    if (tok && LEAD.includes(tok[0])) {
      lead += tok[0]
      tok = tok.slice(1)
      continue
    }
    break
  }
  return { lead, tok, tail }
}

// Convert one piece of prose (no code spans, links or table pipes).
function convertPiece(text) {
  const pieces = text.split(/(\s+)/).filter((piece) => piece !== '')
  const out = []
  let i = 0

  const spaceOrPlus = (piece) => /^\s+$/.test(piece) || piece === '+'

  while (i < pieces.length) {
    if (spaceOrPlus(pieces[i])) {
      out.push(pieces[i])
      i++
      continue
    }

    const first = peel(pieces[i])
    if (first.tok && !first.tail && (parses(first.tok) || isArrow(first.tok))) {
      // Equation: formulas joined by `+` around at least one arrow.
      const body = []
      let lastArrow = -1
      let lastFormula = -1
      let tail = ''
      let end = i
      let j = i
      while (j < pieces.length) {
        const piece = pieces[j]
        if (/^\s+$/.test(piece)) {
          j++
          continue
        }
        if (piece === '+') {
          body.push('+')
          end = j
          j++
          continue
        }
        const t = peel(piece)
        if (isArrow(t.tok) && !t.lead && !t.tail) {
          body.push(t.tok)
          lastArrow = body.length - 1
          end = j
          j++
          continue
        }
        // A charge written apart from its ion: `SO4 2-`.
        if (isCharge(t.tok) && lastFormula === body.length - 1) {
          body[lastFormula] += '^' + t.tok
          end = j
          j++
          continue
        }
        if (!parses(t.tok)) break
        body.push(t.tok)
        lastFormula = body.length - 1
        end = j
        j++
        if (t.tail) {
          tail = t.tail
          break
        }
      }
      if (lastArrow >= 0 && lastFormula > lastArrow && !/^(?:\+|->)$/.test(body[0])) {
        out.push(first.lead + '$\\ce{' + body.join(' ') + '}$' + tail)
        i = end + 1
        continue
      }
    }

    const t = peel(pieces[i])
    if (isFormula(t.tok)) {
      out.push(t.lead + '$\\ce{' + t.tok + '}$' + t.tail)
    } else {
      out.push(pieces[i])
    }
    i++
  }
  return out.join('')
}

function convert(text) {
  // Already math, or already mhchem: leave it to the author.
  if (text.includes('$') || text.includes('\\ce')) return text
  return text
    .split(/(`[^`]*`|\[[^\]]*\]\([^)]*\))/)
    .map((chunk, index) => (index % 2 === 1 ? chunk : chunk.split(/(\|)/).map(convertPiece).join('')))
    .join('')
}

// Self-check: `node tools/mhchem-explanations.mjs --test`
if (process.argv.includes('--test')) {
  const cases = [
    ['Al2O3.', '$\\ce{Al2O3}$.',],
    ['Zn + 2AgNO3 -> Zn(NO3)2 + 2Ag.', '$\\ce{Zn + 2AgNO3 -> Zn(NO3)2 + 2Ag}$.',],
    ['H+(aq) + OH-(aq) -> H2O(l).', '$\\ce{H+(aq) + OH-(aq) -> H2O(l)}$.',],
    ['Al3+ and F-; AlF3.', '$\\ce{Al3+}$ and $\\ce{F-}$; $\\ce{AlF3}$.',],
    ['Mix BaCl2; Ba2+ + SO4 2- -> BaSO4.', 'Mix $\\ce{BaCl2}$; $\\ce{Ba2+ + SO4^2- -> BaSO4}$.',],
    ['Basic -> amphoteric -> acidic.', 'Basic -> amphoteric -> acidic.',],
    ['KSCN gives a blood-red solution (or K4Fe(CN)6 gives a dark blue precipitate).', '$\\ce{KSCN}$ gives a blood-red solution (or $\\ce{K4Fe(CN)6}$ gives a dark blue precipitate).',],
    ['CSDS is the Chemical Safety Data Sheet.', 'CSDS is the Chemical Safety Data Sheet.',],
    ['STP: 0 C and 1 atm.', 'STP: 0 C and 1 atm.',],
  ]
  let failed = 0
  for (const [input, expected] of cases) {
    const got = convert(input)
    if (got !== expected) {
      failed++
      console.log('FAIL', JSON.stringify(input), '\n  got     ', JSON.stringify(got), '\n  expected', JSON.stringify(expected))
    }
  }
  console.log(failed ? `${failed} failing case(s)` : 'all cases pass')
  process.exit(failed ? 1 : 0)
}

let changed = 0
for (const file of FILES) {
  const raw = readFileSync(file, 'utf8')
  const data = JSON.parse(raw)
  for (const chapter of data.chapters || []) {
    for (const question of chapter.questions || []) {
      if (typeof question.a !== 'string') continue
      const next = convert(question.a)
      if (next === question.a) continue
      changed++
      console.log(`${chapter.slug}\n  - ${question.a}\n  + ${next}`)
      question.a = next
    }
  }
  const output = JSON.stringify(data, null, 2) + (raw.endsWith('\n') ? '\n' : '')
  if (!DRY) writeFileSync(file, output)
}

console.log(`\n${changed} explanation(s) ${DRY ? 'would change' : 'changed'}`)
