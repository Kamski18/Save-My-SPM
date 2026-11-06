// Regenerates the 26 physics note diagrams (topic 1.1 / 1.2 / 1.3).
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
const GREEK = { θ: '\u{1D703}', α: '\u{1D6FC}', β: '\u{1D6FD}', γ: '\u{1D6FE}', φ: '\u{1D711}' }
const asMath = (s) => [...s].map((ch) => GREEK[ch] || ch).join('')
const hasGreek = (s) => [...s].some((ch) => GREEK[ch])

const glyphPath = (text, x, y, size, font, c = '#0f172a') =>
  `<path d="${font.getPath(text, x, y, size, { kerning: true }).toPathData(2)}" fill="${c}"/>`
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

console.log('generated 26 svgs →', OUT)
