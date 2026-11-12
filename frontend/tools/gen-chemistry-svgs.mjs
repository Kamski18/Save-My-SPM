// Regenerates the Form 4 chemistry note diagrams. Text is emitted as glyph
// outlines from the Latin Modern fonts, so the SVGs render identically without
// a font dependency. Run: node tools/gen-chemistry-svgs.mjs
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

// Greek letters in the math font, at their italic codepoints.
const GREEK = {
  '\u03b4': '\u{1D6FF}', // delta
  '\u03b8': '\u{1D703}',
  '\u03b1': '\u{1D6FC}',
  '\u03b2': '\u{1D6FD}',
  '\u03b3': '\u{1D6FE}',
  '\u03c6': '\u{1D711}',
  '\u03bb': '\u{1D706}',
  '\u03bc': '\u{1D707}',
  '\u03b5': '\u{03B5}',
}
const asMath = (s) => [...s].map((ch) => GREEK[ch] || ch).join('')
const hasGreek = (s) => [...s].some((ch) => GREEK[ch])

// The Latin Modern fonts contain a few NaN control points; substitute the last
// valid point so Chrome does not truncate the rest of the path.
const pathData = (p, prec = 2) => {
  const r = (v, fallback) => (Number.isFinite(v) ? +v.toFixed(prec) : fallback)
  let d = ''
  let cx = 0
  let cy = 0
  for (const c of p.commands) {
    if (c.type === 'M' || c.type === 'L') {
      cx = r(c.x, cx)
      cy = r(c.y, cy)
      d += `${c.type}${cx} ${cy}`
    } else if (c.type === 'C') {
      const x1 = r(c.x1, cx)
      const y1 = r(c.y1, cy)
      const x2 = r(c.x2, cx)
      const y2 = r(c.y2, cy)
      cx = r(c.x, cx)
      cy = r(c.y, cy)
      d += `C${x1} ${y1} ${x2} ${y2} ${cx} ${cy}`
    } else if (c.type === 'Q') {
      const x1 = r(c.x1, cx)
      const y1 = r(c.y1, cy)
      cx = r(c.x, cx)
      cy = r(c.y, cy)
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

const INK = '#0f172a'
const LINE = '#334155'
const MUTED = '#64748b'
const CARD = '#f8fafc'
const BORDER = '#e2e8f0'
const PROTON = '#dc2626'
const NEUTRON = '#94a3b8'
const ELECTRON = '#2563eb'
const CATION = '#7c3aed'
const ANION = '#059669'
const HILITE = '#d97706'
const SHELL = '#94a3b8'
const WATER_H = '#64748b'

const defs = `<defs>
<marker id="m-a" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" refX="7.8" refY="3.9" orient="auto-start-reverse"><path d="M0.8,0 L8.2,3.9 L0.8,7.8 L3.4,3.9 Z" fill="${HILITE}"/></marker>
<marker id="m-g" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" refX="7.8" refY="3.9" orient="auto-start-reverse"><path d="M0.8,0 L8.2,3.9 L0.8,7.8 L3.4,3.9 Z" fill="${LINE}"/></marker>
<marker id="m-e" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${ELECTRON}"/></marker>
</defs>`

function svg(name, w, h, body) {
  writeFileSync(join(OUT, name), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none">${defs}
<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="16" fill="${CARD}" stroke="${BORDER}" stroke-width="2"/>
${body}
</svg>
`)
}

const L = (x1, y1, x2, y2, c = LINE, sw = 1, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`
const A = (x1, y1, x2, y2, c = HILITE, w = 1.4, marker = 'm-a') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-end="url(#${marker})"/>`
const AA = (x1, y1, x2, y2, c = LINE, w = 1.2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-start="url(#m-g)" marker-end="url(#m-g)"/>`
const dot = (x, y, r = 3.2, c = ELECTRON) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const circle = (x, y, r, fill = 'none', c = LINE, sw = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`

const num = (t, x, y, { c = INK, s = 18, anchor = 'middle' } = {}) => {
  const w = textWidth(t, s, fReg)
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return glyphPath(t, x0, y, s, fReg, c)
}
const lbl = (t, x, y, opts = {}) => num(t, x, y, opts)
const eqm = (t, x, y, s = 18, c = INK, anchor = 'middle') => {
  const w = textWidth(asMath(t), s, fMath)
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return glyphPath(asMath(t), x0, y, s, fMath, c)
}
const sym = (main, sub = '', x, y, { c = INK, s = 22, anchor = 'middle' } = {}) => {
  const mFont = hasGreek(main) ? fMath : fReg
  const mTxt = hasGreek(main) ? asMath(main) : main
  const subSize = s * 0.72
  const mw = textWidth(mTxt, s, mFont)
  const sw = sub ? textWidth(sub, subSize, fReg) : 0
  const total = mw + sw
  const x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  return glyphPath(mTxt, x0, y, s, mFont, c) + (sub ? glyphPath(sub, x0 + mw, y + s * 0.28, subSize, fReg, c) : '')
}
const mathSub = (main, sub, x, y, { s = 16, c = INK, anchor = 'middle' } = {}) => {
  const m = asMath(main)
  const ss = s * 0.68
  const mw = textWidth(m, s, fMath)
  const sw = textWidth(sub, ss, fMath)
  const total = mw + sw
  const x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  return glyphPath(m, x0, y, s, fMath, c) + glyphPath(sub, x0 + mw, y + s * 0.26, ss, fMath, c)
}
const nuclide = (mass, sym, x, y, { s = 20, c = INK, anchor = 'middle', z = '', charge = '' } = {}) => {
  const mSize = s * 0.62
  const cSize = s * 0.62
  const mw = textWidth(mass, mSize, fReg)
  const zw = z ? textWidth(z, mSize, fReg) : 0
  const sw = textWidth(sym, s, fReg)
  const cw = charge ? textWidth(charge, cSize, fReg) : 0
  const left = Math.max(mw, zw)
  const total = left + sw + cw
  const x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  return glyphPath(mass, x0 + left - mw, y - s * 0.42, mSize, fReg, c) +
    (z ? glyphPath(z, x0 + left - zw, y + s * 0.22, mSize, fReg, c) : '') +
    glyphPath(sym, x0 + left, y, s, fReg, c) +
    (charge ? glyphPath(charge, x0 + left + sw, y - s * 0.42, cSize, fReg, c) : '')
}
const ion = (main, charge, x, y, { s = 22, c = INK } = {}) => {
  const mw = textWidth(main, s, fReg)
  const cSize = s * 0.62
  const cw = textWidth(charge, cSize, fReg)
  const total = mw + cw
  const x0 = x - total / 2
  return glyphPath(main, x0, y, s, fReg, c) + glyphPath(charge, x0 + mw, y - s * 0.45, cSize, fReg, c)
}
// "Na⁺ ion (2.8)" — one centred line, charge as a raised glyph.
const ionCap = (main, charge, suffix, x, y, { s = 18, c = INK } = {}) => {
  const cSize = s * 0.62
  const gap = s * 0.16
  const mw = textWidth(main, s, fReg)
  const cw = textWidth(charge, cSize, fReg)
  const sw = textWidth(suffix, s, fReg)
  const x0 = x - (mw + cw + gap + sw) / 2
  return glyphPath(main, x0, y, s, fReg, c) +
    glyphPath(charge, x0 + mw, y - s * 0.45, cSize, fReg, c) +
    glyphPath(suffix, x0 + mw + cw + gap, y, s, fReg, c)
}
const cross = (x, y, r = 4, c = ELECTRON) => L(x - r, y - r, x + r, y + r, c, 1.4) + L(x - r, y + r, x + r, y - r, c, 1.4)

// A nucleus labelled with its proton and neutron counts.
const nucleus = (x, y, protons, neutrons, r = 27) =>
  circle(x, y, r, '#fee2e2', '#fca5a5', 1) +
  num(`${protons}p`, x, y - 2, { s: r * 0.52, c: '#7f1d1d' }) +
  num(`${neutrons}n`, x, y + r * 0.62, { s: r * 0.52, c: '#475569' })

// Concentric shell diagram. Electrons are distributed evenly; the first
// electron of the outermost shell is highlighted when requested.
const atom = (x, y, shells, { protons, neutrons, r0 = 58, step = 34, highlightLast = false, eSize = 4.2, rotate = 0 } = {}) => {
  let out = ''
  shells.forEach((count, shellIndex) => {
    const r = r0 + shellIndex * step
    out += circle(x, y, r, 'none', SHELL, 0.9)
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (rotate * Math.PI) / 180 + (2 * Math.PI * i) / count
      const ex = x + r * Math.cos(angle)
      const ey = y + r * Math.sin(angle)
      const lastShell = shellIndex === shells.length - 1
      out += dot(ex, ey, eSize, highlightLast && lastShell ? HILITE : ELECTRON)
    }
  })
  return out + nucleus(x, y, protons, neutrons)
}

/* ============================ 2.3 atomic structure ============================ */
svg('ch-2-3-1.svg', 620, 330, `
${atom(200, 170, [2, 8, 1], { protons: 11, neutrons: 12, r0: 58, step: 36, highlightLast: true })}
${nuclide('23', 'Na', 500, 55, { s: 30, z: '11' })}
${lbl('sodium-23', 500, 84, { s: 16 })}
${lbl('electron arrangement 2.8.1', 500, 108, { s: 16, c: MUTED })}
${L(258, 170, 372, 150, SHELL, 0.7, '4 4')}
${lbl('shell 1: 2 electrons', 382, 155, { s: 16, anchor: 'start' })}
${L(296, 170, 372, 205, SHELL, 0.7, '4 4')}
${lbl('shell 2: 8 electrons', 382, 210, { s: 16, anchor: 'start' })}
${L(334, 170, 372, 260, SHELL, 0.7, '4 4')}
${lbl('shell 3: 1 electron (valence)', 382, 265, { s: 16, anchor: 'start' })}
`)

/* ============================ 2.4 isotopes ============================ */
svg('ch-2-4-1.svg', 720, 330, `
${nuclide('35', 'Cl', 185, 38, { s: 28, z: '17' })}
${lbl('chlorine-35', 185, 62, { s: 16, c: MUTED })}
${atom(185, 185, [2, 8, 7], { protons: 17, neutrons: 18, r0: 52, step: 27, eSize: 3.4 })}
${lbl('17 protons, 18 neutrons, 17 electrons', 185, 315, { s: 15 })}
${L(340, 80, 340, 290, BORDER, 1)}
${nuclide('37', 'Cl', 535, 38, { s: 28, z: '17' })}
${lbl('chlorine-37', 535, 62, { s: 16, c: MUTED })}
${atom(535, 185, [2, 8, 7], { protons: 17, neutrons: 20, r0: 52, step: 27, eSize: 3.4 })}
${lbl('17 protons, 20 neutrons, 17 electrons', 535, 315, { s: 15 })}
`)

/* ============================ 5.2 ionic bond ============================ */
svg('ch-5-2-1.svg', 680, 440, `
${lbl('Na atom (2.8.1)', 160, 22, { s: 16 })}
${atom(160, 110, [2, 8, 1], { protons: 11, neutrons: 12, r0: 36, step: 22, eSize: 3.6, rotate: 90, highlightLast: true })}
${lbl('F atom (2.7)', 520, 22, { s: 16 })}
${atom(520, 110, [2, 7], { protons: 9, neutrons: 10, r0: 36, step: 22, eSize: 3.6 })}
${A(248, 110, 452, 110)}
${dot(452, 110, 3.6, HILITE)}
${lbl('1 electron transferred', 350, 88, { s: 15, c: HILITE })}
${ionCap('Na', '+', ' ion (2.8)', 160, 408)}
${atom(160, 320, [2, 8], { protons: 11, neutrons: 12, r0: 32, step: 24, eSize: 3.6 })}
${ionCap('F', '\u2212', ' ion (2.8)', 520, 408)}
${atom(520, 320, [2, 8], { protons: 9, neutrons: 10, r0: 32, step: 24, eSize: 3.6 })}
${AA(216, 320, 464, 320)}
${lbl('strong electrostatic attraction', 340, 292, { s: 14 })}
${lbl('= ionic bond', 340, 310, { s: 14 })}
`)

/* ============================ 4.2 periodic table ============================ */
const PT_GROUPS = [1, 2, 13, 14, 15, 16, 17, 18]
const PT = [
  [1, 1, 'H', 1], [18, 1, 'He', 2],
  [1, 2, 'Li', 3], [2, 2, 'Be', 4], [13, 2, 'B', 5], [14, 2, 'C', 6], [15, 2, 'N', 7], [16, 2, 'O', 8], [17, 2, 'F', 9], [18, 2, 'Ne', 10],
  [1, 3, 'Na', 11], [2, 3, 'Mg', 12], [13, 3, 'Al', 13], [14, 3, 'Si', 14], [15, 3, 'P', 15], [16, 3, 'S', 16], [17, 3, 'Cl', 17], [18, 3, 'Ar', 18],
  [1, 4, 'K', 19], [2, 4, 'Ca', 20], [13, 4, 'Ga', 31], [14, 4, 'Ge', 32], [15, 4, 'As', 33], [16, 4, 'Se', 34], [17, 4, 'Br', 35], [18, 4, 'Kr', 36],
]
const ptX = (gi) => 80 + gi * 78 + (gi >= 2 ? 30 : 0)
const ptY = (p) => 90 + (p - 1) * 50
const ptFill = (g) => (g === 1 ? '#fef3c7' : g === 17 ? '#d1fae5' : g === 18 ? '#dbeafe' : '#ffffff')
svg('ch-4-2-1.svg', 760, 360, `
${lbl('Main-group excerpt of the Periodic Table', 80, 32, { s: 21, anchor: 'start' })}
${lbl('Groups 1, 2 and 13-18 shown; groups 3-12 are omitted here.', 80, 53, { s: 13, c: MUTED, anchor: 'start' })}
${PT_GROUPS.map((g, i) => lbl(String(g), ptX(i) + 35, 79, { s: 16, c: MUTED })).join('')}
${PT_GROUPS.map((_, i) => L(ptX(i) + 35, 85, ptX(i) + 35, 292, BORDER, 1, '2 5')).join('')}
${[1, 2, 3, 4].map((p) => lbl(`P${p}`, 50, ptY(p) + 29, { s: 15, c: MUTED })).join('')}
${PT.map(([g, p, e, z]) => {
  const x = ptX(PT_GROUPS.indexOf(g))
  const y = ptY(p)
  return `<rect x="${x}" y="${y}" width="70" height="44" rx="5" fill="${ptFill(g)}" stroke="#cbd5e1" stroke-width="1"/>` +
    lbl(String(z), x + 7, y + 14, { s: 10, c: MUTED, anchor: 'start' }) +
    lbl(e, x + 35, y + 32, { s: 21 })
}).join('')}
${[[80, 318, '#fef3c7', 'Group 1: alkali metals*'], [315, 318, '#d1fae5', 'Group 17: halogens'], [530, 318, '#dbeafe', 'Group 18: noble gases']].map(([x, y, fill, text]) =>
  `<rect x="${x}" y="${y - 13}" width="15" height="15" rx="3" fill="${fill}" stroke="#94a3b8" stroke-width="1"/>` + lbl(text, x + 23, y, { s: 15, anchor: 'start' })
).join('')}
${lbl('* H is a non-metal, not an alkali metal.  Period = number of shells.  Group = valence electrons (+10 for groups 13-18).', 80, 344, { s: 12, c: MUTED, anchor: 'start' })}
`)

/* ============================ 5.3 covalent bonds ============================ */
const covBond = (x1, x2, y, order = 1) => {
  const gap = 6
  const ys = order === 1 ? [y] : order === 2 ? [y - gap / 2, y + gap / 2] : [y - gap, y, y + gap]
  return ys.map((yy) => L(x1, yy, x2, yy, LINE, 2.2)).join('')
}
svg('ch-5-3-1.svg', 640, 340, `
${lbl('single bond', 30, 94, { s: 17, anchor: 'start' })}
${sym('H', '', 270, 100, { s: 34 })}${sym('H', '', 350, 100, { s: 34 })}${covBond(288, 332, 90, 1)}
${sym('H', '2', 470, 94, { s: 20 })}${lbl('1 shared pair', 498, 94, { s: 15, anchor: 'start' })}
${lbl('double bond', 30, 184, { s: 17, anchor: 'start' })}
${sym('O', '', 260, 190, { s: 34 })}${sym('O', '', 360, 190, { s: 34 })}${covBond(278, 342, 180, 2)}
${[248, 256].map((x) => dot(x, 150, 2.6)).join('')}${[248, 256].map((x) => dot(x, 210, 2.6)).join('')}
${[364, 372].map((x) => dot(x, 150, 2.6)).join('')}${[364, 372].map((x) => dot(x, 210, 2.6)).join('')}
${sym('O', '2', 470, 184, { s: 20 })}${lbl('2 shared pairs', 498, 184, { s: 15, anchor: 'start' })}
${lbl('triple bond', 30, 274, { s: 17, anchor: 'start' })}
${sym('N', '', 260, 280, { s: 34 })}${sym('N', '', 360, 280, { s: 34 })}${covBond(278, 342, 270, 3)}
${[252, 260].map((x) => dot(x, 238, 2.6)).join('')}${[360, 368].map((x) => dot(x, 238, 2.6)).join('')}
${sym('N', '2', 470, 274, { s: 20 })}${lbl('3 shared pairs', 498, 274, { s: 15, anchor: 'start' })}
${lbl('Each line is one shared pair, and it counts for both atoms.', 320, 326, { s: 14, c: MUTED })}
`)

/* ============================ 5.4 hydrogen bond ============================ */
const water = (ox, oy, h1x, h1y, h2x, h2y) => {
  const bond = (hx, hy) => {
    const dx = hx - ox
    const dy = hy - oy
    const len = Math.hypot(dx, dy)
    return L(ox + (dx / len) * 26, oy + (dy / len) * 26, hx - (dx / len) * 14, hy - (dy / len) * 14, LINE, 2)
  }
  return bond(h1x, h1y) + bond(h2x, h2y) + lbl('O', ox, oy + 11, { s: 34 }) +
    lbl('H', h1x, h1y + 8, { s: 25 }) + lbl('H', h2x, h2y + 8, { s: 25 })
}
svg('ch-5-4-1.svg', 700, 300, `
${water(220, 175, 165, 132, 275, 132)}
${water(520, 175, 465, 132, 575, 132)}
${L(283, 136, 506, 170, HILITE, 2, '6 4')}
${lbl('hydrogen bond', 390, 132, { s: 15, c: HILITE })}
${eqm('\u03b4+', 290, 116, 17, CATION)}
${eqm('\u03b4\u2212', 196, 206, 17, ANION)}
${eqm('\u03b4+', 590, 116, 17, CATION)}
${eqm('\u03b4\u2212', 496, 206, 17, ANION)}
${lbl('water molecule 1', 220, 252, { s: 14, c: MUTED })}
${lbl('water molecule 2', 520, 252, { s: 14, c: MUTED })}
${lbl('O-H lines are covalent bonds; the dotted line is the attraction between molecules.', 350, 286, { s: 13, c: MUTED })}
`)

/* ============================ 5.5 dative bond ============================ */
svg('ch-5-5-1.svg', 760, 300, `
${lbl('ammonia', 170, 70, { s: 15, c: MUTED })}
${L(170, 165, 128, 108, LINE, 2)}${L(170, 165, 212, 108, LINE, 2)}${L(170, 165, 170, 228, LINE, 2)}
${lbl('N', 170, 176, { s: 34 })}${lbl('H', 128, 116, { s: 25 })}${lbl('H', 212, 116, { s: 25 })}${lbl('H', 170, 236, { s: 25 })}
${dot(190, 165, 3)}${dot(198, 165, 3)}
${circle(282, 165, 17, 'none', MUTED, 1.2)}
${ion('H', '+', 282, 173, { s: 24, c: CATION })}
${lbl('empty 1s orbital', 282, 127, { s: 13, c: MUTED })}
${A(204, 165, 254, 165)}
${lbl('lone pair donated', 229, 198, { s: 14, c: HILITE })}
${A(320, 165, 410, 165, LINE, 1.4, 'm-g')}
${lbl('dative bond', 365, 148, { s: 14, c: MUTED })}
${lbl('ammonium ion', 545, 70, { s: 15, c: MUTED })}
${L(545, 165, 500, 108, LINE, 2)}${L(545, 165, 590, 108, LINE, 2)}${L(545, 165, 500, 222, LINE, 2)}${L(545, 165, 590, 222, LINE, 2)}
${lbl('N', 545, 176, { s: 34 })}${lbl('H', 500, 116, { s: 25 })}${lbl('H', 590, 116, { s: 25 })}${lbl('H', 500, 230, { s: 25 })}${lbl('H', 590, 230, { s: 25 })}
${lbl('+', 565, 172, { s: 18, c: CATION })}
${lbl('After it forms, all four N-H bonds are identical.', 545, 270, { s: 13, c: MUTED })}
`)

/* ============================ 5.6 metallic bond ============================ */
const ionAt = (x, y) => circle(x, y, 24, '#ede9fe', '#c4b5fd', 1.2) + lbl('+', x, y + 8, { s: 22, c: CATION })
svg('ch-5-6-1.svg', 660, 400, `
${[180, 244, 308, 372, 436].map((x) => [100, 164, 228, 292].map((y) => ionAt(x, y)).join('')).join('')}
${[212, 276, 340, 404].map((x) => [132, 196, 260].map((y) => dot(x, y, 4.2)).join('')).join('')}
${A(219, 132, 240, 117, ELECTRON, 1.1, 'm-e')}
${A(347, 260, 368, 245, ELECTRON, 1.1, 'm-e')}
${A(411, 196, 432, 181, ELECTRON, 1.1, 'm-e')}
${lbl('sea of electrons', 308, 344, { s: 15, c: MUTED })}
${circle(80, 368, 10, '#ede9fe', '#c4b5fd', 1.2)}${lbl('+', 80, 374, { s: 12, c: CATION })}
${lbl('positive metal ion (fixed in the lattice)', 98, 373, { s: 13, anchor: 'start' })}
${dot(80, 390, 4)}${lbl('delocalised electron (moves freely)', 98, 395, { s: 13, anchor: 'start' })}
`)

/* ============================ 6.2 pH scale ============================ */
const PH_COLOURS = ['#dc2626', '#dc2626', '#ef4444', '#f97316', '#f59e0b', '#facc15', '#d9f99d', '#22c55e', '#14b8a6', '#0ea5e9', '#3b82f6', '#4f46e5', '#6d28d9', '#7c3aed', '#581c87']
const phX = (i) => 80 + i * (720 / 14) + (720 / 14) / 2
svg('ch-6-2-1.svg', 860, 300, `
${lbl('pH', 50, 132, { s: 18 })}
${PH_COLOURS.map((c, i) => `<rect x="${80 + i * (720 / 14)}" y="96" width="${720 / 14 + 0.4}" height="54" fill="${c}" stroke="${CARD}" stroke-width="1"/>`).join('')}
${PH_COLOURS.map((_, i) => lbl(String(i), phX(i), 86, { s: 16 })).join('')}
${lbl('acidic', 260, 177, { s: 17, c: '#b91c1c' })}
${lbl('neutral', 466, 177, { s: 17, c: '#15803d' })}
${lbl('alkaline', 671, 177, { s: 17, c: '#1d4ed8' })}
${L(436, 190, 496, 190, '#15803d', 2)}
${lbl('lemon (2)', 208, 216, { s: 14, c: MUTED })}
${lbl('water (7)', 466, 216, { s: 14, c: MUTED })}
${lbl('soap (10)', 620, 216, { s: 14, c: MUTED })}
${lbl('bleach (13)', 774, 216, { s: 14, c: MUTED })}
${lbl('higher [H+]  \u00b7  lower pH', 80, 258, { s: 15, anchor: 'start' })}
${lbl('higher [OH\u2212]  \u00b7  higher pH', 800, 258, { s: 15, anchor: 'end' })}
`)

/* ============================ 6.7 titration ============================ */
svg('ch-6-7-1.svg', 560, 480, `
${L(400, 60, 400, 420, LINE, 6)}
${`<rect x="338" y="420" width="132" height="15" rx="3" fill="#e2e8f0" stroke="${LINE}" stroke-width="1.2"/>`}
${L(400, 120, 270, 120, LINE, 5)}
${`<rect x="232" y="112" width="36" height="16" rx="4" fill="none" stroke="${LINE}" stroke-width="1.5"/>`}
${`<rect x="238" y="48" width="24" height="204" rx="3" fill="#ffffff" stroke="${LINE}" stroke-width="1.6"/>`}
${`<rect x="241" y="90" width="18" height="156" fill="#fde68a"/>`}
${Array.from({ length: 10 }, (_, i) => L(230, 80 + i * 16, 238, 80 + i * 16, MUTED, 1)).join('')}
${`<rect x="236" y="250" width="28" height="12" rx="3" fill="${CARD}" stroke="${LINE}" stroke-width="1.4"/>`}
${circle(270, 256, 7, CARD, LINE, 1.4)}
${`<ellipse cx="250" cy="278" rx="3.2" ry="5.5" fill="#fde68a" stroke="#d97706" stroke-width="0.8"/>`}
${`<path d="M238 312 L198 392 L302 392 L262 312 Z" fill="#ffffff" stroke="${LINE}" stroke-width="1.6"/>`}
${`<path d="M219 350 L281 350 L299 388 L201 388 Z" fill="#fbcfe8"/>`}
${L(219, 350, 281, 350, '#db2777', 1.4)}
${`<rect x="180" y="400" width="140" height="14" rx="2" fill="#ffffff" stroke="${BORDER}" stroke-width="1.4"/>`}
${lbl('burette', 222, 62, { s: 16, anchor: 'end' })}
${lbl('acid (known concentration)', 222, 83, { s: 13, c: MUTED, anchor: 'end' })}
${lbl('tap', 310, 260, { s: 15, anchor: 'start' })}
${lbl('conical flask', 180, 332, { s: 16, anchor: 'end' })}
${lbl('25 cm\u00b3 alkali + indicator', 180, 353, { s: 13, c: MUTED, anchor: 'end' })}
${lbl('white tile', 330, 460, { s: 16, anchor: 'start' })}
${lbl('retort stand', 420, 200, { s: 14, c: MUTED, anchor: 'start' })}
${lbl('clamp', 420, 120, { s: 14, c: MUTED, anchor: 'start' })}
`)

/* ============================ 7.4 energy profiles ============================ */
const axes = (ox, title) => `
${lbl(title, ox + 150, 30, { s: 20 })}
${A(ox + 20, 270, ox + 20, 40, LINE, 1.2, 'm-g')}
${A(ox + 20, 270, ox + 310, 270, LINE, 1.2, 'm-g')}
${lbl('energy', ox + 28, 34, { s: 14, c: MUTED, anchor: 'start' })}
${lbl('reaction progress', ox + 310, 292, { s: 14, c: MUTED, anchor: 'end' })}
`
svg('ch-7-4-1.svg', 840, 310, `
${axes(40, 'Exothermic')}
${`<path d="M100 145 C150 145 170 70 220 70 C270 70 290 225 340 225" fill="none" stroke="${LINE}" stroke-width="2.2"/>`}
${L(80, 145, 100, 145, MUTED, 1, '4 4')}${L(80, 225, 348, 225, MUTED, 1, '4 4')}
${lbl('reactants', 104, 137, { s: 14, anchor: 'start' })}
${lbl('products', 275, 242, { s: 14, anchor: 'start' })}
${lbl('peak', 220, 60, { s: 14, c: MUTED })}
${AA(120, 145, 120, 70)}
${mathSub('E', 'a', 112, 108, { anchor: 'end', s: 16 })}
${AA(348, 145, 348, 225)}
${mathSub('\u0394', 'H', 356, 190, { anchor: 'start', s: 16 })}
${lbl('negative', 356, 207, { s: 13, c: MUTED, anchor: 'start' })}
${axes(460, 'Endothermic')}
${`<path d="M520 220 C570 220 590 65 640 65 C690 65 710 120 760 120" fill="none" stroke="${LINE}" stroke-width="2.2"/>`}
${L(500, 220, 520, 220, MUTED, 1, '4 4')}${L(500, 120, 760, 120, MUTED, 1, '4 4')}
${lbl('reactants', 524, 212, { s: 14, anchor: 'start' })}
${lbl('products', 700, 112, { s: 14, anchor: 'start' })}
${lbl('peak', 640, 55, { s: 14, c: MUTED })}
${AA(540, 220, 540, 65)}
${mathSub('E', 'a', 532, 145, { anchor: 'end', s: 16 })}
${AA(750, 220, 750, 120)}
${mathSub('\u0394', 'H', 742, 175, { anchor: 'end', s: 16 })}
${lbl('positive', 742, 192, { s: 13, c: MUTED, anchor: 'end' })}
`)

/* ============================ 8.1 pure metal vs alloy ============================ */
const lattice = (x0, y0, cols, rows, step, r, fill, stroke) =>
  Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) =>
    circle(x0 + col * step, y0 + row * step, r, fill, stroke, 1.2)).join('')).join('')
svg('ch-8-1-1.svg', 760, 360, `
${lbl('Pure metal', 195, 40, { s: 18 })}
${lattice(80, 90, 5, 4, 48, 20, '#dbeafe', '#93c5fd')}
${lbl('same-size atoms: layers slide', 195, 300, { s: 14, c: MUTED })}
${lbl('soft and ductile', 195, 322, { s: 13, c: MUTED })}
${lbl('Alloy', 560, 40, { s: 18 })}
${lattice(430, 90, 5, 4, 48, 20, '#dbeafe', '#93c5fd')}
${[[478, 90], [574, 138], [526, 186], [622, 234]].map(([x, y]) => circle(x, y, 28, '#fde68a', '#f59e0b', 1.4)).join('')}
${lbl('different-size atoms: layers lock', 560, 300, { s: 14, c: MUTED })}
${lbl('harder and stronger', 560, 322, { s: 13, c: MUTED })}
${circle(130, 344, 8, '#dbeafe', '#93c5fd', 1.2)}${lbl('main metal atom', 146, 348, { s: 12, anchor: 'start' })}
${circle(330, 344, 8, '#fde68a', '#f59e0b', 1.2)}${lbl('added element atom', 346, 348, { s: 12, anchor: 'start' })}
`)

/* ============================ shared helpers ============================ */
const panel = (x, y, w, h, fill = '#ffffff', stroke = '#cbd5e1') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`

// Tiny formula renderer: "CH_3COOH" -> CH₃COOH, "H^+" -> H⁺, "dm^-3" -> dm⁻³.
// Latin Modern has no superscript/subscript codepoints, so those glyphs are
// drawn smaller and offset instead of relying on characters the font lacks.
const chem = (str, x, y, { s: size = 16, c = INK, anchor = 'middle' } = {}) => {
  const runs = []
  let plain = ''
  for (let i = 0; i < str.length; i++) {
    if ((str[i] === '_' || str[i] === '^') && i + 1 < str.length) {
      if (plain) runs.push([plain, 1, 0])
      plain = ''
      const token = /^([-+\u2212]?\d{1,2}|[-+\u2212]|[A-Za-z])/.exec(str.slice(i + 1))[0]
      runs.push([token, 0.66, str[i] === '_' ? 0.24 : -0.42])
      i += token.length
    } else plain += str[i]
  }
  if (plain) runs.push([plain, 1, 0])
  const widths = runs.map(([t, k]) => textWidth(t, size * k, fReg))
  const total = widths.reduce((a, b) => a + b, 0)
  let x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  let out = ''
  runs.forEach(([t, k, dy], i) => {
    out += glyphPath(t, x0, y + size * dy, size * k, fReg, c)
    x0 += widths[i]
  })
  return out
}

/* ============================ 2.1 states of matter ============================ */
const particle = (x, y, r = 7) => circle(x, y, r, '#dbeafe', '#60a5fa', 1.2)
const STATE_X = [40, 260, 480]
svg('ch-2-1-1.svg', 720, 320, `
${STATE_X.map((x) => panel(x, 62, 200, 178)).join('')}
${['solid', 'liquid', 'gas'].map((t, i) => lbl(t, STATE_X[i] + 100, 50, { s: 17 })).join('')}
${[0, 1, 2, 3].map((row) => [0, 1, 2, 3, 4].map((col) => particle(100 + col * 20, 121 + row * 20)).join('')).join('')}
${(() => {
  // Liquid: still touching, but no lattice - rows are offset and nudged.
  const jitter = [3, -2, 2, 0, -3, 1]
  let out = ''
  for (let row = 0; row < 5; row++) {
    const off = row % 2 ? 9 : 0
    for (let col = 0; col < 6; col++) out += particle(312 + off + col * 19 + jitter[(row + col) % 6], 113 + row * 19)
  }
  return out
})()}
${[[532, 95], [590, 88], [636, 120], [525, 175], [580, 205], [640, 190]].map(([x, y]) => particle(x, y)).join('')}
${A(542, 93, 566, 82, HILITE, 1.1)}${A(600, 200, 624, 189, HILITE, 1.1)}${A(646, 126, 660, 148, HILITE, 1.1)}
${lbl('packed in order', 140, 264, { s: 14 })}${lbl('vibrates in place', 140, 284, { s: 13, c: MUTED })}
${lbl('packed but random', 360, 264, { s: 14 })}${lbl('slides past each other', 360, 284, { s: 13, c: MUTED })}
${lbl('far apart', 580, 264, { s: 14 })}${lbl('moves fast and freely', 580, 284, { s: 13, c: MUTED })}
`)

/* ============================ 2.2 atomic models ============================ */
const MODEL_X = [110, 275, 440, 605, 770]
const electronsOn = (cx, cy, r, angles, size = 4.2) =>
  angles.map((deg) => {
    const a = (deg * Math.PI) / 180
    return dot(cx + r * Math.cos(a), cy + r * Math.sin(a), size)
  }).join('')
svg('ch-2-2-1.svg', 860, 300, `
${['John Dalton', 'J.J. Thomson', 'Ernest Rutherford', 'Niels Bohr', 'James Chadwick'].map((t, i) => lbl(t, MODEL_X[i], 36, { s: 14.5 })).join('')}
${['1803', '1897', '1911', '1913', '1932'].map((t, i) => lbl(t, MODEL_X[i], 55, { s: 12, c: MUTED })).join('')}
${circle(110, 132, 32, '#e2e8f0', LINE, 1.4)}
${circle(275, 132, 34, '#fee2e2', '#fca5a5', 1.2)}${electronsOn(275, 132, 18, [0, 51, 103, 154, 206, 257, 309], 4)}
${`<circle cx="440" cy="132" r="36" fill="none" stroke="${BORDER}" stroke-width="1" stroke-dasharray="3 4"/>`}
${circle(440, 132, 10, '#fecaca', '#dc2626', 1.4)}${electronsOn(440, 132, 36, [20, 110, 200, 290], 4)}
${circle(605, 132, 9, '#fecaca', '#dc2626', 1.4)}${circle(605, 132, 22, 'none', SHELL, 0.9)}${circle(605, 132, 40, 'none', SHELL, 0.9)}
${electronsOn(605, 132, 22, [-90, 90], 3.6)}${electronsOn(605, 132, 40, [0, 45, 90, 135, 180, 225, 270, 315], 3.6)}
${circle(770, 132, 18, '#fee2e2', '#fca5a5', 1.2)}
${[[764, 127], [771, 124], [766, 138]].map(([x, y]) => dot(x, y, 3.2, PROTON)).join('')}
${[[776, 130], [772, 138], [777, 124]].map(([x, y]) => dot(x, y, 3.2, NEUTRON)).join('')}
${[['a solid sphere,', 'cannot be divided'], ['electrons stuck in a', 'positive sphere'], ['nucleus at the centre,', 'electrons outside'], ['electrons move in', 'fixed shells'], ['nucleus holds protons', 'and neutrons']].map(([a, b], i) =>
  lbl(a, MODEL_X[i], 224, { s: 12, c: MUTED }) + lbl(b, MODEL_X[i], 242, { s: 12, c: MUTED })).join('')}
${dot(330, 274, 3.6, PROTON)}${lbl('proton', 342, 278, { s: 12, anchor: 'start' })}
${dot(412, 274, 3.6, NEUTRON)}${lbl('neutron', 424, 278, { s: 12, anchor: 'start' })}
${dot(500, 274, 3.6, ELECTRON)}${lbl('electron', 512, 278, { s: 12, anchor: 'start' })}
`)

/* ============================ 4.4 group 1 trend ============================ */
svg('ch-4-4-1.svg', 760, 370, `
${lbl('the highlighted electron is the single valence electron', 380, 34, { s: 13, c: MUTED })}
${atom(140, 150, [2, 1], { protons: 3, neutrons: 4, r0: 44, step: 22, eSize: 3.6, highlightLast: true })}
${atom(380, 150, [2, 8, 1], { protons: 11, neutrons: 12, r0: 40, step: 21, eSize: 3.2, highlightLast: true })}
${atom(620, 150, [2, 8, 8, 1], { protons: 19, neutrons: 20, r0: 34, step: 19, eSize: 2.9, highlightLast: true })}
${[['Li', '2.1'], ['Na', '2.8.1'], ['K', '2.8.8.1']].map(([name, arr], i) =>
  lbl(name, [140, 380, 620][i], 278, { s: 19 }) + lbl(arr, [140, 380, 620][i], 298, { s: 13, c: MUTED })).join('')}
${A(90, 332, 670, 332, MUTED, 1.2, 'm-g')}
${lbl('down the group', 380, 322, { s: 13, c: MUTED })}
${lbl('bigger atom, weaker pull on the valence electron, more reactive', 380, 356, { s: 13, c: MUTED })}
`)

/* ============================ 6.3 strong vs weak acid ============================ */
const ionGrid = (x0, y0, filled) =>
  Array.from({ length: 100 }, (_, i) =>
    `<rect x="${x0 + (i % 10) * 9}" y="${y0 + Math.floor(i / 10) * 9}" width="7" height="7" rx="1.5" fill="${filled(i) ? '#3b82f6' : '#cbd5e1'}"/>`).join('')
svg('ch-6-3-1.svg', 820, 300, `
${lbl('HCl - strong acid', 210, 42, { s: 18 })}
${chem('0.1 mol dm^-3; every molecule ionises', 210, 62, { s: 13, c: MUTED })}
${ionGrid(166, 82, () => true)}
${lbl('100 molecules in, 100 ionised', 210, 196, { s: 14 })}
${chem('[H^+] high, pH low', 210, 220, { s: 15 })}
${chem('CH_3COOH - weak acid', 610, 42, { s: 18 })}
${chem('0.1 mol dm^-3; most molecules stay whole', 610, 62, { s: 13, c: MUTED })}
${ionGrid(566, 82, (i) => i === 12 || i === 67)}
${lbl('about 2 in 100 ionise (1.54%)', 610, 196, { s: 14 })}
${chem('[H^+] low, pH higher', 610, 220, { s: 15 })}
${`<rect x="300" y="262" width="10" height="10" rx="2" fill="#3b82f6"/>`}${lbl('ionised', 316, 272, { s: 12, anchor: 'start' })}
${`<rect x="408" y="262" width="10" height="10" rx="2" fill="#cbd5e1"/>`}${lbl('still a molecule', 424, 272, { s: 12, anchor: 'start' })}
`)

/* ============================ 6.9 preparing salts ============================ */
const stepBox = (x, y, lines) => panel(x, y, 170, 56) + lines.map((t, i) => lbl(t, x + 85, y + 24 + i * 18, { s: 12 })).join('')
const labelBox = (y, top, bottom) =>
  panel(40, y, 160, 56, '#eff6ff', '#bfdbfe') + lbl(top, 120, y + 24, { s: 12.5 }) +
  (bottom ? chem(bottom, 120, y + 46, { s: 12.5 }) : '')
const SALT_ROWS = [
  { y: 60, label: labelBox(60, 'Soluble salt:', 'Na, K, NH_4'),
    steps: [['acid + alkali', 'neutralisation'], ['evaporate to', 'saturation'], ['cool, filter', 'and dry']] },
  { y: 158, label: labelBox(158, 'Soluble salt:', 'other metals'),
    steps: [['acid + excess', 'metal/oxide/carbonate'], ['filter off the', 'excess solid'], ['crystallise,', 'filter and dry']] },
  { y: 256, label: labelBox(256, 'Insoluble', 'salt'),
    steps: [['mix two soluble', 'salt solutions'], ['filter the', 'precipitate'], ['rinse and dry', '']] },
]
svg('ch-6-9-1.svg', 820, 390, `
${lbl('The route to a salt depends on whether the salt dissolves', 410, 34, { s: 16 })}
${SALT_ROWS.map(({ y, label, steps }) => [215, 410, 605].map((x, i) => stepBox(x, y, steps[i])).join('') +
  label + A(389, y + 28, 404, y + 28, MUTED, 1.1, 'm-g') + A(584, y + 28, 599, y + 28, MUTED, 1.1, 'm-g')).join('')}
${lbl('An excess of the solid makes sure all the acid reacts;', 410, 344, { s: 13, c: MUTED })}
${lbl('rinse the crystals with only a little cold distilled water.', 410, 364, { s: 13, c: MUTED })}
`)

/* ============================ 7.1 rate curve and tangent ============================ */
svg('ch-7-1-1.svg', 720, 340, `
${A(110, 275, 110, 60, LINE, 1.2, 'm-g')}${A(110, 275, 650, 275, LINE, 1.2, 'm-g')}
${chem('volume of gas (cm^3)', 120, 52, { s: 13, c: MUTED, anchor: 'start' })}
${lbl('time', 642, 296, { s: 13, c: MUTED, anchor: 'end' })}
${`<path d="M110 275 C170 210 220 155 320 128 C420 104 470 84 650 76" fill="none" stroke="${LINE}" stroke-width="2.2"/>`}
${L(155, 222, 255, 144, HILITE, 1.6)}
${L(172, 209, 240, 209, MUTED, 1, '4 4')}${L(240, 209, 240, 156, MUTED, 1, '4 4')}
${dot(200, 187, 3.4, HILITE)}
${L(300, 116, 258, 142, HILITE, 0.9, '3 3')}${lbl('tangent', 306, 111, { s: 13, c: HILITE, anchor: 'start' })}
${eqm('\u0394t', 206, 228, 14, MUTED)}${eqm('\u0394V', 248, 182, 14, MUTED, 'start')}
${lbl('reaction finished', 590, 108, { s: 12, c: MUTED })}
${lbl('gradient of the tangent = rate at that instant', 380, 322, { s: 13, c: MUTED })}
`)

/* ============================ shared: labelled flow box ============================ */
const fbox = (x, y, w, h, lines, { fill = '#ffffff', stroke = '#cbd5e1', s = 12.5 } = {}) => {
  const step = 17
  const top = y + h / 2 + s * 0.35 - ((lines.length - 1) * step) / 2
  return panel(x, y, w, h, fill, stroke) +
    lines.map((t, i) => lbl(t, x + w / 2, top + i * step, { s: i ? 11 : s, c: i ? MUTED : INK })).join('')
}

/* ============================ 1.2 scientific method ============================ */
const SM = [
  ['observe', 'use your five senses'],
  ['infer', 'explain what you saw'],
  ['problem', 'turn it into a question'],
  ['hypothesis', 'a testable statement'],
  ['variables', 'MV, RV and fixed'],
  ['experiment', 'carry out the test'],
  ['data', 'collect and record'],
  ['interpret', 'look for a pattern'],
  ['conclusion', 'accept or reject it'],
  ['report', 'write it up'],
]
const SM_X = (i) => 14 + i * 152
svg('ch-1-2-1.svg', 760, 300, `
${SM.slice(0, 5).map(([t, s], i) => fbox(SM_X(i), 54, 132, 56, [t, s])).join('')}
${SM.slice(5).map(([t, s], i) => fbox(SM_X(4 - i), 186, 132, 56, [t, s])).join('')}
${[0, 1, 2, 3].map((i) => A(SM_X(i) + 134, 82, SM_X(i + 1) - 2, 82, LINE, 1.2, 'm-g')).join('')}
${A(SM_X(4) + 66, 112, SM_X(4) + 66, 184, LINE, 1.2, 'm-g')}
${[4, 3, 2, 1].map((i) => A(SM_X(i) - 2, 214, SM_X(i - 1) + 134, 214, LINE, 1.2, 'm-g')).join('')}
`)

/* ============================ 2.1 changes of state ============================ */
svg('ch-2-1-2.svg', 760, 340, `
${dot(24, 28, 4, HILITE)}${lbl('heat absorbed', 36, 32, { s: 12, c: MUTED, anchor: 'start' })}
${dot(736, 28, 4, LINE)}${lbl('heat released', 724, 32, { s: 12, c: MUTED, anchor: 'end' })}
${fbox(36, 120, 170, 54, ['solid', 'fixed shape and volume'])}
${fbox(295, 120, 170, 54, ['liquid', 'fixed volume, takes the shape'])}
${fbox(554, 120, 170, 54, ['gas', 'fills the whole container'])}
${A(208, 106, 291, 106)}${lbl('melting', 250, 98, { s: 12, c: MUTED })}
${A(467, 106, 550, 106)}${lbl('boiling', 509, 98, { s: 12, c: MUTED })}
${A(291, 196, 208, 196, LINE, 1.2, 'm-g')}${lbl('freezing', 250, 216, { s: 12, c: MUTED })}
${A(550, 196, 467, 196, LINE, 1.2, 'm-g')}${lbl('condensation', 509, 216, { s: 12, c: MUTED })}
${A(121, 252, 639, 252)}${lbl('sublimation - solid turns straight into gas', 380, 244, { s: 12, c: MUTED })}
${A(639, 300, 121, 300, LINE, 1.2, 'm-g')}${lbl('deposition - gas turns straight into solid', 380, 320, { s: 12, c: MUTED })}
`)

/* ============================ 3.2 mole map ============================ */
svg('ch-3-2-1.svg', 760, 350, `
${fbox(40, 120, 205, 56, ['particles', 'atoms, molecules, ions'])}
${fbox(330, 118, 100, 60, ['moles', 'mol'])}
${fbox(515, 120, 205, 56, ['mass', 'g'])}
${chem('× N_A', 290, 126, { s: 12.5, c: MUTED })}
${A(330, 138, 250, 138, LINE, 1.2, 'm-g')}
${chem('÷ N_A', 290, 188, { s: 12.5, c: MUTED })}
${A(250, 166, 330, 166, LINE, 1.2, 'm-g')}
${chem('× molar mass', 472, 126, { s: 12.5, c: MUTED })}
${A(430, 138, 512, 138, LINE, 1.2, 'm-g')}
${chem('÷ molar mass', 472, 188, { s: 12.5, c: MUTED })}
${A(512, 166, 430, 166, LINE, 1.2, 'm-g')}
${panel(300, 258, 160, 62)}${lbl('volume of gas', 380, 283, { s: 12.5 })}${chem('dm^-3 at STP or room', 380, 303, { s: 11, c: MUTED })}
${A(366, 182, 366, 254, LINE, 1.2, 'm-g')}${chem('× molar volume', 352, 208, { s: 12, c: MUTED, anchor: 'end' })}
${A(394, 254, 394, 182, LINE, 1.2, 'm-g')}${chem('÷ molar volume', 408, 236, { s: 12, c: MUTED, anchor: 'start' })}
${chem('STP: 22.4 dm^-3 per mol      room conditions: 24 dm^-3 per mol', 380, 336, { s: 12, c: MUTED })}
`)

/* ============================ 3.3 empirical to molecular ============================ */
svg('ch-3-3-1.svg', 760, 340, `
${fbox(250, 36, 260, 52, ['mass of each element (g)'])}
${A(380, 90, 380, 114, LINE, 1.2, 'm-g')}${lbl('÷ molar mass', 392, 106, { s: 12, c: MUTED, anchor: 'start' })}
${fbox(250, 116, 260, 52, ['moles of each element'])}
${A(380, 170, 380, 194, LINE, 1.2, 'm-g')}${lbl('÷ smallest number of moles', 392, 190, { s: 12, c: MUTED, anchor: 'start' })}
${fbox(230, 196, 240, 52, ['simplest ratio of moles'])}
${A(472, 222, 566, 222, LINE, 1.2, 'm-g')}${lbl('not whole?', 519, 206, { s: 11, c: MUTED })}${lbl('multiply up', 519, 246, { s: 11, c: MUTED })}
${panel(570, 196, 170, 52)}${lbl('EMPIRICAL', 655, 216, { s: 12 })}${lbl('FORMULA', 655, 234, { s: 12 })}
${A(655, 250, 655, 278, LINE, 1.2, 'm-g')}${lbl('× n', 667, 268, { s: 12, c: MUTED, anchor: 'start' })}
${lbl('n = RMM ÷ empirical RMM', 640, 266, { s: 11.5, c: MUTED, anchor: 'end' })}
${panel(570, 282, 170, 52)}${lbl('MOLECULAR', 655, 302, { s: 12 })}${lbl('FORMULA', 655, 320, { s: 12 })}
`)

/* ============================ 4.6 across period 3 ============================ */
const EL3 = [100, 190, 280, 370, 460, 550, 640, 730]
const OXIDE = ['Na_2O', 'MgO', 'Al_2O_3', 'SiO_2', 'P_4O_10', 'SO_3', 'Cl_2O_7', '']
svg('ch-4-6-1.svg', 820, 320, `
${lbl('metal', 190, 42, { s: 13, c: MUTED })}${lbl('metalloid', 370, 42, { s: 13, c: MUTED })}${lbl('non-metal', 560, 42, { s: 13, c: MUTED })}
${L(60, 52, 320, 52, BORDER, 1.4)}${L(330, 52, 410, 52, BORDER, 1.4)}${L(420, 52, 790, 52, BORDER, 1.4)}
${['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'].map((t, i) => lbl(t, EL3[i], 92, { s: 20 })).join('')}
${OXIDE.map((t, i) => (t ? chem(t, EL3[i], 118, { s: 12, c: MUTED }) : lbl('no oxide', EL3[i], 118, { s: 11, c: MUTED }))).join('')}
${lbl('basic oxide', 145, 168, { s: 12.5 })}${L(70, 178, 220, 178, LINE, 1.2)}
${lbl('amphoteric', 280, 168, { s: 12.5 })}${L(246, 178, 314, 178, LINE, 1.2)}
${lbl('acidic oxide', 505, 168, { s: 12.5 })}${L(330, 178, 680, 178, LINE, 1.2)}
${lbl('atomic size decreases', 410, 226, { s: 13 })}${A(60, 242, 760, 242, MUTED, 1.2, 'm-g')}
${lbl('electronegativity increases', 410, 278, { s: 13 })}${A(60, 294, 760, 294, MUTED, 1.2, 'm-g')}
`)

/* ============================ 6.5 concentration conversions ============================ */
svg('ch-6-5-1.svg', 720, 240, `
${panel(70, 56, 220, 60)}${chem('g dm^-3', 180, 84, { s: 16 })}${chem('grams of solute per dm^3', 180, 104, { s: 11, c: MUTED })}
${panel(430, 56, 220, 60)}${chem('mol dm^-3', 540, 84, { s: 16 })}${chem('moles of solute per dm^3', 540, 104, { s: 11, c: MUTED })}
${A(292, 74, 428, 74, LINE, 1.2, 'm-g')}${chem('÷ molar mass', 360, 66, { s: 12, c: MUTED })}
${A(428, 100, 292, 100, LINE, 1.2, 'm-g')}${chem('× molar mass', 360, 122, { s: 12, c: MUTED })}
${chem('n = M × V', 70, 172, { s: 14, anchor: 'start' })}${chem('V in dm^3', 230, 172, { s: 12, c: MUTED, anchor: 'start' })}
${chem('n = M × V ÷ 1000', 70, 202, { s: 14, anchor: 'start' })}${chem('V in cm^3', 300, 202, { s: 12, c: MUTED, anchor: 'start' })}
`)

/* ============================ 6.6 standard solution ============================ */
const SOLN = [
  'Weigh 26.5 g of Na_2CO_3 for 250 cm^3 of 1.0 mol dm^-3.',
  'Dissolve it in about 100 cm^3 of distilled water in a beaker.',
  'Pour it through a funnel into a volumetric flask.',
  'Rinse the beaker, glass rod and funnel into the flask.',
  'Add water to near the mark, then a dropper to the meniscus.',
  'Stopper the flask and invert it several times.',
]
svg('ch-6-6-1.svg', 780, 360, `
${SOLN.map((t, i) => circle(46, 60 + i * 50, 11, '#eff6ff', '#bfdbfe', 1.2) +
  lbl(String(i + 1), 46, 64 + i * 50, { s: 11, c: CATION }) +
  chem(t, 72, 64 + i * 50, { s: 12.5, anchor: 'start' })).join('')}
${L(46, 74, 46, 306, BORDER, 1)}
<clipPath id="flask"><path d="M596 70 L596 150 C596 164 560 176 560 216 C560 250 582 276 610 276 C638 276 660 250 660 216 C660 176 624 164 624 150 L624 70 Z"/></clipPath>
${`<path d="M596 70 L596 150 C596 164 560 176 560 216 C560 250 582 276 610 276 C638 276 660 250 660 216 C660 176 624 164 624 150 L624 70 Z" fill="#ffffff" stroke="${LINE}" stroke-width="1.4"/>`}
<rect x="556" y="148" width="108" height="132" fill="#dbeafe" clip-path="url(#flask)"/>
${`<path d="M596 70 L596 150 C596 164 560 176 560 216 C560 250 582 276 610 276 C638 276 660 250 660 216 C660 176 624 164 624 150 L624 70" fill="none" stroke="${LINE}" stroke-width="1.4"/>`}
${`<path d="M598 152 Q610 146 622 152" stroke="${ELECTRON}" stroke-width="1.3" fill="none"/>`}
${L(624, 148, 658, 148, HILITE, 1.4)}
${lbl('graduation mark', 666, 152, { s: 11.5, anchor: 'start' })}
${lbl('meniscus', 666, 172, { s: 11.5, c: MUTED, anchor: 'start' })}
<rect x="603" y="14" width="14" height="26" rx="4" fill="#e2e8f0" stroke="${LINE}"/>
<path d="M606 40 L610 54 L614 40 Z" fill="#e2e8f0" stroke="${LINE}"/>
${dot(610, 62, 3, ELECTRON)}
${lbl('dropper', 646, 34, { s: 11.5, anchor: 'start' })}
`)

/* ============================ 6.11 cation test tree ============================ */
svg('ch-6-11-1.svg', 820, 380, `
${fbox(300, 20, 220, 56, ['add NaOH drop by drop,', 'then in excess'])}
${L(410, 76, 410, 96, LINE, 1.2)}${L(150, 96, 670, 96, LINE, 1.2)}
${A(150, 96, 150, 108, LINE, 1.2, 'm-g')}${A(410, 96, 410, 108, LINE, 1.2, 'm-g')}${A(670, 96, 670, 108, LINE, 1.2, 'm-g')}
${fbox(25, 112, 250, 58, ['no precipitate', 'gas turns red litmus blue when warmed'])}
${fbox(285, 112, 250, 58, ['white precipitate'])}
${fbox(545, 112, 250, 58, ['coloured precipitate'])}
${A(150, 172, 150, 206, LINE, 1.2, 'm-g')}
${panel(60, 210, 180, 52, '#ecfdf5', '#a7f3d0')}${chem('NH_4^+ confirmed', 150, 241, { s: 13 })}
${A(400, 172, 350, 206, LINE, 1.2, 'm-g')}${A(420, 172, 470, 206, LINE, 1.2, 'm-g')}
${panel(288, 210, 117, 76)}${lbl('dissolves', 346, 232, { s: 11.5 })}${lbl('in excess', 346, 248, { s: 11.5 })}${chem('Zn^2+, Al^3+, Pb^2+', 346, 272, { s: 11.5 })}
${panel(415, 210, 120, 76)}${lbl('insoluble', 475, 232, { s: 11.5 })}${lbl('in excess', 475, 248, { s: 11.5 })}${chem('Mg^2+, Ca^2+', 475, 272, { s: 11.5 })}
${A(670, 172, 670, 206, LINE, 1.2, 'm-g')}
${panel(555, 210, 240, 58)}${chem('Fe^2+ green, Fe^3+ brown, Cu^2+ blue', 675, 244, { s: 11.5 })}
${A(670, 270, 670, 290, LINE, 1.2, 'm-g')}
${panel(555, 292, 240, 58)}${chem('Cu(OH)_2 dissolves in excess NH_3', 675, 316, { s: 11.5 })}${lbl('to a deep blue solution', 675, 334, { s: 11 })}
`)

/* ============================ 8.2 glass mixtures ============================ */
svg('ch-8-2-1.svg', 820, 330, `
${panel(40, 26, 200, 52)}${chem('silica SiO_2', 140, 58, { s: 14 })}
${panel(300, 26, 200, 52)}${chem('soda Na_2CO_3', 400, 58, { s: 14 })}
${panel(560, 26, 200, 52)}${chem('limestone CaCO_3', 660, 58, { s: 14 })}
${A(140, 80, 330, 120, LINE, 1.2, 'm-g')}${A(400, 80, 400, 120, LINE, 1.2, 'm-g')}${A(660, 80, 490, 120, LINE, 1.2, 'm-g')}
${panel(300, 124, 220, 66)}${lbl('soda-lime glass', 410, 150, { s: 14 })}${lbl('cheapest, melts about 1000 °C', 410, 168, { s: 11, c: MUTED })}${lbl('bottles and windows', 410, 184, { s: 11, c: MUTED })}
${A(524, 142, 596, 128, LINE, 1.2, 'm-g')}${A(524, 168, 596, 224, LINE, 1.2, 'm-g')}
${panel(600, 96, 200, 66)}${lbl('borosilicate', 700, 122, { s: 13 })}${chem('add B_2O_3 + Al_2O_3', 700, 141, { s: 11.5, c: MUTED })}${lbl('lab glassware, survives heat', 700, 158, { s: 10.5, c: MUTED })}
${panel(600, 194, 200, 70)}${lbl('lead crystal', 700, 218, { s: 13 })}${lbl('add PbO', 700, 237, { s: 11.5, c: MUTED })}${lbl('dense, sparkles', 700, 256, { s: 10.5, c: MUTED })}
${A(76, 82, 76, 236, LINE, 1.2, 'm-g')}
${panel(40, 238, 240, 62)}${lbl('fused silica', 160, 262, { s: 13 })}${lbl('silica alone, melts about 1800 °C', 160, 284, { s: 11, c: MUTED })}
`)

/* ============================ 8.3 ceramic lattice ============================ */
const net = (x0, y0, cols, rows, step, r = 9) => {
  let out = ''
  for (let c = 0; c < cols; c++) for (let r2 = 0; r2 < rows; r2++) {
    const x = x0 + c * step, y = y0 + r2 * step
    if (c < cols - 1) out += L(x, y, x + step, y, '#c7d2fe', 1.8)
    if (r2 < rows - 1) out += L(x, y, x, y + step, '#c7d2fe', 1.8)
  }
  for (let c = 0; c < cols; c++) for (let r2 = 0; r2 < rows; r2++)
    out += circle(x0 + c * step, y0 + r2 * step, r, '#e0e7ff', '#818cf8', 1.2)
  return out
}
svg('ch-8-3-1.svg', 760, 330, `
${lbl('atoms held by strong ionic and covalent bonds', 380, 34, { s: 13, c: MUTED })}
${panel(40, 56, 260, 170)}${lbl('no force', 170, 78, { s: 12.5, c: MUTED })}
${net(90, 102, 5, 4, 38)}
${panel(400, 56, 320, 170)}${lbl('force applied', 560, 78, { s: 12.5, c: MUTED })}
${A(408, 146, 472, 146, LINE, 1.2, 'm-g')}${A(712, 146, 646, 146, LINE, 1.2, 'm-g')}
${net(488, 102, 2, 4, 38)}${net(578, 108, 2, 4, 38)}
${`<path d="M548 94 L558 116 L548 138 L558 160 L548 182 L558 204" fill="none" stroke="${HILITE}" stroke-width="1.4" stroke-dasharray="3 3"/>`}
${lbl('rows cannot slide, so the bonds break', 560, 250, { s: 11.5, c: MUTED })}
${lbl('hard and high melting: the network must break apart to melt', 380, 282, { s: 12.5, c: MUTED })}
${lbl('does not conduct: the electrons are locked inside the bonds', 380, 308, { s: 12.5, c: MUTED })}
`)

/* ============================ 3.4 anatomy of an equation ============================ */
const chRuns = (str) => {
  const runs = []
  let plain = ''
  for (let i = 0; i < str.length; i++) {
    if ((str[i] === '_' || str[i] === '^') && i + 1 < str.length) {
      if (plain) runs.push([plain, 1, 0])
      plain = ''
      const token = /^([-+\u2212]?\d{1,2}|[-+\u2212]|[A-Za-z])/.exec(str.slice(i + 1))[0]
      runs.push([token, 0.66, str[i] === '_' ? 0.24 : -0.42])
      i += token.length
    } else plain += str[i]
  }
  if (plain) runs.push([plain, 1, 0])
  return runs
}
const chemWidth = (str, s) => chRuns(str).reduce((a, [t, k]) => a + textWidth(t, s * k, fReg), 0)

const EQ_SIZE = 23
const EQ_TOKENS = [['2 ', 1], ['H', 2], ['_2', 3], [' (g) ', 4], ['+ ', 0], ['O_2', 0], [' (g) ', 0], ['\u2192 ', 0], ['2 ', 0], ['H_2O', 5], [' (l)', 0]]
const EQ_TOTAL = EQ_TOKENS.reduce((a, [t]) => a + chemWidth(t, EQ_SIZE), 0)
let eqX = (760 - EQ_TOTAL) / 2
let eqBody = ''
const EQ_MARKS = []
for (const [t, n] of EQ_TOKENS) {
  const w = chemWidth(t, EQ_SIZE)
  eqBody += chem(t, eqX, 132, { s: EQ_SIZE, anchor: 'start' })
  if (n) EQ_MARKS.push([n, eqX + w / 2])
  eqX += w
}
svg('ch-3-4-1.svg', 760, 300, `
${eqBody}
${EQ_MARKS.map(([n, x], i) => {
  const y = [44, 72, 100, 44, 44][i]
  const lx = [x, x + 14, x + 6, x, x][i]
  return circle(lx, y, 9, '#eff6ff', '#bfdbfe', 1.2) + lbl(String(n), lx, y + 4, { s: 10, c: CATION }) +
    L(lx, y + 9, x, 108, BORDER, 1)
}).join('')}
${lbl('1  coefficient - how many molecules (the only part you may change)', 60, 190, { s: 12, anchor: 'start' })}
${lbl('2  element symbol     3  subscript - atoms in one molecule', 60, 216, { s: 12, anchor: 'start' })}
${lbl('4  state symbol: (s) solid, (l) liquid, (g) gas, (aq) aqueous     5  formula of the product', 60, 242, { s: 12, anchor: 'start' })}
`)

/* ============================ 4.1 history of the periodic table ============================ */
const HIST = [
  ['late 1700s', 'Lavoisier', 'four broad groups,', 'not accurate'],
  ['1829', 'Dobereiner', 'triads, the middle', 'mass is the average'],
  ['1864', 'Newlands', 'law of octaves, every', '8th element repeats'],
  ['1869', 'Meyer', 'atomic volume curve,', 'periodicity appears'],
  ['1869', 'Mendeleev', 'rows by atomic mass,', 'gaps predicted'],
  ['1913', 'Moseley', 'rows by proton number,', 'the table used today'],
]
const HX = (i) => 78 + i * 132
svg('ch-4-1-1.svg', 820, 320, `
${L(46, 160, 774, 160, '#cbd5e1', 2)}
${HIST.map(([year, who, l1, l2], i) => {
  const x = HX(i)
  const up = i % 2 === 0
  const sign = up ? 1 : -1
  return dot(x, 160, 5, HILITE) +
    lbl(year, x, 160 - sign * 30, { s: 11, c: MUTED }) +
    lbl(up ? who : l2, x, 160 - sign * 86, { s: up ? 13 : 10.5, c: up ? INK : MUTED }) +
    lbl(l1, x, 160 - sign * 70, { s: 10.5, c: MUTED }) +
    lbl(up ? l2 : who, x, 160 - sign * 52, { s: up ? 10.5 : 13, c: up ? MUTED : INK })
}).join('')}
`)

/* ============================ 4.3 group 18 full shells ============================ */
svg('ch-4-3-1.svg', 760, 300, `
${lbl('every noble gas already has a full outer shell', 380, 34, { s: 13, c: MUTED })}
${atom(150, 138, [2], { protons: 2, neutrons: 2, r0: 38, step: 24, eSize: 3.8 })}
${atom(380, 138, [2, 8], { protons: 10, neutrons: 10, r0: 36, step: 23, eSize: 3.4 })}
${atom(610, 138, [2, 8, 8], { protons: 18, neutrons: 22, r0: 32, step: 21, eSize: 3 })}
${[['helium', '2', 'duplet - full'], ['neon', '2.8', 'octet - full'], ['argon', '2.8.8', 'octet - full']].map(([n, arr, d], i) =>
  lbl(n, [150, 380, 610][i], 228, { s: 14 }) + lbl(arr, [150, 380, 610][i], 246, { s: 11.5, c: MUTED }) +
  lbl(d, [150, 380, 610][i], 266, { s: 11.5, c: d.startsWith('duplet') ? HILITE : MUTED })).join('')}
`)

/* ============================ 4.5 group 17 halogens ============================ */
const HAL = [
  ['F_2', 'fluorine', 'pale yellow', 'gas', '#fef9c3', '#fde047'],
  ['Cl_2', 'chlorine', 'greenish-yellow', 'gas', '#ecfccb', '#a3e635'],
  ['Br_2', 'bromine', 'red-brown', 'liquid', '#fee2e2', '#b91c1c'],
  ['I_2', 'iodine', 'purple-black', 'solid', '#ede9fe', '#4c1d95'],
]
svg('ch-4-5-1.svg', 820, 320, `
${HAL.map(([f, name, colour, state, light, dark], i) => {
  const x = 40 + i * 190
  const jar = `<rect x="${x + 55}" y="40" width="80" height="96" rx="6" fill="#ffffff" stroke="${LINE}" stroke-width="1.2"/>`
  const shape = state === 'gas'
    ? [[x + 78, 64], [x + 106, 60], [x + 92, 88], [x + 114, 104], [x + 76, 112]].map(([cx, cy]) => circle(cx, cy, 7, light, dark, 1.2)).join('')
    : state === 'liquid'
      ? `<path d="M${x + 56} 92 h78 v38 a5 5 0 0 1 -5 5 h-68 a5 5 0 0 1 -5 -5 Z" fill="${dark}" opacity="0.8"/>`
      : `<path d="M${x + 66} 120 l14 -22 14 16 10 -20 20 26 Z" fill="${dark}"/>${circle(x + 96, 74, 6, dark, dark, 1)}`
  return jar + shape +
    chem(f, x + 95, 158, { s: 15 }) + lbl(name, x + 95, 178, { s: 11.5 }) +
    lbl(colour + ', ' + state, x + 95, 196, { s: 10.5, c: MUTED })
}).join('')}
${A(60, 246, 760, 246, MUTED, 1.2, 'm-g')}
${lbl('down the group: gas to liquid to solid, and reactivity falls', 410, 236, { s: 12, c: MUTED })}
${lbl('bigger atom, weaker pull on the incoming electron', 410, 274, { s: 12, c: MUTED })}
`)

/* ============================ 5.1 ionic vs covalent ============================ */
const chip = (x, y, text, label, fill = '#e2e8f0', stroke = LINE) =>
  circle(x, y, 24, fill, stroke, 1.2) + chem(text, x, y + 5, { s: 12.5 }) + lbl(label, x, y + 42, { s: 10.5, c: MUTED })
svg('ch-5-1-1.svg', 760, 340, `
${lbl('atoms react to reach a duplet (2) or an octet (8) in the outer shell', 380, 32, { s: 12.5, c: MUTED })}
${panel(30, 56, 700, 124, '#fafaff', '#ddd6fe')}
${lbl('ionic - the metal transfers its electrons', 56, 78, { s: 12, anchor: 'start' })}
${chip(100, 122, 'Na', 'metal atom, 2.8.1')}
${A(130, 122, 206, 122, CATION, 1.3, 'm-g')}${chem('1 e^-', 168, 110, { s: 11, c: CATION })}
${chip(240, 122, 'Na^+', 'ion, 2.8', '#ede9fe', '#c4b5fd')}
${lbl('and', 304, 126, { s: 12, c: MUTED })}
${chip(368, 122, 'Cl^-', 'non-metal ion, 2.8.8', '#d1fae5', '#6ee7b7')}
${lbl('opposite charges attract: ionic bond', 480, 126, { s: 12, anchor: 'start' })}
${panel(30, 196, 700, 124, '#f0fdf9', '#a7f3d0')}
${lbl('covalent - two non-metals share a pair', 56, 218, { s: 12, anchor: 'start' })}
${chip(100, 262, 'H', 'non-metal atom, 1')}
${lbl('+', 164, 266, { s: 16, c: MUTED })}
${chip(230, 262, 'Cl', 'non-metal atom, 2.8.7')}
${A(260, 262, 334, 262, ANION, 1.3, 'm-g')}${lbl('share a pair', 297, 252, { s: 10.5, c: ANION })}
${chip(404, 262, 'HCl', 'one molecule', '#ffffff', LINE)}
${lbl('shared, not transferred: covalent bond', 480, 266, { s: 12, anchor: 'start' })}
`)

/* ============================ 6.1 dry acid vs acid in water ============================ */
const DRY_SPOTS = [[90, 116], [190, 148], [290, 116], [140, 196], [250, 196]]
const dryMolecules = DRY_SPOTS.map(([x, y]) =>
  circle(x - 13, y, 7, '#e2e8f0', '#94a3b8', 1.1) + circle(x + 13, y, 7, '#e2e8f0', '#94a3b8', 1.1) + L(x - 6, y, x + 6, y, MUTED, 1.2)).join('')
const WET_SPOTS = [[460, 116, '+'], [520, 150, '-'], [590, 112, '-'], [660, 152, '+'], [500, 200, '+'], [610, 204, '-'], [690, 210, '+']]
const wetIons = WET_SPOTS.map(([x, y, sign]) =>
  circle(x, y, 12, sign === '+' ? '#ede9fe' : '#d1fae5', sign === '+' ? '#c4b5fd' : '#6ee7b7', 1.1) +
  lbl(sign, x, y + 5, { s: 12, c: sign === '+' ? CATION : ANION })).join('')
svg('ch-6-1-1.svg', 760, 320, `
${panel(30, 40, 330, 240)}
${panel(400, 40, 330, 240)}
${lbl('dry acid or dry alkali', 195, 68, { s: 13 })}
${lbl('in water', 565, 68, { s: 13 })}
${dryMolecules}
${lbl('molecules stay whole', 195, 232, { s: 12 })}
${lbl('no free H+ or OH-', 195, 252, { s: 12, c: MUTED })}
${lbl('litmus does not change', 195, 272, { s: 11.5, c: MUTED })}
${wetIons}
${lbl('ions free to move', 565, 232, { s: 12 })}
${lbl('free H+ or OH- present', 565, 252, { s: 12, c: MUTED })}
${lbl('litmus changes colour', 565, 272, { s: 11.5, c: MUTED })}
${A(362, 160, 398, 160, MUTED, 1.2, 'm-g')}${lbl('+ water', 380, 148, { s: 10.5, c: MUTED })}
`)

/* ============================ 6.8 salt crystal lattice ============================ */
const ionLattice = (x0, y0, cols, rows, step) => {
  let out = ''
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const plus = (c + r) % 2 === 0
    out += circle(x0 + c * step, y0 + r * step, 15, plus ? '#ede9fe' : '#d1fae5', plus ? '#c4b5fd' : '#6ee7b7', 1.2) +
      lbl(plus ? '+' : '-', x0 + c * step, y0 + r * step + 6, { s: 15, c: plus ? CATION : ANION })
  }
  return out
}
svg('ch-6-8-1.svg', 760, 300, `
${ionLattice(120, 90, 5, 4, 50)}
${lbl('flat faces, straight edges, sharp corners', 120, 54, { s: 11.5, c: MUTED, anchor: 'start' })}
${lbl('the pattern repeats in all three directions', 120, 284, { s: 11.5, c: MUTED, anchor: 'start' })}
${circle(520, 250, 11, '#ede9fe', '#c4b5fd', 1.1)}${lbl('+', 520, 255, { s: 13, c: CATION })}${lbl('cation, from the base or metal', 540, 254, { s: 11, anchor: 'start' })}
${circle(520, 274, 11, '#d1fae5', '#6ee7b7', 1.1)}${lbl('-', 520, 279, { s: 13, c: ANION })}${lbl('anion, from the acid', 540, 278, { s: 11, anchor: 'start' })}
`)

/* ============================ 7.2 surface area ============================ */
const cube = (x, y, s) =>
  `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="#e0e7ff" stroke="#6366f1" stroke-width="1.2"/>`
svg('ch-7-2-1.svg', 820, 320, `
${lbl('same mass of the same solid, cut smaller', 410, 34, { s: 13, c: MUTED })}
${panel(40, 60, 220, 150)}${cube(120, 95, 80)}${lbl('one block', 150, 196, { s: 12 })}
${panel(300, 60, 220, 150)}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => cube(332 + (i % 4) * 40, 100 + Math.floor(i / 4) * 40, 36)).join('')}${lbl('cut into eight', 410, 196, { s: 12 })}
${panel(560, 60, 220, 150)}${Array.from({ length: 36 }, (_, i) => circle(600 + (i % 9) * 20, 96 + Math.floor(i / 9) * 20, 6, '#c7d2fe', '#818cf8', 1)).join('')}${lbl('ground to powder', 670, 196, { s: 12 })}
${[['small surface area', 'slow reaction', 150], ['more surface', 'faster', 410], ['largest surface', 'fastest', 670]].map(([a, b, x]) =>
  lbl(a, x, 232, { s: 11.5, c: MUTED }) + lbl(b, x, 252, { s: 12.5 })).join('')}
${A(60, 290, 760, 290, MUTED, 1.2, 'm-g')}
${lbl('more particles exposed, more collisions per second', 410, 312, { s: 11.5, c: MUTED })}
`)

/* ============================ 8.4 composite materials ============================ */
svg('ch-8-4-1.svg', 820, 300, `
${panel(80, 40, 660, 160, '#f8fafc', '#94a3b8')}
${Array.from({ length: 12 }, (_, i) => `<rect x="${100 + i * 52}" y="56" width="16" height="128" rx="3" fill="#fde68a" stroke="#f59e0b" stroke-width="1"/>`).join('')}
${`<rect x="120" y="220" width="12" height="12" rx="2" fill="#f8fafc" stroke="#94a3b8"/>`}${lbl('matrix - surrounds and binds', 140, 230, { s: 11, anchor: 'start' })}
${`<rect x="470" y="220" width="12" height="12" rx="2" fill="#fde68a" stroke="#f59e0b"/>`}${lbl('strengthening - carries the load', 490, 230, { s: 11, anchor: 'start' })}
${lbl('composite = matrix + strengthening', 410, 262, { s: 13 })}
${lbl('steel bars in concrete, glass fibres in plastic, cellulose in lignin', 410, 286, { s: 11, c: MUTED })}
`)

/* ============================ 5.1.2 standard hydrogen electrode ============================ */
const eqGlyph = (x, y, s = 13, c = INK) => glyphPath('\u21cc', x, y, s, fMath, c)
const SERIES = [
  ['Li^+ + e^-', '\u21cc', 'Li', '-3.04'],
  ['Mg^2+ + 2e^-', '\u21cc', 'Mg', '-2.38'],
  ['Zn^2+ + 2e^-', '\u21cc', 'Zn', '-0.76'],
  ['2H^+ + 2e^-', '\u21cc', 'H_2', '0.00'],
  ['Cu^2+ + 2e^-', '\u21cc', 'Cu', '+0.34'],
  ['Ag^+ + e^-', '\u21cc', 'Ag', '+0.80'],
]
svg('chem-f5-1-2.svg', 820, 360, `
${lbl('standard hydrogen electrode', 210, 40, { s: 15 })}
<rect x="60" y="196" width="300" height="114" fill="#dbeafe"/>
${L(60, 150, 60, 310, '#94a3b8', 1.2)}${L(360, 150, 360, 310, '#94a3b8', 1.2)}${L(60, 310, 360, 310, '#94a3b8', 1.2)}
${chem('1.0 mol dm^-3 H^+', 210, 300, { s: 12, c: MUTED })}
<rect x="195" y="172" width="30" height="96" rx="3" fill="#cbd5e1" stroke="#64748b"/>
${lbl('platinum', 243, 200, { s: 11.5, anchor: 'start' })}${lbl('electrode', 243, 216, { s: 11.5, anchor: 'start' })}
${L(210, 70, 210, 170, '#94a3b8', 3)}
${chem('H_2(g) at 1 atm', 210, 60, { s: 12, c: MUTED })}
${[[186, 190], [234, 206], [180, 224], [240, 244], [188, 258]].map(([x, y]) => dot(x, y, 3.6, '#94a3b8')).join('')}
${chem('2H^+ + 2e^- \u21cc H_2', 210, 336, { s: 13 })}
${lbl('E\u00b0 = 0.00 V by definition', 210, 352, { s: 11.5, c: MUTED })}
${lbl('standard electrode potential series', 640, 40, { s: 15 })}
${L(500, 66, 500, 300, '#cbd5e1', 2)}
${A(482, 290, 482, 80, '#64748b', 1.2, 'm-g')}${lbl('reducing', 470, 150, { s: 11, c: MUTED, anchor: 'end' })}${lbl('power', 470, 166, { s: 11, c: MUTED, anchor: 'end' })}
${A(740, 80, 740, 290, '#64748b', 1.2, 'm-g')}${lbl('oxidising', 752, 150, { s: 11, c: MUTED, anchor: 'start' })}${lbl('power', 752, 166, { s: 11, c: MUTED, anchor: 'start' })}
${SERIES.map(([half, , right, e], i) => {
  const y = 82 + i * 40
  const hw = chemWidth(half, 12.5)
  return dot(500, y, 4, HILITE) + chem(half, 516, y + 5, { s: 12.5, anchor: 'start' }) +
    eqGlyph(516 + hw + 10, y + 5, 13) +
    chem(right, 516 + hw + 34, y + 5, { s: 12.5, anchor: 'start' }) +
    lbl(e, 700, y + 5, { s: 12.5, c: MUTED, anchor: 'end' })
}).join('')}
`)

/* ============================ 5.1.3 daniell cell ============================ */
svg('chem-f5-1-3.svg', 820, 400, `
${lbl('voltaic cell: chemical energy to electrical energy', 410, 34, { s: 14, c: MUTED })}
${L(150, 118, 150, 74, LINE, 1.4)}${L(150, 74, 362, 74, LINE, 1.4)}${L(452, 74, 646, 74, LINE, 1.4)}${L(646, 74, 646, 118, LINE, 1.4)}
${panel(362, 48, 90, 52)}${lbl('1.10 V', 407, 80, { s: 13 })}
${A(210, 74, 290, 74, HILITE, 1.3)}${lbl('e-', 250, 66, { s: 11, c: HILITE })}
${A(560, 74, 480, 74, HILITE, 1.3)}
<rect x="48" y="190" width="230" height="110" fill="#f1f5f9"/>
${L(48, 150, 48, 300, '#94a3b8', 1.2)}${L(278, 150, 278, 300, '#94a3b8', 1.2)}${L(48, 300, 278, 300, '#94a3b8', 1.2)}
${`<rect x="132" y="118" width="24" height="150" rx="3" fill="#cbd5e1" stroke="#475569"/>`}
${chem('ZnSO_4(aq)', 168, 264, { s: 12, c: MUTED, anchor: 'start' })}
<rect x="542" y="190" width="230" height="110" fill="#bfdbfe"/>
${L(542, 150, 542, 300, '#94a3b8', 1.2)}${L(772, 150, 772, 300, '#94a3b8', 1.2)}${L(542, 300, 772, 300, '#94a3b8', 1.2)}
${`<rect x="634" y="118" width="24" height="150" rx="3" fill="#d97706" stroke="#92400e"/>`}
${chem('CuSO_4(aq)', 622, 264, { s: 12, c: MUTED, anchor: 'end' })}
${`<path d="M200 215 C330 62 484 62 614 215" stroke="#e2e8f0" stroke-width="18" fill="none" stroke-linecap="round"/>`}
${`<path d="M200 215 C330 62 484 62 614 215" stroke="#94a3b8" stroke-width="1.6" fill="none"/>`}
${lbl('salt bridge', 407, 116, { s: 11.5, c: MUTED })}${chem('saturated KNO_3', 407, 132, { s: 10.5, c: MUTED })}
${lbl('anode, negative', 163, 322, { s: 12.5 })}${lbl('oxidation', 163, 340, { s: 11, c: MUTED })}
${chem('Zn \u2192 Zn^2+ + 2e^-', 163, 362, { s: 12.5 })}
${lbl('cathode, positive', 657, 322, { s: 12.5 })}${lbl('reduction', 657, 340, { s: 11, c: MUTED })}
${chem('Cu^2+ + 2e^- \u2192 Cu', 657, 362, { s: 12.5 })}
${lbl('zinc plate gets thinner, copper plate gets thicker, blue colour fades', 410, 390, { s: 11.5, c: MUTED })}
`)

/* ============================ 5.1.4 electrolysis of CuSO4 ============================ */
svg('chem-f5-1-4.svg', 820, 380, `
${lbl('electrolysis: electrical energy to chemical energy', 410, 34, { s: 14, c: MUTED })}
${panel(360, 46, 100, 40)}${lbl('battery', 410, 72, { s: 12 })}
${L(280, 120, 280, 66, LINE, 1.4)}${L(280, 66, 360, 66, LINE, 1.4)}${L(460, 66, 540, 66, LINE, 1.4)}${L(540, 120, 540, 66, LINE, 1.4)}
${lbl('+', 520, 60, { s: 14, c: HILITE })}${lbl('\u2212', 300, 60, { s: 14, c: ELECTRON })}
<rect x="172" y="188" width="476" height="140" fill="#bfdbfe"/>
${L(170, 150, 170, 330, '#94a3b8', 1.2)}${L(650, 150, 650, 330, '#94a3b8', 1.2)}${L(170, 330, 650, 330, '#94a3b8', 1.2)}
${`<rect x="268" y="120" width="24" height="180" rx="3" fill="#d97706" stroke="#92400e"/>`}
${`<rect x="528" y="120" width="24" height="180" rx="3" fill="#d97706" stroke="#92400e"/>`}
${chem('CuSO_4(aq)', 410, 300, { s: 12.5, c: MUTED })}
${A(340, 250, 300, 250, CATION, 1.2, 'm-g')}${chem('Cu^2+', 350, 240, { s: 11.5, c: CATION, anchor: 'start' })}
${A(480, 268, 520, 268, ANION, 1.2, 'm-g')}${chem('SO_4^2-', 470, 258, { s: 11.5, c: ANION, anchor: 'end' })}
${lbl('cathode, negative', 280, 350, { s: 12.5 })}${chem('Cu^2+ + 2e^- \u2192 Cu', 280, 370, { s: 12.5 })}
${lbl('anode, positive', 540, 350, { s: 12.5 })}${chem('Cu \u2192 Cu^2+ + 2e^-', 540, 370, { s: 12.5 })}
${lbl('plate gains mass', 160, 214, { s: 11.5, anchor: 'end' })}${lbl('plate loses mass', 660, 214, { s: 11.5, anchor: 'start' })}
`)

/* ============================ 5.3.1 energy level diagrams ============================ */
const profile = (ox, title, up, dH, react, prod) => {
  const rY = up ? 200 : 110
  const pY = up ? 110 : 200
  return panel(ox, 56, 340, 220) + lbl(title, ox + 170, 82, { s: 14 }) +
    A(ox + 40, 250, ox + 40, 100, MUTED, 1.2, 'm-g') + lbl('energy', ox + 40, 92, { s: 11, c: MUTED }) +
    L(ox + 60, rY, ox + 250, rY, LINE, 2) + chem(react, ox + 155, rY - 12, { s: 12.5 }) +
    L(ox + 60, pY, ox + 250, pY, LINE, 2) + chem(prod, ox + 155, pY + 22, { s: 12.5 }) +
    A(ox + 262, rY, ox + 262, pY, up ? ANION : CATION, 1.4, 'm-g') +
    chem(dH, ox + 250, (rY + pY) / 2 + 4, { s: 12, c: up ? ANION : CATION, anchor: 'end' })
}
svg('chem-f5-3-1.svg', 820, 320, `
${profile(30, 'exothermic', false, '\u0394H = \u2212467 kJ mol^-1', 'Mg + H_2SO_4', 'MgSO_4 + H_2')}
${profile(450, 'endothermic', true, '\u0394H = +180 kJ mol^-1', 'N_2 + O_2', '2NO')}
${lbl('heat released, products lower in energy', 200, 298, { s: 11.5, c: MUTED })}
${lbl('heat absorbed, products higher in energy', 620, 298, { s: 11.5, c: MUTED })}
`)

/* ======================= Form 5 helpers ======================= */
// A formula with one part in a second colour, so a functional group stands out
// from the carbon chain it hangs on.
const chemHi = (str, hl, x, y, { s = 15, c = INK, hc = HILITE, anchor = 'middle' } = {}) => {
  const i = str.indexOf(hl)
  const pre = str.slice(0, i)
  const post = str.slice(i + hl.length)
  const total = chemWidth(str, s)
  const x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  const wPre = chemWidth(pre, s)
  return chem(pre, x0, y, { s, c, anchor: 'start' }) +
    chem(hl, x0 + wPre, y, { s, c: hc, anchor: 'start' }) +
    chem(post, x0 + wPre + chemWidth(hl, s), y, { s, c, anchor: 'start' })
}
const chemHiX = (str, hl, s, x, anchor = 'middle') => {
  const total = chemWidth(str, s)
  const x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  return x0 + chemWidth(str.slice(0, str.indexOf(hl)), s)
}

// A structure drawn as text groups joined by drawn bonds: ['CH_3', 1, 'CH_2'].
const BOND = 20
const bondStroke = (x, y, order = 1, c = INK) => {
  const ys = order === 1 ? [y] : order === 2 ? [y - 3.5, y + 3.5] : [y - 6.5, y, y + 6.5]
  return ys.map((yy) => L(x, yy, x + BOND, yy, c, order === 1 ? 1.6 : 1.4)).join('')
}
const chainLine = (segs, x, y, { s = 15, c = INK, anchor = 'middle', hc = INK } = {}) => {
  const widths = segs.map((t) => (typeof t === 'number' ? BOND : chemWidth(t, s)))
  const total = widths.reduce((a, b) => a + b, 0)
  let x0 = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x
  let out = ''
  segs.forEach((t, i) => {
    if (typeof t === 'number') out += bondStroke(x0, y - 4.5, t, t > 1 ? hc : c)
    else out += chem(t, x0, y, { s, c, anchor: 'start' })
    x0 += widths[i]
  })
  return out
}
// Amber badge that names a functional group.
const badge = (x, y, text, { s = 12, c = HILITE, math = false } = {}) => {
  const w = (math ? textWidth(asMath(text), s, fMath) : textWidth(text, s, fReg)) + 26
  return `<rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="7" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.2"/>` +
    (math ? eqm(text, x, y + 5, s, c) : lbl(text, x, y + 5, { s, c }))
}
const zigzag = (x0, y0, n, step, amp, c = LINE, sw = 2.2) => {
  let d = `M${x0} ${y0}`
  for (let i = 1; i < n; i++) d += ` L${x0 + i * step} ${y0 + (i % 2 ? amp : 0)}`
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`
}

/* ============================ 5.2.1 fractional distillation ============================ */
const FRACTIONS = [
  ['gas C_1-C_4', '< 40', 'cooking gas (LPG)'],
  ['petrol C_5-C_9', '40-75', 'fuel for cars'],
  ['naphtha C_5-C_10', '75-150', 'raw material for petrochemicals'],
  ['kerosene C_10-C_16', '160-250', 'fuel for aircraft'],
  ['diesel C_14-C_20', '125-300', 'fuel for lorries and buses'],
  ['lubricating oil C_20-C_50', '300-350', 'lubricants and candles'],
  ['fuel oil C_20-C_70', '350-500', 'fuel for ships and power stations'],
  ['bitumen above C_70', '> 500', 'roads'],
]
const BAND = ['#f8fafc', '#edf1f6', '#e2e8f0', '#d4dce6', '#c3cedb', '#aebccc', '#93a5b9', '#6b7f96']
svg('chem-f5-2-1.svg', 800, 480, `
${FRACTIONS.map(([name, range, use], i) => {
  const by = 62 + i * 46
  return `<rect x="302" y="${by}" width="148" height="46.4" fill="${BAND[i]}"/>` +
    lbl(range, 292, by + 29, { s: 11, c: MUTED, anchor: 'end' }) +
    chem(name, 468, by + 21, { s: 12, anchor: 'start' }) +
    lbl(use, 468, by + 37, { s: 10.5, c: MUTED, anchor: 'start' })
}).join('')}
<rect x="300" y="56" width="152" height="378" rx="6" fill="none" stroke="${LINE}" stroke-width="1.8"/>
${A(240, 424, 240, 66, MUTED, 1.2, 'm-g')}
${lbl('cooler', 240, 50, { s: 11.5, c: MUTED })}${lbl('hotter', 240, 448, { s: 11.5, c: MUTED })}
${A(150, 428, 296, 428, MUTED, 1.3, 'm-g')}${lbl('crude oil, heated', 146, 418, { s: 11.5, c: MUTED, anchor: 'end' })}
${A(376, 54, 376, 28, MUTED, 1.2, 'm-g')}${lbl('gas', 388, 32, { s: 11.5, c: MUTED, anchor: 'start' })}
${lbl('going down: bigger molecules, higher boiling point, darker and more viscous', 400, 470, { s: 11.5, c: MUTED })}
`)

/* ============================ 5.2.2 functional groups ============================ */
const GROUPS = [
  ['alkane', 'C\u2013C', 'CH_3', 1, 'CH_2', 1, 'CH_3', 'single bonds only', 'C_nH_2n+2', false],
  ['alkene', 'C=C', 'CH_2', 2, 'CH', 1, 'CH_3', 'one double bond', 'C_nH_2n', false],
  ['alkyne', 'C\u2261C', 'CH', 3, 'C', 1, 'CH_3', 'one triple bond', 'C_nH_2n-2', true],
  ['alcohol', '\u2013OH', 'CH_3', 1, 'CH_2', 1, 'CH_2', 'the hydroxyl group', 'C_nH_2n+1OH', false],
  ['carboxylic acid', '\u2013COOH', 'CH_3', 1, 'CH_2', 1, 'COOH', 'the carboxyl group', 'C_nH_2n+1COOH', false],
  ['ester', '\u2013COO\u2013', 'CH_3', 1, 'COO', 1, 'C_2H_5', 'the ester link', 'C_nH_2n+1COOC_mH_2m+1', false],
]
svg('chem-f5-2-2.svg', 840, 440, `
${lbl('one functional group decides the chemistry of a whole series', 420, 36, { s: 13, c: MUTED })}
${GROUPS.map((g, i) => {
  const ox = 30 + (i % 3) * 266
  const oy = 62 + Math.floor(i / 3) * 190
  const segs = i === 3 ? [g[2], g[3], g[4], g[5], g[6], 1, 'OH'] : [g[2], g[3], g[4], g[5], g[6]]
  return panel(ox, oy, 246, 170) +
    lbl(g[0], ox + 123, oy + 26, { s: 14 }) +
    badge(ox + 123, oy + 52, g[1], { math: g[9] }) +
    chainLine(segs, ox + 123, oy + 100, { s: 14.5 }) +
    lbl(g[7], ox + 123, oy + 128, { s: 10.5, c: MUTED }) +
    chem(g[8], ox + 123, oy + 150, { s: 10.5, c: MUTED })
}).join('')}
`)

/* ============================ 5.2.3 esterification ============================ */
const EST_S = 21
const acidX = 150
const alcX = 300
const estX = 540
svg('chem-f5-2-3.svg', 800, 300, `
${lbl('a carboxylic acid and an alcohol, warmed with concentrated sulphuric acid', 400, 54, { s: 12, c: MUTED })}
${chemHi('CH_3COOH', 'OH', acidX, 132, { s: EST_S })}
${lbl('+', 228, 132, { s: 18, c: MUTED })}
${chem('C_2H_5O', alcX, 132, { s: EST_S, anchor: 'start' })}
${chem('H', alcX + chemWidth('C_2H_5O', EST_S), 132, { s: EST_S, c: ANION, anchor: 'start' })}
${A(384, 132, 440, 132, LINE, 1.4, 'm-g')}${chem('conc. H_2SO_4', 412, 108, { s: 10.5, c: MUTED })}
${chem('CH_3', estX, 132, { s: EST_S, anchor: 'start' })}
${chem('COO', estX + chemWidth('CH_3', EST_S), 132, { s: EST_S, c: HILITE, anchor: 'start' })}
${chem('C_2H_5', estX + chemWidth('CH_3', EST_S) + chemWidth('COO', EST_S), 132, { s: EST_S, anchor: 'start' })}
${lbl('+', 692, 132, { s: 18, c: MUTED })}
${chem('H_2O', 726, 132, { s: EST_S, c: HILITE })}
${L(chemHiX('CH_3COOH', 'OH', EST_S, acidX), 146, chemHiX('CH_3COOH', 'OH', EST_S, acidX), 168, HILITE, 1, '3 3')}
${lbl('this -OH leaves', chemHiX('CH_3COOH', 'OH', EST_S, acidX) + 6, 184, { s: 10.5, c: HILITE, anchor: 'start' })}
${L(alcX + chemWidth('C_2H_5O', EST_S) + 5, 146, alcX + chemWidth('C_2H_5O', EST_S) + 5, 168, ANION, 1, '3 3')}
${lbl('this -H leaves', alcX + chemWidth('C_2H_5O', EST_S) + 12, 184, { s: 10.5, c: ANION, anchor: 'start' })}
${lbl('ester', estX + 26, 164, { s: 10.5, c: MUTED })}
${lbl('water', 730, 164, { s: 10.5, c: MUTED })}
${lbl('the two pieces leave together as one water molecule', 400, 226, { s: 12 })}
${`<rect x="286" y="250" width="10" height="10" rx="2" fill="${HILITE}"/>`}${lbl('came from the acid', 302, 259, { s: 10.5, anchor: 'start' })}
${`<rect x="446" y="250" width="10" height="10" rx="2" fill="${ANION}"/>`}${lbl('came from the alcohol', 462, 259, { s: 10.5, anchor: 'start' })}
`)

/* ============================ 5.2.4 isomers ============================ */
svg('chem-f5-2-4.svg', 840, 420, `
${lbl('same molecular formula, different structural formula', 420, 34, { s: 13, c: MUTED })}
${panel(30, 56, 370, 300)}${panel(440, 56, 370, 300)}
${chem('chain isomers of C_4H_10', 215, 86, { s: 12.5, c: MUTED })}
${chainLine(['CH_3', 1, 'CH_2', 1, 'CH_2', 1, 'CH_3'], 215, 150, { s: 15 })}
${lbl('butane', 215, 184, { s: 12.5 })}${lbl('straight chain', 215, 202, { s: 10.5, c: MUTED })}
${L(156, 265.5, 205, 265.5, INK, 1.6)}${chem('CH', 215, 270, { s: 15 })}
${L(226, 265.5, 275, 265.5, INK, 1.6)}
${chem('CH_3', 150, 274, { s: 15, anchor: 'end' })}${chem('CH_3', 281, 274, { s: 15, anchor: 'start' })}
${L(215, 256, 215, 236, INK, 1.6)}${chem('CH_3', 215, 230, { s: 15 })}
${lbl('2-methylpropane', 215, 316, { s: 12.5 })}${lbl('branched chain', 215, 334, { s: 10.5, c: MUTED })}
${chem('position isomers of C_4H_8', 625, 86, { s: 12.5, c: MUTED })}
${chainLine(['CH_2', 2, 'CH', 1, 'CH_2', 1, 'CH_3'], 625, 150, { s: 15, hc: HILITE })}
${lbl('but-1-ene', 625, 184, { s: 12.5 })}${lbl('the double bond starts at carbon 1', 625, 202, { s: 10.5, c: MUTED })}
${chainLine(['CH_3', 1, 'CH', 2, 'CH', 1, 'CH_3'], 625, 270, { s: 15, hc: HILITE })}
${lbl('but-2-ene', 625, 304, { s: 12.5 })}${lbl('the double bond is between carbons 2 and 3', 625, 322, { s: 10.5, c: MUTED })}
${lbl('the atoms are the same; only the order they are joined in changes', 420, 398, { s: 11.5, c: MUTED })}
`)

/* ============================ 5.3.2 activation energy profile ============================ */
svg('chem-f5-3-2.svg', 820, 420, `
${lbl('breaking bonds costs energy, forming bonds releases it', 420, 36, { s: 13, c: MUTED })}
${A(90, 340, 90, 66, LINE, 1.2, 'm-g')}${A(90, 340, 760, 340, LINE, 1.2, 'm-g')}
${lbl('energy', 98, 62, { s: 12, c: MUTED, anchor: 'start' })}
${lbl('progress of reaction', 742, 358, { s: 12, c: MUTED, anchor: 'end' })}
${L(96, 268, 744, 268, BORDER, 1, '5 6')}${L(96, 316, 744, 316, BORDER, 1, '5 6')}
${L(300, 96, 198, 96, BORDER, 1, '5 6')}
${`<path d="M120 268 L225 268 C285 268 320 96 390 96 C455 96 500 316 570 316 L744 316" fill="none" stroke="${LINE}" stroke-width="2.4"/>`}
${AA(205, 268, 205, 96)}${mathSub('E', 'a', 215, 172, { s: 15, anchor: 'start' })}${lbl('activation', 215, 192, { s: 10.5, c: MUTED, anchor: 'start' })}${lbl('energy', 215, 206, { s: 10.5, c: MUTED, anchor: 'start' })}
${lbl('reactants', 100, 252, { s: 11.5, c: MUTED, anchor: 'start' })}${chem('H_2 + Cl_2', 100, 234, { s: 12, anchor: 'start' })}
${lbl('products: 2HCl', 400, 334, { s: 11.5, c: MUTED, anchor: 'start' })}
${lbl('bonds are breaking here', 390, 80, { s: 11, c: MUTED })}
${AA(762, 268, 762, 316)}${chem('\u0394H = -185 kJ mol^-1', 754, 300, { s: 12, c: CATION, anchor: 'end' })}
${lbl('the 185 kJ gap is released as heat, so \u0394H is negative', 420, 400, { s: 11.5, c: MUTED })}
`)

/* ============================ 5.3.3 heat of combustion apparatus ============================ */
svg('chem-f5-3-3.svg', 800, 430, `
${lbl('measuring the heat of combustion of an alcohol', 400, 32, { s: 13, c: MUTED })}
<rect x="656" y="40" width="12" height="330" fill="#cbd5e1"/>${`<rect x="612" y="370" width="100" height="14" rx="3" fill="#cbd5e1"/>`}
${`<rect x="440" y="142" width="220" height="8" fill="#94a3b8"/>`}${lbl('clamp', 560, 134, { s: 10.5, c: MUTED })}
${`<rect x="296" y="104" width="136" height="132" rx="6" fill="#e8a06a" stroke="#b45309" stroke-width="1.6"/>`}
${`<rect x="301" y="140" width="126" height="92" fill="#bfdbfe"/>`}
${lbl('copper can (a good heat conductor)', 290, 90, { s: 11, c: MUTED, anchor: 'end' })}
${chem('200 cm^3', 330, 172, { s: 11.5, c: MUTED })}${lbl('of water', 330, 188, { s: 11.5, c: MUTED })}
${`<rect x="392" y="52" width="12" height="150" rx="4" fill="#ffffff" stroke="${LINE}" stroke-width="1.2"/>`}
${circle(398, 208, 8, '#dc2626', '#b91c1c', 1)}${lbl('thermometer', 412, 66, { s: 11.5, anchor: 'start' })}
${`<rect x="266" y="232" width="7" height="140" fill="#cbd5e1"/>`}${`<rect x="470" y="232" width="7" height="140" fill="#cbd5e1"/>`}
${lbl('wind shield', 260, 302, { s: 11, c: MUTED, anchor: 'end' })}
${`<rect x="330" y="288" width="82" height="52" rx="4" fill="#e2e8f0" stroke="${LINE}" stroke-width="1.4"/>`}
${`<rect x="364" y="278" width="14" height="12" fill="#64748b"/>`}
${`<path d="M371 244 C382 256 381 272 371 278 C361 272 360 256 371 244 Z" fill="#fbbf24" stroke="#f59e0b" stroke-width="1"/>`}
${lbl('heat', 390, 268, { s: 10.5, c: HILITE, anchor: 'start' })}
${lbl('spirit lamp, weighed before and after', 371, 404, { s: 11, c: MUTED })}
${lbl('stop when the water has risen 30 \u00b0C, then weigh the lamp again', 400, 428, { s: 11, c: MUTED })}
`)

/* ============================ 5.4.2 vulcanisation ============================ */
const bridge = (x, yTop, yBot) => {
  const m = (yTop + yBot) / 2
  return L(x, yTop + 2, x, m - 14, HILITE, 2) + L(x, m + 12, x, yBot - 2, HILITE, 2) +
    `<rect x="${x - 8}" y="${m - 23}" width="16" height="16" rx="3" fill="${CARD}"/>` +
    `<rect x="${x - 8}" y="${m - 2}" width="16" height="16" rx="3" fill="${CARD}"/>` +
    lbl('S', x, m - 11, { s: 12, c: HILITE }) + lbl('S', x, m + 13, { s: 12, c: HILITE })
}
svg('chem-f5-4-2.svg', 820, 380, `
${panel(30, 56, 360, 244)}${panel(430, 56, 360, 244)}
${lbl('unvulcanised rubber', 210, 84, { s: 13 })}${lbl('vulcanised rubber', 610, 84, { s: 13 })}
${zigzag(60, 130, 10, 32, 22)}${zigzag(60, 225, 10, 32, 22)}
${A(255, 186, 215, 186)}${A(285, 186, 325, 186)}${lbl('chains slide past each other', 270, 172, { s: 10.5, c: MUTED })}
${zigzag(460, 130, 10, 32, 22)}${zigzag(460, 225, 10, 32, 22)}
${bridge(524, 130, 225)}${bridge(620, 152, 247)}${bridge(716, 130, 225)}
${lbl('sulphur bridges', 610, 292, { s: 11, c: HILITE })}
${lbl('soft, and it stays stretched', 210, 322, { s: 11.5, c: MUTED })}
${lbl('holds its shape, springs back', 610, 322, { s: 11.5, c: MUTED })}
${lbl('sulphur joins the chains where the C=C bonds were, so vulcanised rubber also resists oxidation', 410, 352, { s: 11.5, c: MUTED })}
`)

/* ============================ 5.5.1 triglyceride ============================ */
const glyRow = (y, text, x = 62) => chainLine([text, 1, 'OH'], x, y, { s: 14, anchor: 'start' })
const arm = (y) =>
  chem('COO', 514, y, { s: 14, c: HILITE, anchor: 'start' }) +
  L(492, y - 4.5, 512, y - 4.5, INK, 1.6) + L(550, y - 4.5, 570, y - 4.5, INK, 1.6) +
  zigzag(572, y - 9, 6, 22, 14) + lbl('R', 712, y, { s: 14 })
svg('chem-f5-5-1.svg', 820, 340, `
${lbl('one glycerol plus three fatty acids makes one fat or oil molecule', 410, 34, { s: 13, c: MUTED })}
${glyRow(96, 'CH_2')}${glyRow(136, 'CH')}${glyRow(176, 'CH_2')}
${L(68, 104, 68, 124, INK, 1.6)}${L(68, 144, 68, 164, INK, 1.6)}
${lbl('glycerol', 95, 216, { s: 12 })}${lbl('three -OH groups', 95, 234, { s: 10, c: MUTED })}
${lbl('+', 176, 140, { s: 18, c: MUTED })}
${lbl('3 fatty acids', 250, 112, { s: 13 })}${chem('R-COOH', 250, 140, { s: 15 })}
${lbl('long hydrocarbon + COOH', 250, 162, { s: 10, c: MUTED })}
${A(330, 140, 392, 140, LINE, 1.6, 'm-g')}
${lbl('esterification', 361, 116, { s: 10.5, c: MUTED })}${chem('3 H_2O out', 361, 168, { s: 10.5, c: MUTED })}
${arm(96)}${arm(136)}${arm(176)}
${chem('CH_2', 470, 96, { s: 14 })}${chem('CH', 470, 136, { s: 14 })}${chem('CH_2', 470, 176, { s: 14 })}
${L(470, 104, 470, 124, INK, 1.6)}${L(470, 144, 470, 164, INK, 1.6)}
${lbl('triglyceride', 600, 216, { s: 12 })}${lbl('a fat or oil molecule', 600, 234, { s: 10, c: MUTED })}
${lbl('each arm is an ester link: the acid loses its -OH and the glycerol loses an -H, and water comes off', 410, 300, { s: 11.5, c: MUTED })}
`)

/* ============================ 5.5.2 soap micelle ============================ */
const soapIon = (cx, cy, r, a, tail = 62, head = 9) => {
  const rad = (a * Math.PI) / 180
  const c = Math.cos(rad)
  const s2 = Math.sin(rad)
  const hx = cx + (r + tail) * c
  const hy = cy + (r + tail) * s2
  return L(cx + (r + tail - head) * c, cy + (r + tail - head) * s2, cx + r * c * 0.94, cy + r * s2 * 0.94, LINE, 3) +
    circle(hx, hy, head, '#2563eb', '#1d4ed8', 1.2) +
    L(hx - 3.2, hy, hx + 3.2, hy, '#ffffff', 1.5)
}
const micelle = (cx, cy, r, angles, tail = 62, head = 9) =>
  angles.map((a) => soapIon(cx, cy, r, a, tail, head)).join('') + circle(cx, cy, r, '#fde68a', '#f59e0b', 1.6)
svg('chem-f5-5-2.svg', 820, 430, `
${lbl('soap anions surround the grease so water can carry it away', 410, 32, { s: 13, c: MUTED })}
<rect x="60" y="336" width="700" height="52" rx="4" fill="#e2e8f0" stroke="#cbd5e1"/>
${Array.from({ length: 15 }, (_, i) => L(80 + i * 46, 336, 68 + i * 46, 388, '#cbd5e1', 1)).join('')}
${lbl('cloth', 84, 370, { s: 12 })}
${micelle(410, 252, 84, [180, 202, 224, 246, 270, 294, 316, 338, 360])}
${lbl('grease', 410, 258, { s: 13 })}
${A(586, 192, 648, 170)}${micelle(700, 150, 24, [200, 250, 290, 340], 30, 7)}
${lbl('lifted off the cloth and carried away', 700, 224, { s: 10.5, c: MUTED })}
${circle(72, 52, 9, '#2563eb', '#1d4ed8', 1.2)}${L(68.5, 52, 75.5, 52, '#ffffff', 1.6)}
${lbl('head: dissolves in water', 90, 57, { s: 11.5, anchor: 'start' })}
${L(62, 78, 82, 78, LINE, 3)}${lbl('tail: dissolves in grease', 90, 83, { s: 11.5, anchor: 'start' })}
${lbl('water', 120, 300, { s: 12.5, c: MUTED })}
${lbl('heads out, tails in: the droplet floats free and the like charges keep it off the cloth', 410, 412, { s: 11.5, c: MUTED })}
`)

/* ============================ 5.1.5 blast furnace ============================ */
svg('chem-f5-1-5.svg', 880, 480, `
${lbl('iron is extracted by reducing iron ore with carbon', 440, 34, { s: 13.5, c: MUTED })}
${`<path d="M150 96 L306 96 L306 120 L360 196 L360 346 L306 438 L150 438 L96 346 L96 196 L150 120 Z" fill="#ffffff" stroke="${LINE}" stroke-width="2"/>`}
${L(98, 200, 358, 200, BORDER, 1, '4 6')}${L(98, 280, 358, 280, BORDER, 1, '4 6')}
${A(228, 56, 228, 92, MUTED, 1.3, 'm-g')}${lbl('iron ore + coke + limestone', 228, 46, { s: 12 })}
${A(332, 154, 392, 116, MUTED, 1.2, 'm-g')}${lbl('waste gases', 400, 112, { s: 11.5, c: MUTED, anchor: 'start' })}
${`<rect x="112" y="368" width="232" height="22" rx="4" fill="#e2e8f0" stroke="#94a3b8"/>`}${lbl('slag', 228, 384, { s: 11 })}
${`<rect x="130" y="402" width="196" height="28" rx="5" fill="#fde68a" stroke="#f59e0b"/>`}${lbl('molten iron', 228, 421, { s: 11.5 })}
${A(228, 478, 228, 442, MUTED, 1.3, 'm-g')}${lbl('hot air', 216, 470, { s: 11.5, c: MUTED, anchor: 'end' })}
${circle(404, 169, 10, '#eff6ff', '#bfdbfe', 1.2)}${lbl('3', 404, 174, { s: 11, c: CATION })}
${L(346, 169, 392, 169, BORDER, 1, '3 5')}
${lbl('upper: the ore is reduced', 424, 156, { s: 11.5, c: MUTED, anchor: 'start' })}
${chem('Fe_2O_3 + 3CO \u2192 2Fe + 3CO_2', 424, 182, { s: 14, anchor: 'start' })}
${circle(404, 249, 10, '#eff6ff', '#bfdbfe', 1.2)}${lbl('2', 404, 254, { s: 11, c: CATION })}
${L(364, 249, 392, 249, BORDER, 1, '3 5')}
${lbl('middle: carbon monoxide is made', 424, 236, { s: 11.5, c: MUTED, anchor: 'start' })}
${chem('C + CO_2 \u2192 2CO', 424, 262, { s: 14, anchor: 'start' })}
${circle(404, 329, 10, '#eff6ff', '#bfdbfe', 1.2)}${lbl('1', 404, 334, { s: 11, c: CATION })}
${L(364, 329, 392, 329, BORDER, 1, '3 5')}
${lbl('bottom: hot air, about 1600 \u00b0C', 424, 316, { s: 11.5, c: MUTED, anchor: 'start' })}
${chem('C + O_2 \u2192 CO_2', 424, 342, { s: 14, anchor: 'start' })}
${L(318, 409, 392, 409, BORDER, 1, '3 5')}
${lbl('limestone removes the sandy impurity', 424, 396, { s: 11.5, c: MUTED, anchor: 'start' })}
${chem('CaCO_3 \u2192 CaO + CO_2', 424, 422, { s: 13.5, anchor: 'start' })}
${chem('CaO + SiO_2 \u2192 CaSiO_3 (slag)', 424, 446, { s: 13.5, anchor: 'start' })}
`)

/* ============================ 5.1.6 rusting droplet ============================ */
svg('chem-f5-1-6.svg', 840, 480, `
${lbl('rusting is a small chemical cell inside a drop of water', 420, 32, { s: 13.5, c: MUTED })}
${`<path d="M240 340 Q 420 90 600 340 Z" fill="#dbeafe" stroke="#93c5fd" stroke-width="1.6"/>`}
${`<rect x="60" y="340" width="720" height="52" fill="#e2e8f0" stroke="${LINE}" stroke-width="1.6"/>`}
${chem('O_2 from the air', 420, 62, { s: 12, c: HILITE })}
${A(386, 74, 300, 262)}${A(454, 74, 540, 262)}
${lbl('water', 420, 258, { s: 12, c: MUTED })}
${lbl('iron', 92, 374, { s: 12, c: MUTED, anchor: 'start' })}
${A(420, 366, 250, 366, ELECTRON, 1.3, 'm-e')}${A(420, 366, 590, 366, ELECTRON, 1.3, 'm-e')}
${lbl('electrons', 420, 352, { s: 10.5, c: ELECTRON })}
${L(170, 394, 170, 404, BORDER, 1, '3 4')}${L(420, 394, 420, 404, BORDER, 1, '3 4')}${L(670, 394, 670, 404, BORDER, 1, '3 4')}
${lbl('edge: more oxygen', 170, 416, { s: 11, c: MUTED })}${chem('O_2 + 2H_2O + 4e^- \u2192 4OH^-', 170, 438, { s: 12 })}
${lbl('centre: less oxygen', 420, 416, { s: 11, c: MUTED })}${chem('Fe \u2192 Fe^2+ + 2e^-', 420, 438, { s: 12 })}
${lbl('edge: more oxygen', 670, 416, { s: 11, c: MUTED })}${chem('O_2 + 2H_2O + 4e^- \u2192 4OH^-', 670, 438, { s: 12 })}
${chem('Fe^2+ + 2OH^- \u2192 Fe(OH)_2', 280, 468, { s: 12.5 })}
${lbl('which oxygen then turns into rust', 380, 468, { s: 11.5, c: MUTED, anchor: 'start' })}
`)

console.log('chemistry diagrams written')
