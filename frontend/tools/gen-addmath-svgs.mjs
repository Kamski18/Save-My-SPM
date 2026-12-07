// Regenerates the Add Math Form 5 note diagrams (am5-<chapter>-<n>.svg).
// Same style contract as tools/gen-physics-svgs.mjs: latin-modern glyph outlines
// (no <text>, no font dependency), light card frame, palette that survives the
// site's dark-mode `img[src$=".svg"]` invert. Run: node tools/gen-addmath-svgs.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, '..', 'public', 'images')

const loadFont = (f) => {
  const buf = readFileSync(join(HERE, 'fonts', f))
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}
const fReg = loadFont('lmroman10-regular.otf')
const fIt = loadFont('lmroman10-italic.otf')
const fMath = loadFont('latinmodern-math.otf')

// Greek has no glyph in the italic roman face; the math font carries it at the
// Unicode maths-italic codepoints.
const GREEK = {
  θ: '\u{1D703}', π: '\u{1D70B}', σ: '\u{1D70E}', μ: '\u{1D707}', δ: '\u{1D6FF}',
  α: '\u{1D6FC}', β: '\u{1D6FD}', γ: '\u{1D6FE}', φ: '\u{1D711}', λ: '\u{1D706}', ε: '\u{03B5}',
}
const asMath = (s) => [...s].map((ch) => GREEK[ch] || ch).join('')
const hasGreek = (s) => [...s].some((ch) => GREEK[ch])

const pathData = (p, prec = 2) => {
  const r = (v, fallback) => (Number.isFinite(v) ? +v.toFixed(prec) : fallback)
  let d = ''
  let cx = 0, cy = 0
  for (const c of p.commands) {
    if (c.type === 'M' || c.type === 'L') {
      cx = r(c.x, cx); cy = r(c.y, cy); d += `${c.type}${cx} ${cy}`
    } else if (c.type === 'C') {
      const x1 = r(c.x1, cx), y1 = r(c.y1, cy), x2 = r(c.x2, cx), y2 = r(c.y2, cy)
      cx = r(c.x, cx); cy = r(c.y, cy)
      d += `C${x1} ${y1} ${x2} ${y2} ${cx} ${cy}`
    } else if (c.type === 'Q') {
      const x1 = r(c.x1, cx), y1 = r(c.y1, cy)
      cx = r(c.x, cx); cy = r(c.y, cy); d += `Q${x1} ${y1} ${cx} ${cy}`
    } else if (c.type === 'Z') d += 'Z'
  }
  return d
}
const glyphPath = (text, x, y, size, font, c = '#0f172a') =>
  `<path d="${pathData(font.getPath(text, x, y, size, { kerning: true }))}" fill="${c}"/>`
const textWidth = (text, size, font) => font.getAdvanceWidth(text, size, { kerning: true })

const INK = '#0f172a'
const LINE = '#334155'
const CY = '#0891b2'
const MAG = '#c026d3'
const BLK = '#ccffff'
const WEDGE = '#bfffbf'
const CARD = '#f8fafc'
const BORDER = '#e2e8f0'

const defs = `<defs>
<marker id="m-g" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" refX="7.8" refY="3.9" orient="auto-start-reverse"><path d="M0.8,0 L8.2,3.9 L0.8,7.8 L3.4,3.9 Z" fill="${LINE}"/></marker>
<marker id="m-m" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" refX="7.8" refY="3.9" orient="auto-start-reverse"><path d="M0.8,0 L8.2,3.9 L0.8,7.8 L3.4,3.9 Z" fill="${MAG}"/></marker>
<marker id="m-c" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.7,0 L7.2,3.5 L0.7,7 L2.9,3.5 Z" fill="${CY}"/></marker>
</defs>`

function svg(name, w, h, body) {
  writeFileSync(join(OUT, name), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none">${defs}
<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="16" fill="${CARD}" stroke="${BORDER}" stroke-width="2"/>
${body}
</svg>
`)
}

// ---- primitives -----------------------------------------------------------
const L = (x1, y1, x2, y2, c = LINE, sw = 0.9, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`
const A = (x1, y1, x2, y2, c = LINE, marker = 'm-g') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.1" marker-end="url(#${marker})"/>`
const dot = (x, y, r = 2.6, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const sym = (main, sub, x, y, { c = INK, s = 20, anchor = 'middle' } = {}) => {
  const mFont = hasGreek(main) ? fMath : fIt
  const mTxt = hasGreek(main) ? asMath(main) : main
  const subSize = s * 0.72
  const mW = textWidth(mTxt, s, mFont)
  const sW = sub ? textWidth(sub, subSize, fReg) : 0
  const x0 = anchor === 'middle' ? x - (mW + sW) / 2 : anchor === 'end' ? x - mW - sW : x
  return glyphPath(mTxt, x0, y, s, mFont, c) + (sub ? glyphPath(sub, x0 + mW, y + s * 0.26, subSize, fReg, c) : '')
}
const lbl = (t, x, y, { c = INK, s = 13, anchor = 'middle' } = {}) => {
  const w = textWidth(t, s, fReg)
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return glyphPath(t, x0, y, s, fReg, c)
}
const num = (t, x, y, o = {}) => lbl(t, x, y, { s: 15, ...o })

// angle helpers: maths degrees, y up from the +x axis
const P = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)]
const arcD = (cx, cy, r, a0, a1) => {
  const [x0, y0] = P(cx, cy, r, a0)
  const [x1, y1] = P(cx, cy, r, a1)
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  const sweep = a1 > a0 ? 0 : 1
  return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} ${sweep} ${x1.toFixed(1)},${y1.toFixed(1)}`
}
const sectorD = (cx, cy, r, a0, a1) =>
  `M${cx},${cy} L${P(cx, cy, r, a0).map((v) => v.toFixed(1)).join(',')} ${arcD(cx, cy, r, a0, a1).slice(1)} L${cx},${cy} Z`
// sample a function y = f(x) (screen coords) into a polyline
const curveD = (f, x0, x1, step = 2) => {
  const s = x1 >= x0 ? step : -step
  const pts = []
  for (let x = x0; s > 0 ? x <= x1 : x >= x1; x += s) pts.push(`${x},${f(x).toFixed(2)}`)
  return `M${pts.join(' L')}`
}
const curve = (f, x0, x1, c = LINE, sw = 1.4, dash = '') =>
  `<path d="${curveD(f, x0, x1)}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} fill="none" stroke-linecap="round"/>`
const areaD = (f, x0, x1, yBase) =>
  `${curveD(f, x0, x1)} L${x1},${yBase} L${x0},${yBase} Z`
const shade = (d, fill = BLK, opacity = 1, c = 'none', sw = 0) =>
  `<path d="${d}" fill="${fill}" fill-opacity="${opacity}" stroke="${c}" stroke-width="${sw}"/>`
const bar = (x, y, w, h, fill = BLK) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${LINE}" stroke-width="0.9"/>`
const axes = (x0, y0, x1, y1, lx = 'x', ly = 'y') =>
  A(x0, y0, x1, y0) + A(x0, y0, x0, y1) +
  sym(lx, '', x1 + 2, y0 + 16, { s: 18, anchor: 'start' }) +
  sym(ly, '', x0 - 14, y1 - 6, { s: 18 })

// ---- chapter 1: circular measure -----------------------------------------
// 1.1 one radian is the angle whose arc equals the radius
{
  const cx = 160, cy = 150, r = 96
  const a0 = 28, a1 = 28 + (180 / Math.PI) // 1 rad
  const [ax, ay] = P(cx, cy, r, a0)
  const [bx, by] = P(cx, cy, r, a1)
  svg('am5-1-1.svg', 420, 280, [
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${LINE}" stroke-width="0.9" fill="none"/>`,
    shade(sectorD(cx, cy, r, a0, a1), BLK, 0.55, CY, 0),
    L(cx, cy, ax, ay, LINE, 1),
    L(cx, cy, bx, by, LINE, 1),
    `<path d="${arcD(cx, cy, r, a0, a1)}" stroke="${MAG}" stroke-width="2.6" fill="none"/>`,
    `<path d="${arcD(cx, cy, 34, a0, a1)}" stroke="${CY}" stroke-width="0.9" fill="none"/>`,
    dot(cx, cy),
    sym('O', '', cx - 14, cy + 17, { s: 17 }),
    num('1 rad', 197, 108, { c: CY, s: 14 }),
    sym('r', '', 150, 104, { s: 19, anchor: 'end' }),
    lbl('arc = r', 226, 46, { s: 13, c: MAG, anchor: 'start' }),
  ].join('\n'))
}

// 1.2 arc length s = rθ, with the two radii making the perimeter
{
  const cx = 150, cy = 180, r = 96
  const a0 = 12, a1 = 12 + 66
  const [ax, ay] = P(cx, cy, r, a0)
  const [bx, by] = P(cx, cy, r, a1)
  svg('am5-1-2.svg', 400, 280, [
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${LINE}" stroke-width="0.9" fill="none" stroke-dasharray="3 4"/>`,
    shade(sectorD(cx, cy, r, a0, a1), BLK, 0.5, CY, 0),
    L(cx, cy, ax, ay, LINE, 1),
    L(cx, cy, bx, by, LINE, 1),
    `<path d="${arcD(cx, cy, r, a0, a1)}" stroke="${MAG}" stroke-width="2.6" fill="none"/>`,
    `<path d="${arcD(cx, cy, 40, a0, a1)}" stroke="${CY}" stroke-width="0.9" fill="none"/>`,
    dot(cx, cy),
    sym('O', '', cx - 13, cy + 16, { s: 17 }),
    sym('θ', '', 192, 148, { c: CY, s: 18 }),
    sym('r', '', 202, 188, { s: 19, anchor: 'start' }),
    sym('s', '', 236, 96, { c: MAG, s: 20, anchor: 'start' }),
    lbl('arc', 236, 114, { c: MAG, anchor: 'start' }),
  ].join('\n'))
}

// 1.3 sector area is a fraction θ/2π of the whole circle
{
  const cx = 150, cy = 145, r = 100
  const a0 = 200, a1 = 200 + 137.5
  svg('am5-1-3.svg', 400, 275, [
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${LINE}" stroke-width="0.9" fill="none" stroke-dasharray="3 4"/>`,
    shade(sectorD(cx, cy, r, a0, a1), BLK, 0.65, CY, 0),
    L(cx, cy, ...P(cx, cy, r, a0), LINE, 1),
    L(cx, cy, ...P(cx, cy, r, a1), LINE, 1),
    `<path d="${arcD(cx, cy, 42, a0, a1)}" stroke="${CY}" stroke-width="0.9" fill="none"/>`,
    dot(cx, cy),
    sym('O', '', cx, cy - 16, { s: 17 }),
    sym('θ', '', 150, 178, { c: CY, s: 18 }),
    sym('r', '', 104, 146, { s: 19 }),
    sym('A', '', 186, 208, { c: MAG, s: 18 }),
  ].join('\n'))
}

// 1.4 composite shape: rectangle + semicircle (perimeter and area)
{
  const x = 120, y = 130, w = 180, h = 100, cx = x + w / 2, r = w / 2
  svg('am5-1-4.svg', 420, 280, [
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${BLK}" fill-opacity="0.35" stroke="${LINE}" stroke-width="1"/>`,
    `<path d="${arcD(cx, y, r, 0, 180)}" fill="${BLK}" fill-opacity="0.35" stroke="${LINE}" stroke-width="1"/>`,
    L(cx, y, cx, y - r, CY, 0.8, '5 4'),
    dot(cx, y, 2.2),
    sym('8 cm', '', cx + 24, y - r / 2, { s: 13 }),
    num('16 cm', cx, y + h + 22, { s: 14 }),
    sym('9 cm', '', x - 26, y + h / 2 + 5, { s: 13 }),
  ].join('\n'))
}

// ---- chapter 2: differentiation ------------------------------------------
const f2 = (x) => 250 - 0.0028 * (x - 230) ** 2 // ∪-shaped screen curve

// 2.1 the chord PQ tends to the tangent at P as δx → 0
{
  const px = 300, qx = 355, py = f2(px), qy = f2(qx)
  const m = -0.0056 * (px - 230) // screen slope of the tangent at P
  const t = (dx) => [px + dx, py + m * dx]
  svg('am5-2-1.svg', 470, 305, [
    axes(50, 270, 430, 45),
    curve(f2, 62, 412),
    L(...t(-40), ...t(95), MAG, 1.6),
    L(px, py, qx, qy, CY, 1.2, '5 4'),
    L(px, py, qx, py, CY, 0.8, '3 3'),
    L(qx, py, qx, qy, CY, 0.8, '3 3'),
    dot(px, py), dot(qx, qy),
    sym('P', '', px - 16, py - 12, { s: 17, anchor: 'end' }),
    sym('Q', '', qx + 10, qy - 14, { s: 17, anchor: 'start' }),
    sym('δx', '', (px + qx) / 2, py + 22, { c: CY, s: 15 }),
    sym('δy', '', qx + 12, (py + qy) / 2 + 6, { c: CY, s: 15, anchor: 'start' }),
    lbl('tangent', 398, 190, { c: MAG, anchor: 'start' }),
  ].join('\n'))
}

// 2.2 tangent and normal at a point on the curve
{
  const px = 300, py = f2(px), m = -0.0056 * (px - 230)
  const t = (dx) => [px + dx, py + m * dx]
  const n = (s) => [px - m * s, py + s]
  svg('am5-2-2.svg', 470, 300, [
    axes(50, 255, 430, 45),
    curve(f2, 62, 412),
    L(...t(-35), ...t(60), MAG, 1.6),
    L(...n(-45), ...n(45), CY, 1.2, '5 4'),
    dot(px, py),
    sym('P', '', px - 16, py - 14, { s: 17, anchor: 'end' }),
    lbl('tangent', 370, 228, { c: MAG, s: 12, anchor: 'start' }),
    lbl('normal', 326, 288, { c: CY, s: 12, anchor: 'start' }),
  ].join('\n'))
}

// 2.3 second derivative decides the type of turning point
{
  const min = (x) => 168 + 0.005 * (x - 128) ** 2
  const max = (x) => 112 - 0.005 * (x - 300) ** 2
  svg('am5-2-3.svg', 440, 290, [
    L(40, 210, 210, 210, LINE, 0.8),
    curve(min, 52, 204, LINE, 1.4),
    dot(128, 168),
    L(128, 168, 128, 210, CY, 0.8, '3 3'),
    lbl('minimum', 128, 246, { s: 12 }),
    lbl("f'' > 0", 128, 268, { s: 15, c: CY }),
    L(250, 210, 420, 210, LINE, 0.8),
    curve(max, 262, 414, LINE, 1.4),
    dot(300, 112),
    L(300, 112, 300, 210, CY, 0.8, '3 3'),
    lbl('maximum', 300, 246, { s: 12 }),
    lbl("f'' < 0", 300, 268, { s: 15, c: CY }),
  ].join('\n'))
}

// 2.4 an open box from an 18 cm square: four x cm corners removed
{
  const x = 120, y = 55, s = 180, c = 34
  svg('am5-2-4.svg', 420, 285, [
    `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${BLK}" fill-opacity="0.3" stroke="${LINE}" stroke-width="1"/>`,
    `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="#fff" stroke="${CY}" stroke-width="0.9" stroke-dasharray="4 3"/>`,
    `<rect x="${x + s - c}" y="${y}" width="${c}" height="${c}" fill="#fff" stroke="${CY}" stroke-width="0.9" stroke-dasharray="4 3"/>`,
    `<rect x="${x}" y="${y + s - c}" width="${c}" height="${c}" fill="#fff" stroke="${CY}" stroke-width="0.9" stroke-dasharray="4 3"/>`,
    `<rect x="${x + s - c}" y="${y + s - c}" width="${c}" height="${c}" fill="#fff" stroke="${CY}" stroke-width="0.9" stroke-dasharray="4 3"/>`,
    sym('x', '', x + c / 2, y + c / 2 + 5, { c: CY, s: 15 }),
    sym('18 − 2x', '', x + s / 2, y + s + 24, { s: 15 }),
  ].join('\n'))
}

// ---- chapter 3: integration ----------------------------------------------
const f3 = (x) => 218 - 0.0042 * (x - 150) ** 2

// 3.1 the definite integral is the shaded area under the curve
{
  svg('am5-3-1.svg', 430, 280, [
    axes(60, 230, 400, 45),
    shade(areaD(f3, 120, 300, 230), BLK, 0.9),
    curve(f3, 70, 390),
    L(120, f3(120), 120, 230, CY, 0.9, '3 3'),
    L(300, f3(300), 300, 230, CY, 0.9, '3 3'),
    sym('a', '', 120, 248, { s: 16 }),
    sym('b', '', 300, 248, { s: 16 }),
    lbl('area under the curve', 214, 92, { s: 12 }),
  ].join('\n'))
}

// 3.2 area between two curves, integrated from x = a to x = b
{
  const g = (x) => 218 - 0.0030 * (x - 150) ** 2
  const h = (x) => 242 - 0.0014 * (x - 150) ** 2
  svg('am5-3-2.svg', 430, 290, [
    axes(60, 245, 400, 45),
    shade(`${curveD(g, 120, 300)} ${curveD(h, 300, 120).slice(1)} Z`, WEDGE, 0.75),
    curve(g, 70, 340, MAG, 1.5),
    curve(h, 70, 340, CY, 1.5),
    L(120, g(120), 120, 245, CY, 0.8, '3 3'),
    L(300, g(300), 300, 245, CY, 0.8, '3 3'),
    sym('a', '', 120, 264, { s: 15 }),
    sym('b', '', 300, 264, { s: 15 }),
    lbl('upper minus lower', 214, 96, { s: 12 }),
  ].join('\n'))
}

// ---- chapter 4: permutation vs combination -------------------------------
{
  const seats = [80, 140, 200, 260]
  const around = (deg) => [340 + 46 * Math.cos((deg * Math.PI) / 180), 165 - 46 * Math.sin((deg * Math.PI) / 180)]
  svg('am5-4-1.svg', 440, 300, [
    lbl('in a row', 170, 42, { s: 12 }),
    seats.map((x, i) => `<circle cx="${x}" cy="96" r="13" fill="${BLK}" stroke="${LINE}" stroke-width="0.9"/>` + lbl(String(i + 1), x, 101, { s: 12 })).join(''),
    sym('4!', '', 170, 146, { s: 18, c: CY }),
    lbl('round table', 340, 42, { s: 12 }),
    `<circle cx="340" cy="165" r="46" fill="none" stroke="${LINE}" stroke-width="0.9"/>`,
    [0, 90, 180, 270].map((deg, i) => {
      const [x, y] = around(deg)
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${BLK}" stroke="${LINE}" stroke-width="0.9"/>` +
        lbl(String(i + 1), x, y + 4, { s: 11 })
    }).join(''),
    sym('(4 − 1)!', '', 340, 250, { s: 18, c: CY }),
    lbl('rotations of the same ring count once', 220, 282, { s: 11 }),
  ].join('\n'))
}

// 3.3 every antiderivative is the same curve shifted by c
{
  const base = (x, c) => 218 - 0.0042 * (x - 190) ** 2 - c * 26
  svg('am5-3-3.svg', 430, 280, [
    axes(60, 232, 400, 42),
    curve((x) => base(x, 2), 78, 350, CY, 1.4),
    curve((x) => base(x, 0), 78, 350, MAG, 1.6),
    curve((x) => base(x, -2), 78, 350, LINE, 1.4),
    lbl('c = 2', 352, base(350, 2) + 12, { s: 10, c: CY, anchor: 'start' }),
    lbl('c = 0', 352, base(350, 0) + 4, { s: 10, c: MAG, anchor: 'start' }),
    lbl('c = −2', 352, base(350, -2) + 4, { s: 10, anchor: 'start' }),
  ].join('\n'))
}

// 4.2 a team is a set: A with C is the same team as C with A
{
  const names = ['A', 'B', 'C', 'D', 'E']
  svg('am5-4-2.svg', 420, 190, [
    names.map((n, i) => {
      const x = 80 + i * 65, picked = n === 'A' || n === 'C'
      return `<circle cx="${x}" cy="95" r="19" fill="${picked ? BLK : '#fff'}" stroke="${picked ? MAG : LINE}" stroke-width="${picked ? 1.8 : 0.9}"/>` +
        lbl(n, x, 101, { s: 15 })
    }).join(''),
    lbl('one team of 2: A and C', 210, 44, { s: 12 }),
    lbl('C and A is the same team', 210, 148, { s: 12, c: CY }),
  ].join('\n'))
}

// ---- chapter 5: probability distributions --------------------------------
// 5.1 binomial histogram, n = 5, p = 0.4
{
  const probs = [0.07776, 0.2592, 0.3456, 0.2304, 0.0768, 0.01024]
  const w = 34, gap = 16, x0 = 78, y0 = 232
  svg('am5-5-1.svg', 420, 275, [
    axes(50, y0, 390, 40, 'r', 'P'),
    probs.map((p, i) => bar(x0 + i * (w + gap), y0 - p * 320, w, p * 320)).join(''),
    probs.map((p, i) => num(String(i), x0 + i * (w + gap) + w / 2, y0 + 17, { s: 13 })).join(''),
    lbl('n = 5, p = 0.4', 78, 60, { s: 12, anchor: 'start' }),
  ].join('\n'))
}

// 5.2 normal curve with the mean and the shaded probability P(a < X < b)
{
  const mu = 220, sd = 46
  const f = (x) => 226 - 150 * Math.exp(-((x - mu) ** 2) / (2 * sd * sd))
  const a = mu - sd, b = mu + sd
  svg('am5-5-2.svg', 440, 275, [
    axes(50, 226, 410, 40),
    shade(areaD(f, a, b, 226), BLK, 0.9),
    curve(f, 70, 372, MAG, 1.6),
    L(mu, f(mu), mu, 226, CY, 0.9, '4 3'),
    sym('μ', '', mu, 248, { s: 15 }),
    num('a', a, 248, { s: 14 }),
    num('b', b, 248, { s: 14 }),
    lbl('shaded = P(a < X < b)', 128, 64, { s: 11, anchor: 'start' }),
  ].join('\n'))
}

// ---- chapter 6: trigonometric functions ----------------------------------
// 6.1 unit circle, quadrant signs and a reference angle in Q2
{
  const cx = 240, cy = 145, r = 92
  const [px, py] = P(cx, cy, r, 143)
  svg('am5-6-1.svg', 480, 290, [
    L(cx - r - 18, cy, cx + r + 18, cy, LINE, 0.9),
    L(cx, cy - r - 18, cx, cy + r + 18, LINE, 0.9),
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${LINE}" stroke-width="0.9" fill="none"/>`,
    L(cx, cy, px, py, MAG, 1.3),
    `<path d="${arcD(cx, cy, 30, 143, 180)}" stroke="${CY}" stroke-width="0.9" fill="none"/>`,
    dot(px, py),
    lbl('sin +, cos −, tan −', 348, 78, { s: 11, anchor: 'start', c: CY }),
    lbl('all +', 348, 216, { s: 11, anchor: 'start', c: CY }),
    lbl('sin −, cos −, tan +', 132, 216, { s: 11, anchor: 'end', c: CY }),
    lbl('sin −, cos +, tan −', 132, 78, { s: 11, anchor: 'end', c: CY }),
    sym('θ', '', 205, 88, { s: 16 }),
    sym('α', '', 196, 128, { s: 15, c: CY, anchor: 'end' }),
    dot(cx, cy, 2.2),
  ].join('\n'))
}

// 6.2 graphs of sine and cosine over one period, and tangent
{
  const x0 = 100, x1 = 310, yc = 118, amp = 32, ty = 256
  const deg = (x) => ((x - x0) / (x1 - x0)) * 360
  const gx = (d) => x0 + (d / 360) * (x1 - x0)
  const gySin = (x) => yc - amp * Math.sin((deg(x) * Math.PI) / 180)
  const gyCos = (x) => yc - amp * Math.cos((deg(x) * Math.PI) / 180)
  const gyTan = (x) => ty - 20 * Math.tan((deg(x) * Math.PI) / 180)
  const ticks = [0, 90, 180, 270, 360]
  const tick = (d, y) => num(d === 0 ? '0' : `${d}°`, gx(d), y, { s: 10 })
  svg('am5-6-2.svg', 470, 325, [
    `<clipPath id="tanclip"><rect x="${x0 - 2}" y="${ty - 40}" width="${x1 - x0 + 4}" height="80"/></clipPath>`,
    L(x0 - 18, yc, x1 + 26, yc, LINE, 0.8),
    L(x0, yc - amp - 12, x0, yc + amp + 12, LINE, 0.8),
    curve(gySin, x0, x1, MAG, 1.5),
    curve(gyCos, x0, x1, CY, 1.5),
    ticks.map((d) => tick(d, yc + amp + 18)).join(''),
    lbl('sin x', x0, yc - amp - 20, { s: 11, anchor: 'start', c: MAG }),
    lbl('cos x', x0 + 48, yc - amp - 20, { s: 11, anchor: 'start', c: CY }),
    L(x0 - 18, ty, x1 + 26, ty, LINE, 0.8),
    L(x0, ty - 40, x0, ty + 40, LINE, 0.8),
    [90, 270].map((d) => L(gx(d), ty - 40, gx(d), ty + 40, CY, 0.7, '3 3')).join(''),
    `<g clip-path="url(#tanclip)">${curve(gyTan, x0 + 2, x1 - 2, LINE, 1.3)}</g>`,
    ticks.map((d) => tick(d, ty + 56)).join(''),
    lbl('tan x', x1 + 34, ty + 4, { s: 11, anchor: 'start' }),
  ].join('\n'))
}

// 6.3 a sine model: amplitude, period and centre line
{
  const x0 = 70, x1 = 386, yc = 150, amp = 58
  const g = (x) => yc - amp * Math.sin((((x - x0) / (x1 - x0)) * 360 * Math.PI) / 180)
  const peakX = x0 + (x1 - x0) / 4
  svg('am5-6-4.svg', 440, 290, [
    L(x0 - 16, yc, x1 + 20, yc, LINE, 0.9),
    L(x0, yc + 4, x0, yc - amp - 26, LINE, 0.9),
    curve(g, x0, x1, MAG, 1.6),
    L(x0, yc, x1, yc, CY, 0.8, '5 4'),
    L(peakX, yc, peakX, yc - amp, CY, 0.8, '4 3'),
    L(peakX, yc - amp, x0 - 4, yc - amp, CY, 0.8, '4 3'),
    dot(peakX, yc - amp, 2.2, MAG),
    lbl('period = 360°/b', 224, yc + 26, { s: 11 }),
    lbl('amplitude a', 132, yc - amp - 12, { s: 11, c: CY }),
    lbl('centre y = c', 300, yc - 8, { s: 11, c: CY }),
    sym('t', '', x1 + 24, yc + 18, { s: 15 }),
  ].join('\n'))
}

// 6.1 positive angles turn anticlockwise, negative angles turn clockwise
{
  const cx = 210, cy = 150, r = 96, a = 52
  svg('am5-6-3.svg', 430, 285, [
    L(cx - r - 22, cy, cx + r + 22, cy, LINE, 0.9),
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${LINE}" stroke-width="0.9" fill="none"/>`,
    L(cx, cy, ...P(cx, cy, r, a), LINE, 1.1),
    `<path d="${arcD(cx, cy, 50, 2, a)}" stroke="${CY}" stroke-width="1.1" fill="none" marker-end="url(#m-c)"/>`,
    `<path d="${arcD(cx, cy, 70, -2, -a)}" stroke="${MAG}" stroke-width="1.1" fill="none" marker-end="url(#m-m)"/>`,
    sym('+θ', '', 244, 104, { c: CY, s: 15, anchor: 'start' }),
    sym('−θ', '', 266, 230, { c: MAG, s: 15, anchor: 'start' }),
    dot(cx, cy, 2.2),
  ].join('\n'))
}

// 6.4 a right triangle on the unit circle gives sin²θ + cos²θ = 1
{
  const cx = 200, cy = 155, r = 96, a = 42
  const [px, py] = P(cx, cy, r, a)
  svg('am5-6-5.svg', 420, 285, [
    L(cx - 24, cy, cx + r + 30, cy, LINE, 0.9),
    L(cx, cy + 24, cx, cy - r - 24, LINE, 0.9),
    `<path d="${arcD(cx, cy, r, a, 90)}" stroke="${LINE}" stroke-width="0.9" fill="none" stroke-dasharray="3 4"/>`,
    shade(`M${cx},${cy} L${px.toFixed(1)},${py.toFixed(1)} L${px.toFixed(1)},${cy} Z`, BLK, 0.55, CY, 0.9),
    L(cx, cy, px, py, MAG, 1.3),
    L(px, py, px, cy, LINE, 0.8),
    L(cx, cy, px, cy, LINE, 0.8),
    `<path d="M${px - 10},${cy} L${px - 10},${cy - 10} L${px},${cy - 10}" stroke="${CY}" stroke-width="0.7" fill="none"/>`,
    dot(cx, cy, 2.2),
    sym('sin θ', '', px + 8, (cy + py) / 2 + 4, { s: 13, anchor: 'start' }),
    sym('cos θ', '', (cx + px) / 2, cy + 20, { s: 13 }),
    lbl('1', 234, 108, { s: 18, c: MAG }),
    sym('θ', '', cx + 14, cy - 6, { s: 15, anchor: 'start' }),
  ].join('\n'))
}

// 6.5 angles add: B then A ends at A + B
{
  const cx = 210, cy = 165, r = 98, B = 30, A = 45
  svg('am5-6-6.svg', 430, 290, [
    L(cx - r - 24, cy, cx + r + 24, cy, LINE, 0.9),
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${LINE}" stroke-width="0.9" fill="none"/>`,
    L(cx, cy, ...P(cx, cy, r, B), LINE, 1.1),
    L(cx, cy, ...P(cx, cy, r, A + B), LINE, 1.1),
    `<path d="${arcD(cx, cy, 64, 2, B)}" stroke="${CY}" stroke-width="1" fill="none"/>`,
    `<path d="${arcD(cx, cy, 86, B, A + B)}" stroke="${MAG}" stroke-width="1" fill="none"/>`,
    sym('B', '', 262, 156, { s: 14, c: CY }),
    sym('A', '', 250, 100, { s: 14, c: MAG }),
    sym('A + B', '', 242, 64, { s: 14, anchor: 'start' }),
    dot(cx, cy, 2.2),
  ].join('\n'))
}

// ---- chapter 7: linear programming --------------------------------------
// 7.1 feasible region of 2x + y ≤ 8 and x + 2y ≤ 10, x, y ≥ 0
{
  const x0 = 90, y0 = 230, u = 20
  const X = (x) => x0 + x * u
  const Y = (y) => y0 - y * u
  const s1 = (x) => 8 - 2 * x // 2x + y = 8
  const s2 = (x) => (10 - x) / 2
  svg('am5-7-1.svg', 430, 290, [
    axes(x0, y0, x0 + 11 * u, 40),
    shade(`M${X(0)},${Y(0)} L${X(4)},${Y(0)} L${X(2)},${Y(4)} L${X(0)},${Y(5)} Z`, WEDGE, 0.9, LINE, 0.9),
    L(X(0), Y(s1(0)), X(4.2), Y(s1(4.2)), MAG, 1.3),
    L(X(0), Y(s2(0)), X(10), Y(s2(10)), CY, 1.3),
    [['(0, 5)', X(0) - 8, Y(5) + 4, 'end'], ['(2, 4)', X(2) + 14, Y(4) - 10, 'start'], ['(4, 0)', X(4), Y(0) + 18, 'middle']].map(([t, lx, ly, an]) => lbl(t, lx, ly, { s: 11, anchor: an })).join(''),
    [[0, 5], [2, 4], [4, 0]].map(([a, b]) => dot(X(a), Y(b))).join(''),
  ].join('\n'))
}

// 7.2 the objective line slides until it leaves the feasible region
{
  const x0 = 90, y0 = 230, u = 20
  const X = (x) => x0 + x * u
  const Y = (y) => y0 - y * u
  svg('am5-7-2.svg', 430, 290, [
    axes(x0, y0, x0 + 11 * u, 40),
    shade(`M${X(0)},${Y(0)} L${X(4)},${Y(0)} L${X(2)},${Y(4)} L${X(0)},${Y(5)} Z`, WEDGE, 0.9, LINE, 0.9),
    L(X(0), Y(8), X(4.2), Y(0.4), LINE, 1.1),
    L(X(0), Y(5), X(10), Y(0), LINE, 1.1),
    L(X(0), Y(6), X(6), Y(0), MAG, 1.4),
    dot(X(2), Y(4), 3.2, MAG),
    lbl('P = 6', X(5.4) + 6, Y(0.6) - 8, { s: 10, c: MAG, anchor: 'start' }),
    lbl('optimum (2, 4)', X(2) + 12, Y(4) - 16, { s: 11, c: MAG, anchor: 'start' }),
  ].join('\n'))
}

// ---- chapter 8: kinematics ----------------------------------------------
// 8.1 velocity–time graph: area above the axis is positive displacement
{
  const x0 = 66, y0 = 150, u = 46
  const X = (t) => x0 + t * u
  const Y = (v) => y0 - v * 12
  const pts = [[0, 8], [4, 0], [6, -4]]
  const line = `M${X(0)},${Y(8)} L${X(4)},${Y(0)} L${X(6)},${Y(-4)}`
  svg('am5-8-1.svg', 430, 285, [
    axes(x0, y0, x0 + 7 * u, 40, 't', 'v'),
    shade(`M${X(0)},${Y(0)} L${X(0)},${Y(8)} L${X(4)},${Y(0)} Z`, BLK, 0.95),
    shade(`M${X(4)},${Y(0)} L${X(6)},${Y(-4)} L${X(6)},${Y(0)} Z`, WEDGE, 0.95),
    `<path d="${line}" stroke="${MAG}" stroke-width="1.8" fill="none"/>`,
    num('4', X(4), Y(0) + 17, { s: 12 }),
    num('6', X(6), Y(0) + 17, { s: 12 }),
    num('8', X(0) - 12, Y(8) + 5, { s: 12 }),
    lbl('+16 m', X(1.4), Y(4), { s: 11 }),
    lbl('−4 m', X(5), 216, { s: 11 }),
    lbl('displacement = total signed area', 214, 260, { s: 12 }),
  ].join('\n'))
}
