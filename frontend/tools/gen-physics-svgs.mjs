// Regenerates the physics note diagrams: topics 1.1–1.3 (26 files, the older
// 1-2-N-cropped.svg set) plus one or two `ph-<topic>-<n>.svg` diagrams for every
// other chapter, 1.4 through 7.3.
// Style contract follows the installed `tikz-physics-diagrams` skill
// (.agents/skills/tikz-physics-diagrams/SKILL.md), ported from TikZ to SVG
// because this machine has no LaTeX toolchain:
//   - force/weight/tension/reaction vectors: magenta, stealth arrowheads
//   - construction lines, angle arcs, right-angle markers: cyan (dashed construction)
//   - block fills: cyan!20; inclined wedge: green!25
//   - ground: solid thick line over a gray!30→gray!10 shaded band
//   - all labels upright black; math variables italic, plain words upright
//   - light slate card frame from the site theme; dark theme auto-inverts
//     `img[src$=".svg"]`, and magenta/cyan/green hues survive that filter
//   - references in notes keep the same file names; run: node tools/gen-physics-svgs.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, '..', 'public', 'images')

// LaTeX fonts (Latin Modern = Computer Modern derivatives, the standard TeX
// fonts). Labels are emitted as real glyph outlines, so the SVGs carry the
// LaTeX look with no font dependency at render time.
const loadFont = (f) => {
  const buf = readFileSync(join(HERE, 'fonts', f))
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}
const fReg = loadFont('lmroman10-regular.otf')   // \text{...} upright
const fIt = loadFont('lmroman10-italic.otf')     // math variables, italic
const fMath = loadFont('latinmodern-math.otf')   // Greek math italic (θ, α, …)

// Greek in math mode comes from Latin Modern Math's italic block
// Greek letters are drawn from the math font (latinmodern-math), which carries
// them at their Unicode positions; the italic roman OTF used for plain variables
// has none of them. ε maps to U+03B5, the same glyph \eqm() falls back to.
const GREEK = { θ: '\u{1D703}', α: '\u{1D6FC}', β: '\u{1D6FD}', γ: '\u{1D6FE}', φ: '\u{1D711}', λ: '\u{1D706}', µ: '\u{1D707}', μ: '\u{1D707}', ε: '\u{03B5}' }
const asMath = (s) => [...s].map((ch) => GREEK[ch] || ch).join('')
const hasGreek = (s) => [...s].some((ch) => GREEK[ch])

// opentype emits NaN control points for a few glyphs of the Latin Modern OTFs;
// Chrome aborts the rest of a path at the first NaN, which silently truncated
// long labels. Substitute the last valid point instead of the NaN.
const pathData = (p, prec = 2) => {
  const r = (v, fallback) => (Number.isFinite(v) ? +v.toFixed(prec) : fallback)
  let d = ''
  let cx = 0, cy = 0
  for (const c of p.commands) {
    if (c.type === 'M' || c.type === 'L') {
      cx = r(c.x, cx); cy = r(c.y, cy)
      d += `${c.type}${cx} ${cy}`
    } else if (c.type === 'C') {
      const x1 = r(c.x1, cx), y1 = r(c.y1, cy), x2 = r(c.x2, cx), y2 = r(c.y2, cy)
      cx = r(c.x, cx); cy = r(c.y, cy)
      d += `C${x1} ${y1} ${x2} ${y2} ${cx} ${cy}`
    } else if (c.type === 'Q') {
      const x1 = r(c.x1, cx), y1 = r(c.y1, cy)
      cx = r(c.x, cx); cy = r(c.y, cy)
      d += `Q${x1} ${y1} ${cx} ${cy}`
    } else if (c.type === 'Z') {
      d += 'Z'
    }
  }
  return d
}
const glyphPath = (text, x, y, size, font, c = '#0f172a') =>
  `<path d="${pathData(font.getPath(text, x, y, size, { kerning: true }))}" fill="${c}"/>`
const textWidth = (text, size, font) => font.getAdvanceWidth(text, size, { kerning: true })

const INK = '#0f172a'      // labels
const LINE = '#334155'     // geometry (axes, wedge outline, force bodies for non-vector art)
const MAG = '#c026d3'      // force vectors (skill: magenta)
const CY = '#0891b2'       // construction lines / angle arcs (skill: cyan)
const BLK = '#ccffff'      // object fill (skill: cyan!20)
const WOOD = '#e5b8a6'     // wooden block fill (skill example: brown!40)
const WEDGE = '#bfffbf'    // inclined-plane wedge fill (skill: green!25)
const G1 = '#bfbfbf'       // ground shimmer top (gray!30)
const G2 = '#e5e5e5'       // ground shimmer bottom (gray!10)
const CARD = '#f8fafc'
const BORDER = '#e2e8f0'

const defs = `<defs>
<marker id="m-m" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" refX="7.8" refY="3.9" orient="auto-start-reverse"><path d="M0.8,0 L8.2,3.9 L0.8,7.8 L3.4,3.9 Z" fill="${MAG}"/></marker>
<marker id="m-g" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" refX="7.8" refY="3.9" orient="auto-start-reverse"><path d="M0.8,0 L8.2,3.9 L0.8,7.8 L3.4,3.9 Z" fill="${LINE}"/></marker>
<marker id="m-f" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" refX="7.8" refY="3.9" orient="auto-start-reverse"><path d="M0.8,0 L8.2,3.9 L0.8,7.8 L3.4,3.9 Z" fill="#94a3b8"/></marker>
<marker id="m-c" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.7,0 L7.2,3.5 L0.7,7 L2.9,3.5 Z" fill="${CY}"/></marker>
<linearGradient id="g-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G1}"/><stop offset="1" stop-color="${G2}"/></linearGradient>
</defs>`

function svg(name, w, h, body) {
  writeFileSync(join(OUT, name), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none">${defs}
<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="16" fill="${CARD}" stroke="${BORDER}" stroke-width="2"/>
${body}
</svg>
`)
}

// force vector: magenta with a stealth arrowhead
const A = (x1, y1, x2, y2, c = MAG, w = 1, marker = 'm-m') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-end="url(#${c === LINE && marker === 'm-m' ? 'm-g' : marker})"/>`
const L = (x1, y1, x2, y2, c = LINE, sw = 0.8, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${INK}"/>`

// math symbol with optional subscript, typeset with LaTeX glyphs: $F_{x}$
// main symbol italic; subscript italic for variables (F_x) or upright for
// \text-style subscripts (F_{\text{R}}). Anchor applies to the whole cluster.
const sym = (main, sub = '', x, y, { c = INK, s = 22, anchor = 'middle', subUpright = false } = {}) => {
  const mFont = hasGreek(main) ? fMath : fIt
  const mTxt = hasGreek(main) ? asMath(main) : main
  const sFont = subUpright ? fReg : fIt
  const subSize = s * 0.72
  const subDy = s * 0.28
  const mW = textWidth(mTxt, s, mFont)
  const sW = sub ? textWidth(sub, subSize, sFont) : 0
  const total = mW + sW
  const x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  return glyphPath(mTxt, x0, y, s, mFont, c) + (sub ? glyphPath(sub, x0 + mW, y + subDy, subSize, sFont, c) : '')
}
// upright label (magnitudes, units, angle values) — \text{} in LaTeX = upright roman
const num = (t, x, y, { c = INK, s = 20, anchor = 'middle' } = {}) => {
  const w = textWidth(t, s, fReg)
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return glyphPath(t, x0, y, s, fReg, c)
}
// inline equation "F = 10 N" (italic variable, upright remainder), end-anchored
const eqF = (x, y, s = 22) => {
  const mw = textWidth('F', s, fIt)
  const rest = ' = 10 N'
  const x0 = x - (mw + textWidth(rest, s, fReg))
  return glyphPath('F', x0, y, s, fIt, INK) + glyphPath(rest, x0 + mw, y, s, fReg, INK)
}

const block = (x, y, w, h, c = LINE, sw = 0.9, fill = BLK) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c}" stroke-width="${sw}" rx="3"/>`

// right-angle marker whose corner sits at (cx,cy), opening towards (+ux,+uy screen)
const ram = (cx, cy, sx, sy, s = 9) =>
  `<path d="M ${cx + Math.sign(sx) * s},${cy} L ${cx + Math.sign(sx) * s},${cy + Math.sign(sy) * s} L ${cx},${cy + Math.sign(sy) * s}" stroke="${CY}" stroke-width="0.7" fill="none" stroke-linejoin="miter"/>`

// arc between two maths angles in degrees (CCW, y up)
const arc = (cx, cy, r, a1, a2, c = CY) => {
  const rad = (a) => (a * Math.PI) / 180
  const p = (a) => [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))]
  const [x1, y1] = p(a1)
  const [x2, y2] = p(a2)
  const large = Math.abs(a2 - a1) > 180 ? 1 : 0
  const sweep = a2 > a1 ? 1 : 0 // y-flip: increasing maths angle = clockwise on screen
  return `<path d="M ${x1.toFixed(1)},${y1.toFixed(1)} A ${r} ${r} 0 ${large} ${sweep} ${x2.toFixed(1)},${y2.toFixed(1)}" stroke="${c}" stroke-width="0.7" stroke-linecap="round"/>`
}

// ground: thick surface line over a shaded band (skill: no hatch ticks)
const ground = (x1, x2, y, band = 12) =>
  `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="${band}" fill="url(#g-shade)"/>` +
  L(x1, y, x2, y, LINE, 0.9)

// filled inclined wedge (skill: green!25) with a thick hypotenuse
const wedge = (x1, y1, x2, y2, x3, y3) =>
  `<path d="M ${x1},${y1} L ${x2},${y2} L ${x3},${y3} Z" fill="${WEDGE}" stroke="${LINE}" stroke-width="0.9" stroke-linejoin="round"/>`

/* ------------- primitives shared by the topic 2–7 diagrams ------------- */

// small upright annotation (wavelengths, "lower pressure", 760 mm, …)
const lbl = (t, x, y, { c = INK, s = 16, anchor = 'middle' } = {}) => num(t, x, y, { c, s, anchor })

const poly = (pts, c = LINE, sw = 0.9, fill = 'none', dashArr = '') =>
  `<path d="M ${pts.map((p) => p.join(',')).join(' L ')}" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dashArr ? ` stroke-dasharray="${dashArr}"` : ''}/>`

const dashed = (x1, y1, x2, y2, c = CY, sw = 0.7) => L(x1, y1, x2, y2, c, sw, '7 5')

// double-headed dimension line with the value written beside it
const dim = (x1, y1, x2, y2, label, { c = CY, s = 16, dx = 8, dy = 4, anchor = 'start' } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="0.7" marker-start="url(#m-c)" marker-end="url(#m-c)"/>` +
  (label ? lbl(label, Math.max(x1, x2) + dx, (y1 + y2) / 2 + dy, { s, anchor }) : '')

// coil spring hanging from (x, y1) down to (x, y2)
const spring = (x, y1, y2, r = 11, turns = 7) => {
  const q = (y2 - y1) / turns
  let d = `M ${x},${y1}`
  for (let i = 0; i < turns; i++) {
    const y = y1 + q * i
    d += ` C ${x + r * 2},${y + q * 0.15} ${x - r * 2},${y + q * 0.35} ${x},${y + q * 0.5}`
    d += ` C ${x + r * 2},${y + q * 0.65} ${x - r * 2},${y + q * 0.85} ${x},${y + q}`
  }
  return `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="0.9" stroke-linecap="round"/>`
}

// smooth curve through points (Catmull-Rom → cubic beziers)
const smooth = (pts, c = LINE, sw = 1) => {
  const p = [pts[0], ...pts, pts[pts.length - 1]]
  let d = `M ${p[1][0]},${p[1][1]}`
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1], [x3, y3] = p[i + 2]
    d += ` C ${(x1 + (x2 - x0) / 6).toFixed(1)},${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)},${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2},${y2}`
  }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`
}

// circuit symbols -------------------------------------------------------
const wirePath = (pts) => poly(pts, LINE, 1.1)
// horizontal cell: long plate = positive terminal (right unless plusLeft)
const cellH = (x, y, { gap = 8, plusLeft = false } = {}) => {
  const long = plusLeft ? x - gap : x + gap
  const short = plusLeft ? x + gap : x - gap
  return L(short, y - 8, short, y + 8, LINE, 2.4) + L(long, y - 13, long, y + 13, LINE, 1.1)
}
const resistor = (x, y, w = 34, h = 13) => block(x - w / 2, y - h / 2, w, h, LINE, 1.1, '#ffffff')
const lamp = (x, y, r = 11) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${LINE}" stroke-width="1.1"/>` +
  L(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, LINE, 0.9) + L(x + r * 0.7, y - r * 0.7, x - r * 0.7, y + r * 0.7, LINE, 0.9)
const meter = (x, y, letter, r = 12) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${LINE}" stroke-width="1.1"/>` +
  lbl(letter, x, y + 5.5, { s: 16 })
const switchSym = (x, y, closed = true) =>
  `<circle cx="${x - 12}" cy="${y}" r="2" fill="${INK}"/><circle cx="${x + 12}" cy="${y}" r="2" fill="${INK}"/>` +
  (closed ? L(x - 12, y, x + 12, y, LINE, 1.1) : L(x - 12, y, x + 10, y - 16, LINE, 1.1))
// current arrow riding on a wire
const iArrow = (x1, y1, x2, y2, c = MAG) => A(x1, y1, x2, y2, c, 1.1)

// ⊙ current out of the page, ⊗ current into the page (conductor cross-sections)
const outOfPage = (x, y, r = 6) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${INK}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="1.8" fill="${INK}"/>`
const intoPage = (x, y, r = 3.4) =>
  L(x - r, y - r, x + r, y + r, INK, 1) + L(x + r, y - r, x - r, y + r, INK, 1)

// nuclide label: mass number as a small upright prefix, symbol italic (²³⁵U)
const nuclide = (mass, sym, x, y, { s = 20, c = INK, anchor = 'middle', charge = '' } = {}) => {
  const mSize = s * 0.62
  const cSize = s * 0.62
  const mw = textWidth(mass, mSize, fReg)
  const sw = textWidth(sym, s, fIt)
  const cw = charge ? textWidth(charge, cSize, fReg) : 0
  const total = mw + sw + cw
  const x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  return glyphPath(mass, x0, y - s * 0.42, mSize, fReg, c) +
    glyphPath(sym, x0 + mw, y, s, fIt, c) +
    (charge ? glyphPath(charge, x0 + mw + sw, y - s * 0.42, cSize, fReg, c) : '')
}

// whole-line maths annotation (italic vars, Greek available) — used where a
// formula contains a Greek letter that the upright text face does not carry
const eqm = (text, x, y, s = 15, c = INK, anchor = 'start') => {
  const w = textWidth(asMath(text), s, fMath)
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return glyphPath(asMath(text), x0, y, s, fMath, c)
}

// atom / particle blob
const particle = (x, y, r, fill = BLK, c = LINE) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="0.9"/>`

/* ============================ topic 1.1 ============================ */

// object with two equal, opposite forces → zero resultant
// both forces act at the body's centre of mass and point outward (FBD rule)
svg('zero-resultant.svg', 380, 118, `
${block(142, 34, 96, 44)}
${A(190, 56, 96, 56)}${A(190, 56, 284, 56)}
${dot(190, 56)}
${sym('F', 'A', 94, 100)}${sym('F', 'B', 240, 100)}
`)

// F_B larger than F_A → resultant towards the right
svg('to-right-cropped.svg', 420, 118, `
${block(150, 34, 96, 44)}
${A(198, 56, 98, 56)}${A(198, 56, 328, 56)}
${dot(198, 56)}
${sym('F', 'A', 118, 100)}${sym('F', 'B', 268, 100)}
`)

// F_A larger than F_B → resultant towards the left
svg('to-left-cropped.svg', 380, 118, `
${block(150, 34, 96, 44)}
${A(198, 56, 68, 56)}${A(198, 56, 298, 56)}
${dot(198, 56)}
${sym('F', 'A', 108, 100)}${sym('F', 'B', 252, 100)}
`)

// Situation 1 – both forces act in the same direction (6 N and 8 N example follows)
// both forces act from the body's centre line; lengths ∝ magnitude (6:8)
svg('same-direction-cropped.svg', 350, 130, `
${block(70, 38, 90, 46)}
${A(115, 52, 215, 52)}
${A(115, 74, 248, 74)}
${dot(115, 61)}
${num('6 N', 168, 44, { anchor: 'start' })}
${num('8 N', 186, 94, { anchor: 'start' })}
`)

// Situation 2 – opposite directions (8 N left wins over 6 N right, resultant to the left)
svg('situation-2-cropped.svg', 380, 128, `
${block(142, 40, 96, 44)}
${A(190, 62, 94, 62)}${A(190, 62, 262, 62)}
${dot(190, 62)}
${num('8 N', 92, 102)}
${num('6 N', 226, 102)}
`)

/* ---- perpendicular pair: base geometry, 16 px per newton, origin O ---- */

// Situation 3 – two perpendicular forces before construction
svg('situation-3-cropped.svg', 250, 210, `
${dot(40, 168)}
${sym('O', '', 24, 188, { s: 20 })}
${A(40, 168, 136, 168)}${A(40, 168, 40, 40)}
${num('6 N', 88, 198)}
${num('8 N', 46, 104, { anchor: 'start' })}
`)

// step 1 – complete the rectangle with dashed sides
svg('3-step1-cropped.svg', 250, 210, `
${dot(40, 168)}
${sym('O', '', 24, 188, { s: 20 })}
${A(40, 168, 136, 168)}${A(40, 168, 40, 40)}
${L(136, 168, 136, 40, CY, 0.7, '7 5')}
${L(40, 40, 136, 40, CY, 0.7, '7 5')}
${ram(40, 168, 18, -18)}
${num('6 N', 88, 198)}
${num('8 N', 46, 104, { anchor: 'start' })}
`)

// step 2 – draw the diagonal from the correct corner (O)
svg('3-step2-cropped.svg', 250, 210, `
${dot(40, 168)}
${sym('O', '', 24, 188, { s: 20 })}
${A(40, 168, 136, 168)}${A(40, 168, 40, 40)}
${L(136, 168, 136, 40, CY, 0.7, '7 5')}
${L(40, 40, 136, 40, CY, 0.7, '7 5')}
${A(40, 168, 136, 40)}
${num('6 N', 88, 198)}
${num('8 N', 46, 104, { anchor: 'start' })}
${sym('F', '', 104, 82, { s: 22 })}
`)

// step 3 – move the vertical line to the other side: complete the triangle
svg('3-step3-cropped.svg', 250, 210, `
${dot(40, 168)}
${sym('O', '', 24, 188, { s: 20 })}
${A(40, 168, 136, 168)}
${A(136, 168, 136, 40)}
${L(40, 168, 136, 40, MAG, 1, '9 6')}
${num('6 N', 88, 198)}
${num('8 N', 156, 104, { anchor: 'start' })}
${sym('F', '', 78, 92, { s: 22 })}
`)

// step 3b – magnitude found: label the resultant 10 N
svg('3-step31-cropped.svg', 250, 210, `
${dot(40, 168)}
${sym('O', '', 24, 188, { s: 20 })}
${A(40, 168, 136, 168)}
${A(136, 168, 136, 40)}
${A(40, 168, 136, 40)}
${num('6 N', 88, 198)}
${num('8 N', 156, 104, { anchor: 'start' })}
${eqF(92, 96)}
`)

// step 4 – angle between F and the vertical: tan θ = 6/8 → 36.9°
svg('step4-cropped.svg', 250, 222, `
${dot(40, 170)}
${sym('O', '', 24, 190, { s: 20 })}
${A(40, 170, 136, 170)}
${A(136, 170, 136, 42)}
${A(40, 170, 136, 42)}
${arc(136, 42, 30, -90, -126.87, CY)}
${sym('θ', '', 124, 84, { c: INK, s: 20 })}
${num('6 N', 88, 200)}
${num('8 N', 156, 106, { anchor: 'start' })}
${eqF(92, 98)}
`)

/* ---- situation 4: two forces not perpendicular ---- */
// s41 – the pair (F1 along the horizontal, F2 at angle α)
svg('s41-cropped.svg', 330, 190, `
${dot(40, 150)}
${sym('O', '', 24, 174, { s: 20 })}
${A(40, 150, 190, 150)}
${A(40, 150, 124, 50)}
${arc(40, 150, 32, 0, 49.8, CY)}
${sym('α', '', 88, 128, { c: INK, s: 20 })}
${sym('F', '1', 74, 96, { anchor: 'end' })}
${sym('F', '2', 116, 180)}
`)

// s42 – triangle method: move F2 so the two force lines connect head-to-tail
svg('s42-cropped.svg', 320, 220, `
${dot(36, 196)}
${sym('O', '', 20, 216, { s: 20 })}
${L(36, 196, 178, 196, CY, 0.7, '7 5')}
${A(36, 196, 126, 120)}
${A(126, 120, 268, 120)}
${sym('F', '1', 66, 152, { anchor: 'end' })}
${sym('F', '2', 197, 104)}
${sym('F', '2', 107, 214, { c: CY, s: 19 })}
`)

// s43 – completed triangle, the third side is the resultant F
svg('s43-cropped.svg', 320, 220, `
${dot(36, 196)}
${sym('O', '', 20, 216, { s: 20 })}
${A(36, 196, 126, 120)}
${A(126, 120, 268, 120)}
${A(36, 196, 268, 120)}
${sym('F', '', 150, 140)}
${sym('F', '1', 66, 152, { anchor: 'end' })}
${sym('F', '2', 197, 104)}
`)

// s44 – parallelogram method: complete the parallelogram with dashed sides
svg('s44-cropped.svg', 340, 214, `
${dot(36, 176)}
${sym('O', '', 20, 198, { s: 20 })}
${A(36, 176, 131, 102)}
${A(36, 176, 191, 176)}
${L(131, 102, 286, 102, CY, 0.7, '7 5')}
${L(191, 176, 286, 102, CY, 0.7, '7 5')}
${sym('F', '1', 66, 128, { anchor: 'end' })}
${sym('F', '2', 112, 202)}
`)

// s45 – diagonal of the parallelogram = resultant F; θ at O
svg('s45-cropped.svg', 340, 214, `
${dot(36, 176)}
${sym('O', '', 20, 198, { s: 20 })}
${A(36, 176, 131, 102)}
${A(36, 176, 191, 176)}
${L(131, 102, 286, 102, CY, 0.7, '7 5')}
${L(191, 176, 286, 102, CY, 0.7, '7 5')}
${A(36, 176, 286, 102)}
${arc(36, 176, 36, 0, 16.5, CY)}
${sym('θ', '', 92, 156, { c: INK, s: 20 })}
${sym('F', '', 158, 130)}
${sym('F', '1', 66, 128, { anchor: 'end' })}
${sym('F', '2', 112, 202)}
`)

// free body diagram of a block on a surface: R and W both from the centre of mass
svg('box-cropped.svg', 230, 216, `
${block(60, 76, 110, 56)}
${A(115, 104, 115, 200)}
${A(115, 104, 115, 8)}
${dot(115, 104)}
${sym('W', '', 128, 182, { anchor: 'start' })}
${sym('R', '', 128, 56, { anchor: 'start' })}
`)

// free body diagram of a rocket: thrust, weight, air resistance
svg('rocket-cropped.svg', 300, 224, `
<path d="M 96,22 L 117,56 L 117,96 L 134,120 L 58,120 L 75,96 L 75,56 Z" fill="${BLK}" stroke="${LINE}" stroke-width="0.9" stroke-linejoin="round"/>
${A(96, 88, 96, 14)}
${A(96, 88, 96, 186)}
${A(96, 88, 120, 148)}
${dot(96, 88)}
${sym('T', '', 108, 40, { anchor: 'start' })}
${sym('W', '', 78, 182, { anchor: 'end' })}
${sym('F', 'R', 128, 142, { anchor: 'start', subUpright: true })}
`)

/* ============================ topic 1.2 ============================ */

// concept: one force resolved into x and y components
svg('1-2-1-cropped.svg', 320, 258, `
${dot(36, 216)}
${A(36, 216, 296, 216, '#94a3b8', 0.8, 'm-f')}
${A(36, 216, 36, 32, '#94a3b8', 0.8, 'm-f')}
${A(36, 216, 174, 78, MAG, 1)}
${L(174, 78, 174, 216, CY, 0.7, '7 5')}
${L(174, 78, 36, 78, CY, 0.7, '7 5')}
${A(36, 216, 174, 216)}
${A(36, 216, 36, 78)}
${ram(36, 216, 18, -18)}
${sym('F', '', 96, 118, { anchor: 'end' })}
${sym('F', 'x', 104, 246)}
${sym('F', 'y', 32, 148, { anchor: 'end' })}
${sym('x', '', 256, 244, { s: 18 })}
${sym('y', '', 46, 44, { s: 18, anchor: 'start' })}
${arc(36, 216, 30, 0, 45, CY)}
${sym('θ', '', 78, 206, { c: INK, s: 20 })}
`)

// force F acting on a block at θ above the horizontal — F acts at the centre of mass
svg('1-2-2-cropped.svg', 350, 220, `
${ground(24, 326, 152)}
${block(70, 108, 90, 44)}
${dot(115, 130)}
${sym('O', '', 128, 150, { anchor: 'start', s: 20 })}
${L(115, 130, 322, 130, CY, 0.7, '7 5')}
${A(115, 130, 245, 52, MAG, 1)}
${arc(115, 130, 34, 0, 31, CY)}
${sym('θ', '', 160, 122, { c: INK, s: 20 })}
${sym('F', '', 196, 72, { s: 22 })}
`)

// resolution started: dashed construction lines completing the rectangle
svg('1-2-3-cropped.svg', 350, 220, `
${ground(24, 326, 152)}
${block(70, 108, 90, 44)}
${dot(115, 130)}
${sym('O', '', 128, 150, { anchor: 'start', s: 20 })}
${L(115, 130, 322, 130, CY, 0.7, '7 5')}
${A(115, 130, 245, 52, MAG, 1)}
${L(115, 52, 245, 52, CY, 0.7, '7 5')}
${L(245, 52, 245, 130, CY, 0.7, '7 5')}
${L(115, 52, 115, 130, CY, 0.7, '7 5')}
${ram(115, 130, 18, -18)}
${arc(115, 130, 34, 0, 31, CY)}
${sym('θ', '', 160, 122, { c: INK, s: 20 })}
${sym('F', '', 196, 72, { s: 22 })}
`)

// complete rectangle: components Fx and Fy shown (both from the same origin)
svg('1-2-4-cropped.svg', 350, 220, `
${ground(24, 326, 152)}
${block(70, 108, 90, 44)}
${dot(115, 130)}
${sym('O', '', 128, 150, { anchor: 'start', s: 20 })}
${A(115, 130, 245, 52, MAG, 1)}
${L(115, 52, 245, 52, CY, 0.7, '7 5')}
${L(245, 52, 245, 130, CY, 0.7, '7 5')}
${A(115, 130, 245, 130)}
${A(115, 130, 115, 52)}
${ram(115, 130, 18, -18)}
${arc(115, 130, 34, 0, 31, CY)}
${sym('θ', '', 160, 122, { c: INK, s: 20 })}
${sym('F', '', 196, 72, { s: 22 })}
${sym('F', 'x', 215, 148)}
${sym('F', 'y', 98, 96, { anchor: 'end' })}
`)

// example 1: wooden block pulled by T at 30° — brown wooden block with
// leader-line label; R up from the top, W down through the base, friction
// riding on the surface (skill examples 1–2)
svg('1-2-5-cropped.svg', 360, 230, `
${ground(20, 340, 166)}
${block(66, 118, 104, 48, LINE, 0.9, WOOD)}
${A(118, 142, 239, 72, MAG, 1)}
${A(118, 142, 118, 74)}
${A(118, 142, 118, 206)}
${A(118, 142, 26, 142)}
${dot(118, 142)}
${sym('T', '', 250, 78, { anchor: 'start', s: 22 })}
${sym('W', '', 118, 220)}
${sym('R', '', 104, 68, { anchor: 'end' })}
${sym('F', 'R', 44, 130, { s: 20, subUpright: true })}
${L(118, 142, 322, 142, CY, 0.7, '7 5')}
${arc(118, 142, 34, 0, 29.2, CY)}
${num('30°', 178, 134)}
`)

// example 2: block sliding down a smooth inclined plane (W and R)
// The incline angle and the block's seat are derived from the wedge outline
// itself: the block's bottom face lies on the hypotenuse and its centre is
// offset half its height along the surface normal, so it can never sink in.
const WEDGE_GEO = { ax: 40, ay: 194, bx: 226, by: 194, cx: 226, cy: 66 }
const inc = (() => {
  const { ax, ay, cx, cy } = WEDGE_GEO
  const dx = cx - ax
  const dy = cy - ay
  const len = Math.hypot(dx, dy)
  const ux = dx / len // up the slope
  const uy = dy / len
  const nx = uy // outward normal (away from the wedge body)
  const ny = -ux
  const th = (Math.atan2(-dy, dx) * 180) / Math.PI // ≈ 34.55°
  const s = Math.sin((th * Math.PI) / 180)
  const c = Math.cos((th * Math.PI) / 180)
  const r2 = (v) => +v.toFixed(2)
  const along = (t, k) => [r2(ax + ux * t + nx * k), r2(ay + uy * t + ny * k)]
  const HALF = 24
  const C = along(130, HALF) // block centre, resting on the slope
  const W_LEN = 68 // |W| in px, sharing one scale with its components
  return {
    th: r2(th),
    C,
    box: [r2(C[0] - HALF), r2(C[1] - HALF)],
    Rtip: [r2(C[0] + nx * 70), r2(C[1] + ny * 70)],
    Wtip: [C[0], r2(C[1] + W_LEN)],
    Wxtip: [r2(C[0] - W_LEN * s * c), r2(C[1] + W_LEN * s * s)], // W sinθ, down the slope
    Wytip: [r2(C[0] + W_LEN * c * s), r2(C[1] + W_LEN * c * c)], // W cosθ, into the slope
  }
})()
const slope = () =>
  `${wedge(WEDGE_GEO.ax, WEDGE_GEO.ay, WEDGE_GEO.bx, WEDGE_GEO.by, WEDGE_GEO.cx, WEDGE_GEO.cy)}
<g transform="rotate(-${inc.th} ${inc.C[0]} ${inc.C[1]})">${block(inc.box[0], inc.box[1], 48, 48, LINE, 0.9)}</g>`
const incline = `
${slope()}
${A(inc.C[0], inc.C[1], inc.Wtip[0], inc.Wtip[1])}
${A(inc.C[0], inc.C[1], inc.Rtip[0], inc.Rtip[1])}
${dot(inc.C[0], inc.C[1])}
${sym('W', '', 144, 177, { anchor: 'start', s: 20 })}
${sym('R', '', 84, 38, { anchor: 'end', s: 20 })}
${arc(WEDGE_GEO.ax, WEDGE_GEO.ay, 36, 0, inc.th, CY)}
${sym('θ', '', 98, 176, { c: INK, s: 20 })}
`
svg('1-2-6-cropped.svg', 300, 236, incline)

// example 2a: weight resolved — Wx parallel, Wy perpendicular to the plane
// (Wx + Wy = W, so the dashed rectangle closes on the weight vector)
svg('1-2-7-cropped.svg', 300, 236, `
${slope()}
${dot(inc.C[0], inc.C[1])}
${L(inc.C[0], inc.C[1], inc.Wtip[0], inc.Wtip[1], MAG, 1, '8 5')}
${A(inc.C[0], inc.C[1], inc.Wxtip[0], inc.Wxtip[1])}
${A(inc.C[0], inc.C[1], inc.Wytip[0], inc.Wytip[1])}
${L(inc.Wxtip[0], inc.Wxtip[1], inc.Wtip[0], inc.Wtip[1], CY, 0.7, '7 5')}
${L(inc.Wytip[0], inc.Wytip[1], inc.Wtip[0], inc.Wtip[1], CY, 0.7, '7 5')}
${sym('W', '', 140, 174, { anchor: 'start', s: 20 })}
${sym('W', 'x', 93, 116, { anchor: 'end', s: 20 })}
${sym('W', 'y', 176, 156, { anchor: 'start', s: 20 })}
${arc(inc.C[0], inc.C[1], 26, -90, -90 + inc.th, CY)}
${sym('θ', '', 150, 145, { c: INK, s: 20 })}
`)

/* ============================ topic 1.3 ============================ */

// block in equilibrium on a table: R = W (skill example 1)
svg('1-2-8-cropped.svg', 320, 250, `
${ground(40, 300, 158)}
${block(76, 108, 98, 50)}
${A(125, 133, 125, 50)}
${A(125, 133, 125, 196)}
${dot(125, 133)}
${sym('R', '', 125, 42)}
${sym('W', '', 125, 214)}
`)

/* ====================== topic 1.4 — elasticity ====================== */

// natural length vs stretched length of the same spring, extension x marked
svg('ph-1-4-1.svg', 400, 252, `
<rect x="40" y="28" width="120" height="12" fill="url(#g-shade)" stroke="${LINE}" stroke-width="0.9"/>
${spring(100, 40, 122)}
${dashed(60, 122, 168, 122)}
${sym('l', '0', 176, 127, { anchor: 'start', s: 20 })}
<rect x="230" y="28" width="120" height="12" fill="url(#g-shade)" stroke="${LINE}" stroke-width="0.9"/>
${spring(290, 40, 168)}
${block(261, 168, 58, 30)}
${A(290, 198, 290, 232)}
${sym('F', '', 306, 226, { anchor: 'start' })}
${dashed(290, 122, 348, 122)}${dashed(290, 168, 348, 168)}
${dim(344, 122, 344, 168, 'x')}
`)

// force–extension graph: Hooke's law straight through O, elastic limit E,
// then the material yields (larger extension per newton) until it breaks
svg('ph-1-4-2.svg', 440, 272, `
${A(62, 226, 360, 226, LINE)}
${A(62, 226, 62, 44, LINE)}
${sym('x', '', 356, 248, { s: 20 })}
${sym('F', '', 46, 46, { s: 20 })}
${sym('O', '', 50, 244, { s: 18 })}
${L(62, 226, 186, 126, MAG, 1.1)}
${dashed(186, 126, 292, 40)}
${smooth([[186, 126], [232, 92], [268, 78], [300, 84], [322, 104]], LINE, 1.1)}
${dot(186, 126)}
${outOfPage(322, 104, 4)}
${sym('E', '', 178, 118, { anchor: 'end', s: 18 })}
${sym('k', '', 126, 182, { anchor: 'start', s: 15, c: '#5f6b66' })}
`)

/* ====================== topic 2.1 — pressure in liquids ====================== */

// tank with three holes: the deeper the hole, the faster the jet
svg('physics/liquid-pressure.svg', 470, 300, `
<rect x="110" y="50" width="170" height="210" fill="#e8f4ff" stroke="${LINE}" stroke-width="1.1"/>
${L(110, 50, 280, 50, LINE, 1.1)}
${dashed(72, 50, 72, 220)}
${L(66, 110, 78, 110, CY, 0.7)}${L(66, 165, 78, 165, CY, 0.7)}${L(66, 220, 78, 220, CY, 0.7)}
${sym('h', '1', 62, 84, { anchor: 'end', s: 18 })}
${sym('h', '2', 62, 140, { anchor: 'end', s: 18 })}
${sym('h', '3', 62, 196, { anchor: 'end', s: 18 })}
${dot(280, 110)}${dot(280, 165)}${dot(280, 220)}
${smooth([[280, 110], [316, 111], [348, 121], [372, 140]], MAG, 1.1)}
${smooth([[280, 165], [322, 168], [366, 184], [404, 212]], MAG, 1.1)}
${smooth([[280, 220], [332, 224], [386, 245], [434, 278]], MAG, 1.1)}
`)

/* ====================== topic 2.2 — atmospheric pressure ====================== */

// mercury barometer: closed tube, vacuum above the column, 760 mm at sea level
const MERC = '#9aa7b4'
svg('ph-2-2-1.svg', 350, 300, `
<rect x="68" y="238" width="200" height="48" fill="none" stroke="${LINE}" stroke-width="1.1"/>
<rect x="70" y="244" width="196" height="40" fill="${MERC}"/>
<rect x="145" y="112" width="20" height="134" fill="${MERC}"/>
<path d="M 143,262 L 143,86 Q 143,74 155,74 Q 167,74 167,86 L 167,262" fill="none" stroke="${LINE}" stroke-width="1.1"/>

${A(104, 206, 104, 240)}${A(214, 206, 214, 240)}
${sym('p', 'atm', 104, 198, { anchor: 'start', s: 14, subUpright: true })}
<g transform="rotate(-90 300 178)">${lbl('760 mm', 300, 178, { s: 15 })}</g>
${dashed(268, 244, 300, 244)}
${dim(292, 112, 292, 244, '')}

`)

// how pressure falls with height (International Standard Atmosphere)
svg('ph-2-2-2.svg', 400, 272, `
${A(62, 226, 360, 226, LINE)}
${A(62, 226, 62, 44, LINE)}
${lbl('km', 340, 264, { anchor: 'end', s: 15 })}
<g transform="rotate(-90 44 150)">${lbl('kPa', 44, 150, { s: 15 })}</g>
${smooth([[62, 72], [114, 103], [166, 129], [218, 151], [270, 167], [322, 182]], MAG, 1.3)}
${dot(62, 72)}${dot(322, 182)}
${lbl('101', 46, 76, { anchor: 'end', s: 14 })}${lbl('26', 338, 186, { anchor: 'start', s: 14 })}
${lbl('0', 62, 244, { s: 14 })}${lbl('10', 322, 244, { s: 14 })}
${dashed(322, 182, 322, 226)}
`)

/* ====================== topic 2.3 — gas pressure ====================== */

// kinetic model: collisions with the walls produce the pressure
svg('ph-2-3-1.svg', 420, 240, `
<rect x="52" y="52" width="240" height="140" fill="#ffffff" stroke="${LINE}" stroke-width="1.1"/>
${particle(96, 92, 4)}${particle(150, 74, 4)}${particle(212, 96, 4)}${particle(258, 76, 4)}
${particle(120, 140, 4)}${particle(186, 150, 4)}${particle(246, 130, 4)}${particle(90, 172, 4)}
${particle(160, 110, 4)}${particle(222, 168, 4)}
${A(96, 92, 126, 74, MAG, 0.9)}${A(212, 96, 238, 118, MAG, 0.9)}
${A(120, 140, 92, 160, MAG, 0.9)}${A(186, 150, 214, 132, MAG, 0.9)}
${A(258, 76, 280, 96, MAG, 0.9)}${A(246, 130, 284, 130, MAG, 0.9)}
${A(292, 118, 292, 142, LINE, 1)}
${sym('F', '', 300, 110, { anchor: 'start', s: 17 })}
${sym('A', '', 300, 164, { anchor: 'start', s: 17 })}
${lbl('p = F / A', 298, 216, { anchor: 'start', s: 15 })}
`)

// water manometer: gas pressure higher than atmospheric → column pushed down
svg('ph-2-3-2.svg', 390, 300, `
<rect x="60" y="18" width="88" height="46" rx="6" fill="#e8f4ff" stroke="${LINE}" stroke-width="1"/>
${sym('p', 'gas', 104, 46, { s: 16, subUpright: true })}
<path d="M 192,130 L 192,232 Q 192,238 186,238 L 126,238 Q 120,238 120,232 L 120,190 L 88,190 L 88,238 Q 88,258 108,258 L 204,258 Q 224,258 224,238 L 224,130 Z" fill="#bcd8ea"/>
<path d="M 88,64 L 88,238 Q 88,258 108,258 L 204,258 Q 224,258 224,238 L 224,110 L 192,110 L 192,232 Q 192,238 186,238 L 126,238 Q 120,238 120,232 L 120,64 Z" fill="none" stroke="${LINE}" stroke-width="1.1"/>
${dashed(120, 190, 262, 190)}${dashed(224, 130, 262, 130)}
${dim(260, 130, 260, 190, 'h')}
${A(208, 74, 208, 100)}
${sym('p', 'atm', 240, 74, { anchor: 'start', s: 14, subUpright: true })}

`)

/* ====================== topic 2.4 — Pascal's principle ====================== */

// hydraulic press: equal pressure, larger area gives the larger force
svg('physics/hydraulic-press.svg', 540, 300, `
<rect x="80" y="105" width="110" height="145" fill="#e8f4ff"/>
<rect x="350" y="85" width="150" height="165" fill="#e8f4ff"/>
<rect x="190" y="210" width="160" height="40" fill="#e8f4ff"/>
<path d="M 80,70 L 80,250 L 500,250 L 500,45" fill="none" stroke="${LINE}" stroke-width="1.1"/>
<path d="M 190,70 L 190,210 L 350,210 L 350,45" fill="none" stroke="${LINE}" stroke-width="1.1"/>
<rect x="74" y="95" width="122" height="10" rx="2" fill="${LINE}"/>
<rect x="344" y="75" width="162" height="10" rx="2" fill="${LINE}"/>
<rect x="126" y="55" width="16" height="42" fill="#ffffff" stroke="${LINE}" stroke-width="0.9"/>
<rect x="416" y="40" width="16" height="37" fill="#ffffff" stroke="${LINE}" stroke-width="0.9"/>
${A(134, 20, 134, 50)}
${A(424, 36, 424, 8)}
${sym('F', '1', 118, 40, { anchor: 'end' })}
${sym('F', '2', 442, 28, { anchor: 'start' })}
${sym('A', '1', 135, 150, { s: 20 })}
${sym('A', '2', 425, 135, { s: 20 })}
`)

/* ====================== topic 2.5 — Archimedes' principle ====================== */

// submerged block: weight down, upthrust up, displaced volume = block volume
svg('ph-2-5-1.svg', 360, 288, `
<rect x="52" y="92" width="256" height="160" fill="#e8f4ff" stroke="${LINE}" stroke-width="1.1"/>
${L(52, 92, 308, 92, LINE, 1.1)}
${block(140, 150, 80, 60)}
${A(180, 180, 180, 116)}
${A(180, 180, 180, 248)}
${dot(180, 180)}
${sym('U', '', 164, 132, { anchor: 'end' })}
${sym('W', '', 196, 240, { anchor: 'start' })}

${sym('V', 'w', 180, 274, { s: 15 })}${lbl('=', 196, 274, { s: 14 })}${sym('V', 'b', 214, 274, { s: 15 })}
`)

// apparent weight: W in air, reading in water, so upthrust = W − reading
svg('ph-2-5-2.svg', 470, 276, `
<rect x="40" y="24" width="160" height="10" fill="url(#g-shade)" stroke="${LINE}" stroke-width="0.9"/>
<rect x="100" y="34" width="44" height="70" rx="6" fill="#ffffff" stroke="${LINE}" stroke-width="1.1"/>
${lbl('12 N', 122, 74, { s: 15 })}
${L(122, 104, 122, 128, LINE, 1.1)}
${block(102, 128, 40, 34)}

<rect x="290" y="24" width="160" height="10" fill="url(#g-shade)" stroke="${LINE}" stroke-width="0.9"/>
<rect x="350" y="34" width="44" height="70" rx="6" fill="#ffffff" stroke="${LINE}" stroke-width="1.1"/>
${lbl('8 N', 372, 74, { s: 15 })}
${L(372, 104, 372, 138, LINE, 1.1)}
<rect x="316" y="138" width="130" height="86" fill="#e8f4ff" stroke="${LINE}" stroke-width="1.1"/>
${block(352, 138, 40, 34)}
${A(372, 160, 372, 120)}
${sym('U', '', 356, 124, { anchor: 'end', s: 18 })}

${sym('U', '', 340, 254, { s: 16 })}${lbl('= 12 − 8 = 4 N', 354, 254, { anchor: 'start', s: 14 })}
`)

/* ====================== topic 2.6 — Bernoulli ====================== */

// Venturi tube: narrow section → faster flow → lower pressure (lower column)
svg('ph-2-6-1.svg', 480, 212, `
<path d="M 40,85 L 200,85 L 262,98 L 420,98" fill="none" stroke="${LINE}" stroke-width="1.2"/>
<path d="M 40,135 L 200,135 L 262,122 L 420,122" fill="none" stroke="${LINE}" stroke-width="1.2"/>
${L(40, 85, 40, 135, LINE, 1.2)}
${L(420, 98, 420, 122, LINE, 1.2)}
<rect x="114" y="34" width="12" height="52" fill="#e8f4ff" stroke="${LINE}" stroke-width="1"/>
<rect x="114" y="42" width="12" height="43" fill="#bcd8ea"/>
<rect x="334" y="34" width="12" height="64" fill="#e8f4ff" stroke="${LINE}" stroke-width="1"/>
<rect x="334" y="64" width="12" height="34" fill="#bcd8ea"/>
${A(58, 110, 108, 110, MAG, 1.1)}
${A(284, 110, 404, 110, MAG, 1.1)}
${sym('v', '1', 76, 128, { s: 18 })}
${sym('v', '2', 300, 90, { s: 18 })}
${sym('v', '1', 96, 170, { s: 19 })}${lbl('<', 108, 170, { s: 16 })}${sym('v', '2', 122, 170, { s: 19 })}
${sym('p', '1', 344, 170, { s: 19 })}${lbl('>', 358, 170, { s: 16 })}${sym('p', '2', 374, 170, { s: 19 })}

`)

// aerofoil: air travels faster over the curved upper surface → lower pressure
svg('ph-2-6-2.svg', 470, 250, `
<path d="M 100,150 C 120,124 180,120 240,132 C 270,138 292,144 300,150 C 270,158 200,160 150,157 C 120,155 106,153 100,150 Z" fill="${BLK}" stroke="${LINE}" stroke-width="1"/>
${smooth([[40, 116], [120, 100], [200, 102], [296, 116]], MAG, 1.1)}
${smooth([[40, 94], [120, 78], [200, 82], [296, 98]], MAG, 1.1)}
${smooth([[40, 190], [130, 184], [220, 186], [296, 192]], MAG, 1.1)}
${A(288, 116, 310, 119, MAG, 1.1)}
${A(288, 98, 310, 102, MAG, 1.1)}
${A(288, 192, 310, 193, MAG, 1.1)}
${sym('v', '2', 210, 68, { s: 16 })}${sym('v', '1', 150, 210, { s: 16 })}
${dashed(300, 150, 368, 150)}
${dot(368, 150)}
${A(368, 150, 368, 96, MAG, 1.2)}
${sym('F', '', 384, 112, { anchor: 'start', s: 18 })}
${A(368, 150, 368, 206, MAG, 1.2)}
${sym('W', '', 384, 196, { anchor: 'start', s: 18 })}
`)

/* ============ topic 3.1 — current and potential difference ============ */

// simple circuit: ammeter in series with the lamp, voltmeter in parallel with it
svg('ph-3-1-1.svg', 420, 268, `
${wirePath([[70, 60], [350, 60]])}${wirePath([[350, 60], [350, 210]])}
${wirePath([[70, 60], [70, 210]])}
${wirePath([[70, 210], [96, 210]])}${switchSym(108, 210)}${wirePath([[120, 210], [202, 210]])}
${cellH(210, 210)}${wirePath([[218, 210], [350, 210]])}
${lamp(210, 60)}${meter(350, 135, 'A')}
${wirePath([[160, 60], [160, 120], [260, 120], [260, 60]])}${meter(210, 120, 'V')}
${iArrow(252, 210, 292, 210)}${iArrow(350, 176, 350, 136)}
${iArrow(282, 60, 242, 60)}${iArrow(70, 104, 70, 144)}
${sym('I', '', 306, 232, { s: 18 })}
`)

// uniform field between parallel plates: electrons are pushed towards the + plate
svg('ph-3-1-2.svg', 380, 262, `
<rect x="80" y="58" width="220" height="9" fill="#e2e8f0" stroke="${LINE}" stroke-width="1"/>
<rect x="80" y="192" width="220" height="9" fill="#e2e8f0" stroke="${LINE}" stroke-width="1"/>
${lbl('+', 300, 50, { s: 20 })}${lbl('−', 300, 226, { s: 22 })}
${A(104, 70, 104, 189, LINE, 0.9, 'm-g')}${A(140, 70, 140, 189, LINE, 0.9, 'm-g')}
${A(176, 70, 176, 189, LINE, 0.9, 'm-g')}${A(248, 70, 248, 189, LINE, 0.9, 'm-g')}
${A(284, 70, 284, 189, LINE, 0.9, 'm-g')}
${sym('E', '', 196, 126, { s: 20 })}
${particle(232, 140, 8, '#ffffff')}
${lbl('−', 232, 145, { s: 15 })}
${A(232, 128, 232, 88)}
${sym('F', '', 246, 96, { anchor: 'start', s: 18 })}

`)

/* ====================== topic 3.2 — resistance ====================== */

// measuring resistance: ammeter in series, voltmeter across the unknown resistor
svg('ph-3-2-1.svg', 420, 268, `
${wirePath([[70, 60], [176, 60]])}${resistor(210, 60)}${wirePath([[244, 60], [350, 60]])}
${wirePath([[350, 60], [350, 210]])}${wirePath([[70, 60], [70, 210]])}
${wirePath([[70, 210], [202, 210]])}${cellH(210, 210)}${wirePath([[218, 210], [350, 210]])}
${meter(350, 135, 'A')}
${wirePath([[176, 60], [176, 130], [244, 130], [244, 60]])}${meter(210, 130, 'V')}
${sym('R', '', 262, 48, { anchor: 'start', s: 19 })}
${lbl('R = V / I', 210, 176, { s: 15 })}
`)

// V–I graph of an ohmic conductor: straight line through the origin, gradient R
svg('ph-3-2-2.svg', 400, 272, `
${A(70, 222, 356, 222, LINE)}${A(70, 222, 70, 46, LINE)}
${sym('I', '', 352, 244, { s: 19 })}
${sym('V', '', 54, 48, { s: 19 })}
${sym('O', '', 58, 240, { s: 17 })}
${A(70, 222, 306, 76, MAG, 1.3)}
${dot(238, 128)}
${dashed(70, 128, 238, 128)}${dashed(238, 128, 238, 222)}
${sym('I', '', 238, 244, { s: 17 })}
${sym('V', '', 52, 132, { anchor: 'end', s: 17 })}
${sym('R', '', 196, 172, { anchor: 'start', s: 15, c: '#5f6b66' })}
`)

/* ============ topic 3.3 — e.m.f. and internal resistance ============ */

// real cell: e.m.f. ε in series with internal resistance r, driving current through R
svg('ph-3-3-1.svg', 440, 268, `
${wirePath([[90, 60], [196, 60]])}${resistor(230, 60, 40)}${wirePath([[264, 60], [370, 60]])}
${wirePath([[370, 60], [370, 215]])}${wirePath([[90, 60], [90, 215]])}
${wirePath([[90, 215], [170, 215]])}${wirePath([[310, 215], [370, 215]])}
<rect x="170" y="186" width="140" height="58" fill="none" stroke="${CY}" stroke-width="0.9" stroke-dasharray="6 4" rx="4"/>
${cellH(240, 215)}
${sym('ε', '', 202, 206, { s: 20 })}
${sym('r', '', 272, 200, { anchor: 'start', s: 18 })}
${sym('R', '', 230, 44, { s: 19 })}
${iArrow(286, 215, 326, 215)}${iArrow(370, 190, 370, 150)}
${sym('I', '', 320, 236, { s: 18 })}
${wirePath([[160, 215], [160, 150], [320, 150], [320, 215]])}${meter(240, 150, 'V', 11)}


`)

// terminal p.d. against current: intercept ε, gradient −r
svg('ph-3-3-2.svg', 400, 272, `
${A(70, 222, 356, 222, LINE)}${A(70, 222, 70, 46, LINE)}
${sym('I', '', 352, 244, { s: 19 })}
${sym('V', '', 54, 48, { s: 19 })}
${sym('O', '', 58, 240, { s: 17 })}
${A(70, 82, 306, 222, MAG, 1.3)}
${dot(70, 82)}${sym('ε', '', 82, 74, { anchor: 'start', s: 18 })}
${dashed(70, 158, 176, 158)}${dashed(176, 158, 176, 222)}
${sym('I', '', 176, 244, { s: 17 })}
${sym('V', '', 52, 162, { anchor: 'end', s: 17 })}

${eqm('V = ε − Ir', 300, 96, 16)}
`)

/* ============ topic 3.4 — electrical energy and power ============ */

// Sankey: a filament lamp wastes most of the electrical energy as heat
svg('ph-3-4-1.svg', 470, 214, `
<path d="M 78,90 L 96,50 L 96,130 Z" fill="${LINE}"/>
<rect x="96" y="50" width="96" height="80" fill="#dbeafe" stroke="${LINE}" stroke-width="0.9"/>
<rect x="192" y="50" width="150" height="8" fill="#fef9c3" stroke="${LINE}" stroke-width="0.8"/>
<rect x="192" y="58" width="150" height="72" fill="#fecaca" stroke="${LINE}" stroke-width="0.9"/>
<path d="M 342,46 L 358,54 L 342,62 Z" fill="${LINE}"/>
<path d="M 342,58 L 358,94 L 342,130 Z" fill="${LINE}"/>
${lbl('60 J', 96, 168, { anchor: 'start', s: 15 })}
${lbl('6 J (10%)', 196, 40, { anchor: 'start', s: 14 })}
${lbl('54 J (90%)', 196, 152, { anchor: 'start', s: 14 })}
`)

/* ========== topic 4.1 — force on a current-carrying conductor ========== */

// catapult field: field N→S, current out of the page, so the force is upward
svg('ph-4-1-1.svg', 440, 268, `
<rect x="60" y="80" width="46" height="100" fill="#dbeafe" stroke="${LINE}" stroke-width="1"/>
<rect x="334" y="80" width="46" height="100" fill="#fecaca" stroke="${LINE}" stroke-width="1"/>
${lbl('N', 83, 138, { s: 20 })}${lbl('S', 357, 138, { s: 20 })}
${A(108, 98, 332, 98, LINE, 0.9, 'm-g')}
${A(108, 118, 332, 118, LINE, 0.9, 'm-g')}
${A(108, 158, 332, 158, LINE, 0.9, 'm-g')}
${A(108, 178, 332, 178, LINE, 0.9, 'm-g')}
${A(108, 138, 194, 138, LINE, 0.9, 'm-g')}${A(246, 138, 332, 138, LINE, 0.9, 'm-g')}
${outOfPage(220, 138, 11)}
${A(220, 122, 220, 58)}
${sym('F', '', 238, 74, { anchor: 'start', s: 20 })}
${sym('B', '', 320, 86, { s: 16 })}
`)

// two parallel conductors: currents in the same direction attract, opposite repel
svg('ph-4-1-2.svg', 470, 268, `
${L(120, 60, 120, 190, LINE, 1.6)}${L(210, 60, 210, 190, LINE, 1.6)}
${A(120, 160, 120, 76)}${A(210, 160, 210, 76)}
${A(124, 125, 164, 125, LINE, 1.1, 'm-g')}${A(206, 125, 166, 125, LINE, 1.1, 'm-g')}
${sym('I', '1', 106, 74, { s: 18 })}${sym('I', '2', 224, 74, { s: 18 })}

${L(320, 60, 320, 190, LINE, 1.6)}${L(410, 60, 410, 190, LINE, 1.6)}
${A(320, 160, 320, 76)}${A(410, 76, 410, 160)}
${A(336, 125, 296, 125, LINE, 1.1, 'm-g')}${A(394, 125, 434, 125, LINE, 1.1, 'm-g')}
${sym('I', '1', 306, 74, { s: 18 })}${sym('I', '2', 424, 74, { s: 18 })}

`)

/* ====================== topic 4.2 — induction ====================== */

// rod moving on rails through a field into the page: induced current opposes the motion
svg('ph-4-2-1.svg', 460, 262, `
${L(90, 90, 390, 90, LINE, 1.6)}${L(90, 190, 390, 190, LINE, 1.6)}
${L(90, 90, 90, 190, LINE, 1.6)}
${L(340, 90, 340, 190, LINE, 2.4)}
${intoPage(150, 120)}${intoPage(210, 120)}${intoPage(280, 120)}
${intoPage(150, 160)}${intoPage(210, 160)}${intoPage(280, 160)}
${A(340, 168, 340, 112)}${A(300, 90, 160, 90)}${A(90, 108, 90, 172)}${A(120, 190, 320, 190)}
${A(352, 140, 398, 140, LINE, 1.1, 'm-g')}
${sym('v', '', 400, 132, { anchor: 'start', s: 18 })}
${A(338, 140, 286, 140, LINE, 1.1, 'm-g')}
${sym('F', '', 306, 158, { s: 17 })}
${sym('B', '', 230, 232, { s: 17 })}
`)

// magnet pushed into a coil: the galvanometer deflects while the flux changes
svg('ph-4-2-2.svg', 470, 250, `
<rect x="56" y="100" width="42" height="40" fill="#dbeafe" stroke="${LINE}" stroke-width="1"/>
<rect x="98" y="100" width="42" height="40" fill="#fecaca" stroke="${LINE}" stroke-width="1"/>
${lbl('S', 77, 126, { s: 16 })}${lbl('N', 119, 126, { s: 16 })}
${A(148, 120, 196, 120, LINE, 1.1, 'm-g')}
${sym('v', '', 170, 108, { s: 17 })}
${[0, 1, 2, 3].map((k) => `<ellipse cx="${232 + k * 15}" cy="120" rx="8" ry="30" fill="none" stroke="${LINE}" stroke-width="1.3"/>`).join('')}
${wirePath([[285, 120], [318, 120], [318, 196], [278, 196]])}
${wirePath([[224, 120], [196, 120], [196, 196], [246, 196]])}
<circle cx="262" cy="196" r="16" fill="#ffffff" stroke="${LINE}" stroke-width="1.2"/>
<line x1="262" y1="196" x2="274" y2="185" stroke="${MAG}" stroke-width="1.4"/>
${lbl('G', 262, 206, { s: 12 })}
${sym('ε', '', 262, 236, { s: 17 })}
`)

/* ====================== topic 5.1 — the electron ====================== */

// thermionic emission: the heated cathode emits electrons, the anode (+) collects them
svg('ph-5-1-1.svg', 440, 262, `
<rect x="56" y="52" width="328" height="136" rx="18" fill="#f8fbff" stroke="${LINE}" stroke-width="1"/>
<path d="M 118,80 L 100,96 L 118,112 L 100,128 L 118,144 L 100,156" fill="none" stroke="#dc2626" stroke-width="2" stroke-linejoin="round"/>
<rect x="300" y="80" width="8" height="96" fill="#e2e8f0" stroke="${LINE}" stroke-width="1"/>
${wirePath([[100, 156], [100, 214], [192, 214]])}${cellH(206, 214, { plusLeft: true })}
${wirePath([[220, 214], [308, 214], [308, 128], [304, 128]])}
${lbl('−', 86, 120, { anchor: 'end', s: 18 })}${lbl('+', 286, 120, { anchor: 'end', s: 18 })}
${particle(146, 104, 3, '#ffffff', MAG)}${particle(176, 132, 3, '#ffffff', MAG)}${particle(206, 96, 3, '#ffffff', MAG)}
${particle(232, 154, 3, '#ffffff', MAG)}${particle(260, 116, 3, '#ffffff', MAG)}
${A(156, 108, 182, 120, MAG, 1)}${A(186, 136, 210, 126, MAG, 1)}${A(216, 102, 244, 110, MAG, 1)}
${sym('e', '', 214, 66, { anchor: 'start', s: 15 })}${lbl('−', 222, 60, { s: 11 })}
`)

// deflection tube: the electron beam bends towards the positive plate
svg('ph-5-1-2.svg', 470, 246, `
<rect x="46" y="56" width="378" height="132" rx="16" fill="#f8fbff" stroke="${LINE}" stroke-width="1"/>
${L(96, 84, 96, 160, LINE, 2)}
${L(152, 80, 152, 114, LINE, 2)}${L(152, 130, 152, 164, LINE, 2)}
<rect x="252" y="72" width="76" height="8" fill="#e2e8f0" stroke="${LINE}" stroke-width="1"/>
<rect x="252" y="164" width="76" height="8" fill="#e2e8f0" stroke="${LINE}" stroke-width="1"/>
${lbl('+', 290, 66, { s: 18 })}${lbl('−', 290, 194, { s: 18 })}
${L(408, 66, 408, 178, LINE, 1.4)}
${smooth([[98, 122], [230, 122], [300, 106], [404, 88]], MAG, 1.6)}
${A(282, 108, 300, 104, MAG, 1.4)}

`)

/* ====================== topic 5.2 — diode ====================== */

const diode = (x, y, flip = false) =>
  `<g${flip ? ` transform="rotate(180 ${x} ${y})"` : ''}><path d="M ${x - 11},${y - 10} L ${x - 11},${y + 10} L ${x + 5},${y} Z" fill="${LINE}"/></g>` +
  L(flip ? x - 5 : x + 5, y - 10, flip ? x - 5 : x + 5, y + 10, LINE, 2)

// forward bias conducts, reverse bias blocks — one complete circuit for each
const biasLoop = (top, bottom, flip) => `${wirePath([[78, top], [158, top]])}${diode(190, top, flip)}${wirePath([[222, top], [268, top]])}
${lamp(292, top)}${wirePath([[314, top], [390, top]])}
${wirePath([[390, top], [390, bottom]])}${wirePath([[78, top], [78, bottom]])}
${wirePath([[78, bottom], [196, bottom]])}${cellH(210, bottom, { plusLeft: true })}${wirePath([[224, bottom], [390, bottom]])}`
svg('ph-5-2-1.svg', 470, 336, `
${biasLoop(70, 152, false)}
${iArrow(240, 70, 280, 70, MAG)}

${biasLoop(214, 296, true)}

`)

// I–V characteristic: small forward threshold, tiny reverse leakage, breakdown
svg('ph-5-2-2.svg', 430, 300, `
${A(60, 180, 390, 180, LINE)}${A(150, 280, 150, 40, LINE)}
${sym('V', '', 336, 200, { s: 18 })}${sym('I', '', 122, 52, { s: 18 })}
${sym('O', '', 138, 200, { s: 16 })}
${L(150, 180, 196, 180, MAG, 1.4)}
${smooth([[196, 180], [204, 150], [216, 100], [232, 52]], MAG, 1.4)}
${L(150, 180, 92, 180, MAG, 1.4)}
${L(92, 180, 84, 250, MAG, 1.4)}
${dashed(196, 180, 196, 196)}
${lbl('0.7 V', 196, 214, { s: 13 })}



`)

/* ====================== topic 5.3 — transistor ====================== */

// npn symbol with the three currents: I_E = I_B + I_C
svg('ph-5-3-1.svg', 420, 290, `
${L(160, 118, 160, 178, LINE, 3)}
${wirePath([[70, 148], [160, 148]])}
${wirePath([[160, 130], [238, 86], [238, 46]])}
${wirePath([[160, 166], [238, 210], [238, 250]])}
${A(202, 174, 224, 193, LINE, 1.2, 'm-g')}
${iArrow(90, 148, 130, 148)}${iArrow(238, 80, 238, 118)}
${iArrow(238, 210, 238, 240)}
${sym('B', '', 52, 154, { s: 17 })}
${sym('C', '', 252, 52, { s: 17 })}
${sym('E', '', 252, 256, { s: 17 })}
${sym('I', 'B', 108, 132, { s: 17 })}
${sym('I', 'C', 256, 104, { s: 17 })}
${sym('I', 'E', 256, 230, { s: 17 })}
${sym('I', 'E', 196, 276, { s: 16 })}${lbl('=', 216, 276, { s: 15 })}${sym('I', 'B', 236, 276, { s: 16 })}${lbl('+', 256, 276, { s: 15 })}${sym('I', 'C', 274, 276, { s: 16 })}
`)

// LDR potential divider driving the base of an npn transistor switch
svg('ph-5-3-2.svg', 460, 300, `
${L(70, 44, 420, 44, LINE, 1.6)}
${lbl('+6 V', 60, 40, { anchor: 'end', s: 13 })}
${block(112, 56, 36, 54, LINE, 1.1, '#fef9c3')}
${A(96, 62, 110, 74, MAG, 0.9)}${A(96, 100, 110, 88, MAG, 0.9)}
${wirePath([[130, 44], [130, 56]])}${wirePath([[130, 110], [130, 150]])}
${block(112, 150, 36, 54, LINE, 1.1, '#ffffff')}
${wirePath([[130, 204], [130, 236]])}
${L(112, 236, 148, 236, LINE, 1.4)}${L(118, 242, 142, 242, LINE, 1.2)}${L(124, 248, 136, 248, LINE, 1)}
${wirePath([[130, 132], [250, 132]])}
${L(250, 104, 250, 162, LINE, 3)}
${wirePath([[250, 116], [318, 74], [318, 44]])}
${lamp(318, 74)}
${wirePath([[250, 150], [318, 214], [318, 236]])}
${L(300, 236, 336, 236, LINE, 1.4)}${L(306, 242, 330, 242, LINE, 1.2)}${L(312, 248, 324, 248, LINE, 1)}
${dot(130, 132)}




`)

// Planck-shaped black-body curve: zero at λ=0, peak exactly at (px, py), decaying tail
const planck = (px, py, c, sw = 1.4) => {
  const pts = []
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const x = 64 + (400 - 64) * t
    const u = Math.max(x, 1) / px
    const y = 224 - (224 - py) * Math.pow(u, 3) * Math.exp(4 * (1 - u))
    pts.push([+x.toFixed(1), +y.toFixed(1)])
  }
  return smooth(pts, c, sw)
}

/* ====================== topic 6.2 — nuclear energy ====================== */

// fission of U-235: 235 + 1 = 236 = 141 + 92 + 3 neutrons
svg('ph-6-2-1.svg', 470, 260, `
${particle(58, 132, 6, '#ffffff')}${lbl('n', 58, 137, { s: 12 })}
${A(70, 132, 128, 132, LINE, 1.1, 'm-g')}
${particle(168, 132, 34, '#fef3c7')}
${nuclide('235', 'U', 168, 138, { s: 16 })}

${A(200, 122, 262, 92, LINE, 1.2, 'm-g')}
${particle(310, 76, 25, '#dbeafe')}
${nuclide('141', 'Ba', 310, 82, { s: 14 })}
${particle(380, 132, 22, '#fecaca')}
${nuclide('92', 'Kr', 380, 137, { s: 13 })}
${particle(306, 176, 6, '#ffffff')}${lbl('n', 306, 181, { s: 11 })}
${particle(348, 196, 6, '#ffffff')}${lbl('n', 348, 201, { s: 11 })}
${particle(392, 178, 6, '#ffffff')}${lbl('n', 392, 183, { s: 11 })}
${lbl('+ Q', 250, 226, { anchor: 'start', s: 15 })}
`)

// fusion: ²H + ³H → ⁴He + n + 17.6 MeV  (2 + 3 = 4 + 1 nucleons)
svg('ph-6-2-2.svg', 470, 240, `
${particle(84, 84, 20, '#dbeafe')}${nuclide('2', 'H', 84, 90, { s: 14 })}
${particle(84, 156, 20, '#dbeafe')}${nuclide('3', 'H', 84, 162, { s: 14 })}
${A(108, 92, 178, 118, LINE, 1.1, 'm-g')}${A(108, 148, 178, 126, LINE, 1.1, 'm-g')}
<path d="M 206,96 L 213,112 L 230,114 L 217,126 L 221,143 L 206,133 L 191,143 L 195,126 L 182,114 L 199,112 Z" fill="#fde68a" stroke="#f59e0b" stroke-width="1"/>
${particle(344, 96, 22, '#dbeafe')}${nuclide('4', 'He', 344, 102, { s: 14 })}
${particle(344, 176, 8, '#ffffff')}${nuclide('1', 'n', 344, 181, { s: 12 })}
${A(268, 112, 318, 100, LINE, 1.1, 'm-g')}${A(268, 136, 326, 168, LINE, 1.1, 'm-g')}
${lbl('+ 17.6 MeV', 236, 222, { s: 13 })}
`)

/* ====================== topic 7.1 — quantum theory of light ====================== */

// the electromagnetic spectrum: order by wavelength (and by photon energy, reversed)
// bands carry wavelength ranges only: the same SVG is used by the English and
// the Malay notes, so no words may appear inside the drawing
const EM = [['<0.01 nm', '#e9d5ff'], ['0.01-10 nm', '#dbeafe'], ['10-400 nm', '#cffafe'], ['400-700 nm', '#dcfce7'], ['0.7-1000 µm', '#fef9c3'], ['1 mm-0.3 m', '#fed7aa'], ['>0.3 m', '#fecaca']]
svg('ph-7-1-1.svg', 480, 240, `
${EM.map(([range, fill], k) => `<rect x="${26 + k * 62}" y="86" width="62" height="48" fill="${fill}" stroke="${LINE}" stroke-width="0.9"/>` + lbl(range, 57 + k * 62, 114, { s: 9.5 })).join('\n')}
${A(300, 58, 40, 58, LINE, 1, 'm-g')}
${sym('f', '', 310, 52, { anchor: 'start', s: 14 })}${lbl(',', 320, 52, { s: 12 })}${sym('E', '', 332, 52, { anchor: 'start', s: 14 })}
${A(210, 172, 450, 172, LINE, 1, 'm-g')}
${sym('λ', '', 214, 194, { anchor: 'start', s: 15 })}
`)

// black-body curves: hotter bodies peak at shorter wavelength and emit more
svg('ph-7-1-2.svg', 430, 276, `
${A(64, 224, 400, 224, LINE)}${A(64, 224, 64, 44, LINE)}
${lbl('nm', 396, 244, { anchor: 'end', s: 13 })}
<g transform="rotate(-90 44 140)">${sym('I', '', 44, 140, { s: 14 })}</g>
${planck(310, 152, '#94a3b8', 1.3)}
${planck(246, 108, '#8b5cf6', 1.4)}
${planck(196, 62, MAG, 1.5)}
${dashed(196, 62, 196, 224)}${dashed(246, 108, 246, 224)}${dashed(310, 152, 310, 224)}
${sym('λ', 'max', 196, 240, { s: 14 })}
${sym('T', '1', 310, 140, { s: 14 })}${sym('T', '2', 246, 96, { s: 14 })}${sym('T', '3', 196, 50, { s: 14 })}
`)

/* ====================== topic 7.2 — photoelectric effect ====================== */

// photocell: light above the threshold frequency ejects electrons from the cathode
svg('ph-7-2-1.svg', 470, 262, `
<rect x="66" y="56" width="330" height="128" rx="18" fill="#f8fbff" stroke="${LINE}" stroke-width="1"/>
<rect x="132" y="76" width="9" height="88" fill="#e2e8f0" stroke="${LINE}" stroke-width="1"/>
<rect x="330" y="82" width="9" height="76" fill="#e2e8f0" stroke="${LINE}" stroke-width="1"/>
${A(30, 92, 129, 110, MAG, 1.1)}${A(30, 130, 129, 124, MAG, 1.1)}
${sym('f', '', 24, 76, { anchor: 'start', s: 15 })}
${particle(190, 106, 3, '#ffffff', MAG)}${particle(236, 132, 3, '#ffffff', MAG)}${particle(282, 100, 3, '#ffffff', MAG)}
${A(200, 110, 228, 124, MAG, 1)}${A(246, 136, 274, 118, MAG, 1)}
${wirePath([[132, 164], [132, 216], [214, 216]])}${meter(228, 216, 'µA', 16)}${wirePath([[241, 216], [334, 216], [334, 158]])}

`)

// maximum kinetic energy against frequency: gradient h, intercepts f0 and −W
svg('ph-7-2-2.svg', 430, 288, `
${A(96, 216, 400, 216, LINE)}${A(96, 268, 96, 44, LINE)}
${sym('f', '', 396, 238, { s: 18 })}
${sym('K', 'max', 78, 46, { s: 18, subUpright: true })}
${sym('O', '', 82, 236, { s: 16 })}
${A(96, 258, 336, 74, MAG, 1.4)}
${dot(164, 216)}
${dashed(164, 216, 164, 236)}
${sym('f', '0', 164, 252, { s: 16 })}
${sym('−W', '', 84, 264, { anchor: 'end', s: 15 })}
${sym('h', '', 250, 130, { anchor: 'start', s: 15, c: '#5f6b66' })}
${sym('K', 'max', 206, 198, { s: 14 })}${lbl('= hf − W', 238, 198, { anchor: 'start', s: 13 })}
`)

/* ====================== topic 7.3 — Einstein's theory ====================== */

// one photon delivers hf: W is spent escaping, the rest becomes kinetic energy
svg('ph-7-3-1.svg', 470, 236, `
${lbl('hf', 120, 74, { anchor: 'start', s: 14 })}
<rect x="120" y="86" width="114" height="34" fill="#fecaca" stroke="${LINE}" stroke-width="1"/>
<rect x="234" y="86" width="146" height="34" fill="#bbf7d0" stroke="${LINE}" stroke-width="1"/>
${lbl('W', 177, 110, { s: 17 })}
${sym('K', 'max', 307, 110, { s: 17 })}
${lbl('W = 2.2 eV', 168, 142, { s: 12, c: '#5f6b66' })}
${sym('K', 'max', 307, 142, { s: 14 })}${lbl('= 2.8 eV', 328, 142, { anchor: 'start', s: 12, c: '#5f6b66' })}
${lbl('hf = 5.0 eV', 120, 178, { anchor: 'start', s: 13 })}
${A(300, 78, 300, 44, MAG, 1.2)}
${lbl('e', 310, 62, { anchor: 'start', s: 13 })}${lbl('−', 318, 56, { s: 10 })}
`)

// stopping potential against frequency: gradient h/e, intercepts f0 and −W/e
svg('ph-7-3-2.svg', 430, 288, `
${A(96, 216, 400, 216, LINE)}${A(96, 268, 96, 44, LINE)}
${sym('f', '', 396, 238, { s: 18 })}
${sym('V', 'a', 78, 46, { s: 18 })}
${sym('O', '', 82, 236, { s: 16 })}
${A(96, 258, 336, 74, MAG, 1.4)}
${dot(164, 216)}
${dashed(164, 216, 164, 236)}
${sym('f', '0', 164, 252, { s: 16 })}
${sym('−W/e', '', 84, 264, { anchor: 'end', s: 14 })}
${sym('h', '', 250, 130, { anchor: 'start', s: 15, c: '#5f6b66' })}${lbl('/', 260, 130, { s: 13, c: '#5f6b66' })}${sym('e', '', 268, 130, { s: 15, c: '#5f6b66' })}
`)

console.log('generated all physics svgs →', OUT)
