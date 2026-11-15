// Regenerates the Biology Form 4 note diagrams. Text is emitted as glyph
// outlines from the Latin Modern fonts, so the SVGs render identically without
// a font dependency. Run: node tools/gen-biology-svgs.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, '..', 'public', 'images')

// The Malay mirror is the same drawing with translated labels.
// Run: BIO_LANG=bm node tools/gen-biology-svgs.mjs -> bio-*.svg becomes bio-*-bm.svg
const LANG = process.env.BIO_LANG === 'bm' ? 'bm' : 'en'

// Labels are drawn as glyph outlines, so a translation has to happen here,
// at the string, not inside the SVG afterwards.
const BM = {
  'Animal cell': 'Sel haiwan',
  'Plant cell': 'Sel tumbuhan',
  'plasma membrane': 'membran plasma',
  nucleus: 'nukleus',
  centriole: 'sentriol',
  lysosome: 'lisosom',
  mitochondrion: 'mitokondrion',
  'small vacuole': 'vakuol kecil',
  'cell wall': 'dinding sel',
  cytoplasm: 'sitoplasma',
  'large vacuole': 'vakuol besar',
  chloroplast: 'kloroplas',
  'Only plant cells have a cell wall, chloroplasts and a large central vacuole.':
    'Hanya sel tumbuhan mempunyai dinding sel, kloroplas dan vakuol besar yang menyimpan sap sel.',
  'extracellular fluid': 'bendalir luar sel',
  'channel protein': 'protein saluran',
  'carrier protein': 'protein pembawa',
  glycolipid: 'glikolipid',
  glycoprotein: 'glikoprotein',
  cholesterol: 'kolesterol',
  'hydrophilic head': 'kepala hidrofilik',
  'hydrophobic tail': 'ekor hidrofobik',
  'phospholipid bilayer': 'dwilapisan fosfolipid',
  'simple diffusion': 'resapan ringkas',
  'high concentration': 'kepekatan tinggi',
  'low concentration': 'kepekatan rendah',
  'through the bilayer': 'melalui dwilapisan',
  osmosis: 'osmosis',
  water: 'air',
  solute: 'zat terlarut',
  'water potential high to low': 'keupayaan air tinggi ke rendah',
  aquaporin: 'akuaporin',
  'facilitated diffusion': 'resapan berbantu',
  'down the gradient, no ATP': 'ikut kecerunan, tanpa ATP',
  high: 'tinggi',
  low: 'rendah',
  'active transport': 'pengangkutan aktif',
  'against the gradient': 'melawan kecerunan',
  'ADP + Pi': 'ADP + Pi',
  glucose: 'glukosa',
  condensation: 'kondensasi',
  'water removed': 'air dibuang',
  maltose: 'maltosa',
  'a glycosidic bond forms': 'ikatan glikosidik terbentuk',
  hydrolysis: 'hidrolisis',
  'water added': 'air ditambah',
  'Condensation joins two monosaccharides and releases water; hydrolysis uses water to split the bond.':
    'Kondensasi mencantum dua monosakarida dan membebaskan air; hidrolisis menggunakan air untuk memecahkan ikatan.',
  substrate: 'substrat',
  'active site': 'tapak aktif',
  products: 'hasil',
  'enzyme + substrate': 'enzim + substrat',
  'enzyme-substrate complex': 'kompleks enzim-substrat',
  'enzyme + products': 'enzim + hasil',
  'The active site is specific, and the enzyme is released unchanged, so it can act again.':
    'Tapak aktif bersifat khusus, dan enzim dibebaskan tanpa berubah, jadi ia boleh bertindak lagi.',
  prophase: 'profasa',
  'chromosomes condense': 'kromosom memendek dan menebal',
  metaphase: 'metafasa',
  'chromosomes line up': 'kromosom berbaris',
  anaphase: 'anafasa',
  'chromatids move apart': 'kromatid berpisah',
  telophase: 'telofasa',
  'two nuclei form': 'dua nukleus terbentuk',
  'diploid, 2n = 4': 'diploid, 2n = 4',
  'meiosis I': 'meiosis I',
  'haploid, n = 2': 'haploid, n = 2',
  'meiosis II': 'meiosis II',
  'four haploid gametes, n = 2': 'empat gamet haploid, n = 2',
  'Meiosis I halves the chromosome number; meiosis II separates the sister chromatids.':
    'Meiosis I mengurangkan bilangan kromosom separuh; meiosis II memisahkan kromatid bersaudara.',
  glycolysis: 'glikolisis',
  '2 pyruvate': '2 piruvat',
  '2 ATP': '2 ATP',
  'pyruvate enters': 'piruvat masuk',
  'pyruvate + O2': 'piruvat + O2',
  'CO2 + H2O + energy': 'CO2 + H2O + tenaga',
  'ADP + phosphate': 'ADP + fosfat',
  'Glycolysis happens in the cytoplasm; the pyruvate is then oxidised inside the mitochondrion.':
    'Glikolisis berlaku di sitoplasma; piruvat kemudian dioksidakan di dalam mitokondrion.',
  'yeast, paddy': 'yis, padi',
  'ethanol + CO2 + energy': 'etanol + CO2 + tenaga',
  'used in bread, beer and wine': 'digunakan untuk roti, bir dan wain',
  'skeletal muscle': 'otot rangka',
  'lactic acid + energy': 'asid laktik + tenaga',
  'builds up during vigorous exercise': 'terkumpul semasa senaman berat',
  'Both routes start with glycolysis, then convert pyruvate without oxygen.':
    'Kedua-dua laluan bermula dengan glikolisis, kemudian menukar piruvat tanpa oksigen.',
  Inhalation: 'Penyedutan',
  Exhalation: 'Penghembusan',
  'ribs move up and out, diaphragm flattens': 'rusuk bergerak ke atas dan keluar, diafragma mendatar',
  'volume increases, pressure falls, air flows in': 'isi padu bertambah, tekanan menurun, udara masuk',
  'ribs move down and in, diaphragm domes up': 'rusuk bergerak ke bawah dan masuk, diafragma melengkung',
  'volume decreases, pressure rises, air flows out': 'isi padu berkurang, tekanan meningkat, udara keluar',
  alveolus: 'alveolus',
  'air sac': 'pundi udara',
  'high O2, low CO2': 'O2 tinggi, CO2 rendah',
  'low O2, high CO2': 'O2 rendah, CO2 tinggi',
  'thin, moist wall': 'dinding nipis dan lembap',
  'from pulmonary artery': 'dari arteri pulmonari',
  'to pulmonary vein': 'ke vena pulmonari',
  'Oxygen diffuses into the blood, carbon dioxide diffuses out, down their partial pressure gradients.':
    'Oksigen meresap masuk ke dalam darah, karbon dioksida meresap keluar, mengikut kecerunan tekanan separa.',
  'The human digestive system': 'Sistem pencernaan manusia',
  mouth: 'mulut',
  oesophagus: 'esofagus',
  stomach: 'perut',
  liver: 'hati',
  gallbladder: 'pundi hempedu',
  pancreas: 'pankreas',
  duodenum: 'duodenum',
  'small intestine': 'usus kecil',
  'large intestine': 'usus besar',
  rectum: 'rektum',
  anus: 'dubur',
  microvilli: 'mikrovilus',
  'epithelium one cell thick': 'epitelium setebal satu sel',
  'goblet cell': 'sel goblet',
  'blood capillary': 'kapilari darah',
  lacteal: 'lakteal',
  'A one-cell-thick epithelium and microvilli shorten the diffusion path and enlarge the surface area.':
    'Epitelium setebal satu sel dan mikrovilus memendekkan laluan resapan serta memperluas luas permukaan.',
  'vena cava': 'vena kava',
  'right atrium': 'atrium kanan',
  'right ventricle': 'ventrikel kanan',
  'pulmonary artery': 'arteri pulmonari',
  aorta: 'aorta',
  'pulmonary vein': 'vena pulmonari',
  'left atrium': 'atrium kiri',
  'left ventricle': 'ventrikel kiri',
  septum: 'septum',
  'Blue carries deoxygenated blood, red carries oxygenated blood.':
    'Biru membawa darah terdeoksigenasi, merah membawa darah teroksigenasi.',
  impulse: 'impuls',
  dendrites: 'dendrit',
  'cell body': 'badan sel',
  axon: 'akson',
  'myelin sheath': 'sarung mielin',
  'node of Ranvier': 'nodus Ranvier',
  'synaptic knob': 'knob sinaps',
  vesicles: 'vesikel',
  'synaptic cleft': 'celah sinaps',
  receptor: 'reseptor',
  'postsynaptic membrane': 'membran pascasinaps',
  'Neurotransmitter crosses the cleft and binds to receptors on the next neurone.':
    'Neurotransmiter merentasi celah dan mengikat reseptor pada neurone seterusnya.',
  glomerulus: 'glomerulus',
  "Bowman's capsule": 'kapsul Bowman',
  'proximal tubule': 'tubul proksimal',
  'loop of Henle': 'gelung Henle',
  'distal tubule': 'tubul distal',
  'collecting duct': 'duktus pengumpul',
  'to the ureter': 'ke ureter',
  'Filtration happens in the glomerulus; useful substances are reabsorbed along the tubule.':
    'Penurasan berlaku di glomerulus; bahan berguna diserap semula di sepanjang tubul.',
  Spermatogenesis: 'Spermatogenesis',
  Oogenesis: 'Oogenesis',
  'four sperm, n': 'empat sperma, n',
  'one ovum and three polar bodies, n': 'satu ovum dan tiga badan kutub, n',
  'Meiosis halves the chromosome number; spermatogenesis gives four gametes, oogenesis gives one.':
    'Meiosis mengurangkan bilangan kromosom separuh; spermatogenesis menghasilkan empat gamet, oogenesis menghasilkan satu.',
  menstruation: 'haid',
  follicle: 'folikel',
  ovulation: 'ovulasi',
  'corpus luteum': 'korpus luteum',
  'hormone level': 'aras hormon',
  day: 'hari',
  endometrium: 'endometrium',
  oestrogen: 'estrogen',
  progesterone: 'progesteron',
}

const tr = (text) => (LANG === 'bm' && BM[text] ? BM[text] : text)

const loadFont = (f) => {
  const buf = readFileSync(join(HERE, 'fonts', f))
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}
const fReg = loadFont('lmroman10-regular.otf')
const fIt = loadFont('lmroman10-italic.otf')
const fMath = loadFont('latinmodern-math.otf')

const GREEK = {
  '\u03b4': '\u{1D6FF}',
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
const RED = '#dc2626'
const BLUE = '#2563eb'
const GREEN = '#059669'
const PURPLE = '#7c3aed'
const AMBER = '#d97706'
const TEAL = '#0891b2'
const PINK = '#db2777'
const LIGHT_RED = '#fee2e2'
const LIGHT_BLUE = '#dbeafe'
const LIGHT_GREEN = '#d1fae5'
const LIGHT_PURPLE = '#ede9fe'
const LIGHT_AMBER = '#fef3c7'
const LIGHT_TEAL = '#cffafe'
const LIGHT_PINK = '#fce7f3'

const defs = `<defs>
<marker id="m-a" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${AMBER}"/></marker>
<marker id="m-g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${LINE}"/></marker>
<marker id="m-r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${RED}"/></marker>
<marker id="m-b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${BLUE}"/></marker>
<marker id="m-p" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${PURPLE}"/></marker>
<marker id="m-t" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${TEAL}"/></marker>
<marker id="m-gr" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="7" refX="6.8" refY="3.5" orient="auto-start-reverse"><path d="M0.8,0 L7.2,3.5 L0.8,7.0 L3.0,3.5 Z" fill="${GREEN}"/></marker>
</defs>`

function svg(name, w, h, body) {
  const file = LANG === 'bm' ? name.replace(/\.svg$/, '-bm.svg') : name
  writeFileSync(join(OUT, file), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none">${defs}
<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="16" fill="${CARD}" stroke="${BORDER}" stroke-width="2"/>
${body}
</svg>
`)
}

const L = (x1, y1, x2, y2, c = LINE, sw = 1, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`
const A = (x1, y1, x2, y2, c = AMBER, w = 1.4, marker = 'm-a') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-end="url(#${marker})"/>`
const AA = (x1, y1, x2, y2, c = LINE, w = 1.2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-start="url(#m-g)" marker-end="url(#m-g)"/>`
const dot = (x, y, r = 3.2, c = TEAL) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const circle = (x, y, r, fill = 'none', c = LINE, sw = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`
const ellipse = (x, y, rx, ry, fill = 'none', c = LINE, sw = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`
const rect = (x, y, w, h, rx, fill = 'none', c = LINE, sw = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`
const path = (d, fill = 'none', c = LINE, sw = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`

const num = (text, x, y, { c = INK, s = 18, anchor = 'middle' } = {}) => {
  const t = tr(text)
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

const smooth = (pts, c = LINE, sw = 1) => {
  const p = [pts[0], ...pts, pts[pts.length - 1]]
  let d = `M ${p[1][0]},${p[1][1]}`
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, y0] = p[i - 1]
    const [x1, y1] = p[i]
    const [x2, y2] = p[i + 1]
    const [x3, y3] = p[i + 2]
    d += ` C ${(x1 + (x2 - x0) / 6).toFixed(1)},${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)},${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2},${y2}`
  }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`
}

const hexagon = (x, y, r, fill, c, sw = 1.2) => {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return `<polygon points="${pts}" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`
}

const square = (x, y, s, fill, c, sw = 1.2) => rect(x - s / 2, y - s / 2, s, s, 2, fill, c, sw)
const triangle = (x, y, s, fill, c, sw = 1.2) =>
  `<polygon points="${x},${y - s} ${x - s},${y + s} ${x + s},${y + s}" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`

// A simplified phospholipid bilayer band. Heads face outwards, tails meet in
// the middle. `gap` is the half-thickness of the hydrophobic core.
const bilayer = (x1, x2, y, { gap = 18, step = 16, head = 4.5 } = {}) => {
  let out = ''
  for (let x = x1; x <= x2; x += step) {
    out += circle(x, y - gap, head, LIGHT_TEAL, TEAL, 0.8)
    out += circle(x, y + gap, head, LIGHT_TEAL, TEAL, 0.8)
    out += path(`M${x - 1.5},${y - gap + 4} C${x - 4},${y - gap / 2} ${x + 2},${y - gap / 3} ${x - 1},${y}`, 'none', MUTED, 0.9)
    out += path(`M${x + 1.5},${y - gap + 4} C${x + 4},${y - gap / 2} ${x - 2},${y - gap / 3} ${x + 1},${y}`, 'none', MUTED, 0.9)
    out += path(`M${x - 1.5},${y + gap - 4} C${x - 4},${y + gap / 2} ${x + 2},${y + gap / 3} ${x - 1},${y}`, 'none', MUTED, 0.9)
    out += path(`M${x + 1.5},${y + gap - 4} C${x + 4},${y + gap / 2} ${x - 2},${y + gap / 3} ${x + 1},${y}`, 'none', MUTED, 0.9)
  }
  return out
}

/* ============================ 2.1 plant and animal cell ============================ */
const lead = (x1, y1, x2, y2) => L(x1, y1, x2, y2, MUTED, 0.8, '3 3')

svg('bio-2-1-1.svg', 760, 600, `
${lbl('Animal cell', 380, 40, { s: 17, c: MUTED })}
${ellipse(380, 176, 148, 100, LIGHT_PINK, LINE, 1.4)}
${circle(335, 152, 32, LIGHT_PURPLE, PURPLE, 1.4)}
${circle(343, 146, 10, PURPLE)}
${ellipse(455, 206, 24, 12, LIGHT_RED, RED, 1.3)}
${path('M437,206 l6,-6 l5,12 l6,-12 l5,6', 'none', RED, 1.1)}
${circle(392, 234, 14, LIGHT_BLUE, BLUE, 1.2)}
${circle(470, 130, 10, LIGHT_PURPLE, PURPLE, 1.2)}
${dot(467, 128, 2.4, PURPLE)}${dot(473, 133, 2.4, PURPLE)}
${L(292, 204, 300, 224, LINE, 2.2)}${L(304, 200, 312, 220, LINE, 2.2)}
${path('M300,262 q12,-12 24,0 q12,12 24,0', 'none', MUTED, 1.5)}
${dot(268, 214, 2, MUTED)}${dot(420, 96, 2, MUTED)}${dot(500, 238, 2, MUTED)}${dot(360, 250, 2, MUTED)}
${lbl('plasma membrane', 212, 100, { s: 15, anchor: 'end' })}${lead(216, 104, 262, 122)}
${lbl('nucleus', 212, 150, { s: 15, anchor: 'end' })}${lead(216, 152, 300, 152)}
${lbl('centriole', 212, 214, { s: 15, anchor: 'end' })}${lead(216, 214, 288, 212)}
${lbl('lysosome', 548, 130, { s: 15 })}${lead(544, 130, 482, 130)}
${lbl('mitochondrion', 548, 206, { s: 15 })}${lead(544, 206, 481, 206)}
${lbl('small vacuole', 392, 296, { s: 15 })}${lead(392, 288, 392, 249)}

${lbl('Plant cell', 380, 334, { s: 17, c: MUTED })}
${rect(250, 352, 260, 190, 14, LIGHT_GREEN, GREEN, 2.6)}
${rect(258, 360, 244, 174, 10, '#ecfdf5', TEAL, 1.2)}
${circle(312, 412, 26, LIGHT_PURPLE, PURPLE, 1.3)}
${circle(319, 406, 8, PURPLE)}
${rect(352, 390, 128, 118, 18, LIGHT_BLUE, BLUE, 1.2)}
${ellipse(300, 478, 16, 8, LIGHT_GREEN, GREEN, 1.2)}
${L(288, 475, 312, 475, GREEN, 1)}${L(290, 481, 310, 481, GREEN, 1)}
${ellipse(486, 466, 16, 8, LIGHT_GREEN, GREEN, 1.2)}
${L(474, 463, 498, 463, GREEN, 1)}${L(476, 469, 496, 469, GREEN, 1)}
${ellipse(490, 382, 15, 7, LIGHT_RED, RED, 1.2)}
${path('M478,382 l4,-4 l4,8 l4,-8 l4,4', 'none', RED, 1)}
${ellipse(420, 524, 15, 7, LIGHT_RED, RED, 1.2)}
${path('M408,524 l4,-4 l4,8 l4,-8 l4,4', 'none', RED, 1)}
${path('M330,530 q12,-12 24,0 q12,12 24,0', 'none', MUTED, 1.4)}
${lbl('cell wall', 234, 372, { s: 15, anchor: 'end' })}${lead(238, 374, 256, 378)}
${lbl('nucleus', 234, 412, { s: 15, anchor: 'end' })}${lead(238, 412, 284, 412)}
${lbl('cytoplasm', 234, 500, { s: 15, anchor: 'end' })}${lead(238, 498, 266, 452)}
${lbl('mitochondrion', 526, 382, { s: 15, anchor: 'start' })}${lead(522, 382, 508, 382)}
${lbl('large vacuole', 526, 440, { s: 15, anchor: 'start' })}${lead(522, 440, 484, 440)}
${lbl('chloroplast', 526, 484, { s: 15, anchor: 'start' })}${lead(522, 482, 506, 468)}
${lbl('Only plant cells have a cell wall, chloroplasts and a large central vacuole.', 380, 578, { s: 13, c: MUTED })}
`)

/* ============================ 3.1 fluid mosaic membrane ============================ */
svg('bio-3-1-1.svg', 760, 380, `
${lbl('extracellular fluid', 380, 44, { s: 15, c: MUTED })}
${bilayer(70, 700, 190, { gap: 26, step: 15 })}
${rect(240, 132, 11, 116, 4, LIGHT_PURPLE, PURPLE, 1.2)}
${rect(255, 132, 11, 116, 4, LIGHT_PURPLE, PURPLE, 1.2)}
${lbl('channel protein', 253, 116, { s: 15 })}
${lead(253, 122, 253, 130)}
${path('M400,132 q20,0 20,26 l0,46 q0,26 -20,26 q-20,0 -20,-26 l0,-46 q0,-26 20,-26 Z', LIGHT_PURPLE, PURPLE, 1.3)}
${lbl('carrier protein', 400, 116, { s: 15 })}
${lead(400, 122, 400, 130)}
${rect(492, 168, 16, 42, 6, LIGHT_PURPLE, PURPLE, 1.2)}
${hexagon(500, 152, 8, LIGHT_AMBER, AMBER, 1)}
${hexagon(513, 138, 8, LIGHT_AMBER, AMBER, 1)}
${lbl('glycolipid', 500, 116, { s: 15 })}
${lead(500, 122, 500, 142)}
${rect(612, 132, 26, 116, 8, LIGHT_PURPLE, PURPLE, 1.2)}
${hexagon(620, 112, 9, LIGHT_AMBER, AMBER, 1)}
${hexagon(631, 94, 9, LIGHT_AMBER, AMBER, 1)}
${hexagon(620, 76, 9, LIGHT_AMBER, AMBER, 1)}
${lbl('glycoprotein', 620, 58, { s: 15 })}
${lead(620, 64, 623, 66)}
${ellipse(340, 190, 13, 7, LIGHT_AMBER, AMBER, 1.2)}
${lbl('cholesterol', 340, 268, { s: 15 })}
${lead(340, 260, 340, 198)}
${circle(96, 286, 5, LIGHT_TEAL, TEAL, 1)}
${lbl('hydrophilic head', 110, 291, { s: 13, c: LINE, anchor: 'start' })}
${path('M92,312 C88,306 96,302 92,298 M100,312 C104,306 96,302 100,298', 'none', MUTED, 0.9)}
${lbl('hydrophobic tail', 110, 313, { s: 13, c: LINE, anchor: 'start' })}
${lbl('phospholipid bilayer', 420, 300, { s: 15 })}
${lbl('cytoplasm', 420, 348, { s: 15, c: MUTED })}
`)

/* ============================ 3.2 transport across the membrane ============================ */
const panel = (x, y, w, h, title, colour) => rect(x, y, w, h, 12, '#ffffff', BORDER, 1.2) + lbl(title, x + 16, y + 25, { s: 15, c: colour, anchor: 'start' })
const membrane = (x1, x2, y) => bilayer(x1, x2, y, { gap: 13, step: 13, head: 3.6 })
svg('bio-3-2-1.svg', 760, 520, `
${panel(18, 16, 350, 236, 'simple diffusion', BLUE)}
${membrane(34, 352, 132)}
${dot(70, 66, 4, RED)}${dot(160, 90, 4, RED)}${dot(250, 60, 4, RED)}${dot(320, 88, 4, RED)}
${dot(70, 206, 4, RED)}${dot(160, 218, 4, RED)}${dot(250, 200, 4, RED)}
${A(90, 92, 90, 122, RED, 1.2, 'm-r')}
${A(310, 92, 310, 122, RED, 1.2, 'm-r')}
${lbl('high concentration', 200, 76, { s: 12, c: MUTED })}
${lbl('low concentration', 200, 188, { s: 12, c: MUTED })}
${lbl('through the bilayer', 200, 236, { s: 12, c: MUTED })}

${panel(392, 16, 350, 236, 'osmosis', TEAL)}
${membrane(408, 726, 132)}
${circle(450, 70, 4.5, LIGHT_BLUE, BLUE, 1)}${circle(505, 88, 4.5, LIGHT_BLUE, BLUE, 1)}${circle(560, 62, 4.5, LIGHT_BLUE, BLUE, 1)}${circle(668, 88, 4.5, LIGHT_BLUE, BLUE, 1)}
${square(470, 200, 12, LIGHT_GREEN, GREEN)}${square(540, 214, 12, LIGHT_GREEN, GREEN)}${square(620, 200, 12, LIGHT_GREEN, GREEN)}${square(690, 214, 12, LIGHT_GREEN, GREEN)}
${rect(590, 104, 24, 56, 9, LIGHT_PURPLE, PURPLE, 1.3)}
${A(602, 86, 602, 102, BLUE, 1.4, 'm-b')}
${lbl('water', 702, 58, { s: 12, c: BLUE, anchor: 'end' })}
${lbl('solute', 660, 240, { s: 12, c: GREEN })}
${lbl('water potential high to low', 500, 240, { s: 12, c: MUTED })}
${lbl('aquaporin', 602, 172, { s: 12, c: PURPLE })}

${panel(18, 268, 350, 236, 'facilitated diffusion', PURPLE)}
${membrane(34, 352, 384)}
${square(80, 330, 14, LIGHT_AMBER, AMBER)}${square(170, 316, 14, LIGHT_AMBER, AMBER)}${square(260, 330, 14, LIGHT_AMBER, AMBER)}
${square(110, 468, 14, LIGHT_AMBER, AMBER)}
${path('M210,352 q12,0 12,14 l0,20 q0,14 -12,14 q-12,0 -12,-14 l0,-20 q0,-14 12,-14 Z', LIGHT_PURPLE, PURPLE, 1.2)}
${A(210, 336, 210, 352, AMBER, 1.3, 'm-a')}
${lbl('carrier protein', 210, 440, { s: 12 })}
${lbl('down the gradient, no ATP', 210, 486, { s: 12, c: MUTED })}
${lbl('high', 332, 322, { s: 11, c: MUTED })}
${lbl('low', 332, 462, { s: 11, c: MUTED })}

${panel(392, 268, 350, 236, 'active transport', RED)}
${membrane(408, 726, 384)}
${triangle(460, 318, 7, LIGHT_RED, RED)}${triangle(600, 314, 7, LIGHT_RED, RED)}
${triangle(450, 462, 7, LIGHT_RED, RED)}${triangle(520, 478, 7, LIGHT_RED, RED)}${triangle(600, 460, 7, LIGHT_RED, RED)}${triangle(668, 476, 7, LIGHT_RED, RED)}
${path('M552,352 q12,0 12,14 l0,20 q0,14 -12,14 q-12,0 -12,-14 l0,-20 q0,-14 12,-14 Z', LIGHT_PURPLE, PURPLE, 1.2)}
${A(552, 410, 552, 446, RED, 1.4, 'm-r')}
${lbl('against the gradient', 552, 492, { s: 12, c: MUTED })}
${lbl('ATP', 662, 420, { s: 13, c: AMBER })}
${lbl('ADP + Pi', 662, 440, { s: 11, c: MUTED })}
${A(628, 414, 590, 410, AMBER, 1.2, 'm-a')}
${lbl('low', 706, 320, { s: 11, c: MUTED })}
${lbl('high', 706, 464, { s: 11, c: MUTED })}
`)

/* ============================ 4.2 condensation and hydrolysis ============================ */
const triangleDown = (x, y, s, fill, c, sw = 1.2) =>
  `<polygon points="${x - s},${y - s} ${x + s},${y - s} ${x},${y + s}" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`
const sugar = (x, y, r = 24) =>
  hexagon(x, y, r, LIGHT_BLUE, BLUE, 1.4) + lbl('O', x + r * 0.72 + 5, y - r * 0.5 + 4, { s: 11, c: RED })
const water = (x, y, c = BLUE, s = 18) =>
  lbl('H', x - 17, y, { s, c }) + lbl('2', x - 7, y + 6, { s: s * 0.66, c }) + lbl('O', x + 5, y, { s, c })

svg('bio-4-2-1.svg', 760, 390, `
${sugar(85, 118)}${lbl('glucose', 85, 170, { s: 14, c: MUTED })}
${lbl('+', 128, 126, { s: 18 })}
${sugar(170, 118)}${lbl('glucose', 170, 170, { s: 14, c: MUTED })}
${A(204, 118, 256, 118, AMBER, 1.4, 'm-a')}
${lbl('condensation', 230, 98, { s: 13, c: AMBER })}
${lbl('water removed', 230, 144, { s: 12, c: MUTED })}
${sugar(310, 118)}${sugar(368, 118)}
${lbl('O', 339, 126, { s: 12, c: RED })}
${lbl('maltose', 339, 170, { s: 14, c: MUTED })}
${lbl('+', 414, 126, { s: 18 })}${water(447, 118)}
${lbl('a glycosidic bond forms', 339, 198, { s: 12, c: MUTED })}

${sugar(85, 282)}${sugar(143, 282)}${lbl('O', 114, 290, { s: 12, c: RED })}
${lbl('maltose', 114, 334, { s: 14, c: MUTED })}
${lbl('+', 186, 290, { s: 18 })}${water(219, 282)}
${A(256, 282, 308, 282, TEAL, 1.4, 'm-t')}
${lbl('hydrolysis', 282, 262, { s: 13, c: TEAL })}
${lbl('water added', 282, 308, { s: 12, c: MUTED })}
${sugar(366, 282)}${lbl('+', 408, 290, { s: 18 })}${sugar(444, 282)}
${lbl('glucose', 366, 334, { s: 14, c: MUTED })}${lbl('glucose', 444, 334, { s: 14, c: MUTED })}
${lbl('Condensation joins two monosaccharides and releases water; hydrolysis uses water to split the bond.', 380, 370, { s: 13, c: MUTED })}
`)

/* ============================ 5.2 enzyme action ============================ */
const enzymeBody = (x, y = 168) =>
  rect(x - 46, y, 92, 64, 12, LIGHT_GREEN, GREEN, 1.6) +
  `<polygon points="${x - 18},${y} ${x},${y + 26} ${x + 18},${y}" fill="#ffffff"/>` +
  L(x - 18, y, x, y + 26, GREEN, 1.6) + L(x, y + 26, x + 18, y, GREEN, 1.6)

svg('bio-5-2-1.svg', 760, 330, `
${enzymeBody(120)}${triangleDown(120, 140, 17, LIGHT_RED, RED)}
${lbl('substrate', 120, 108, { s: 13, c: RED })}
${enzymeBody(340)}${triangleDown(340, 178, 17, LIGHT_RED, RED)}
${lbl('active site', 252, 146, { s: 13, c: GREEN, anchor: 'end' })}${lead(256, 150, 304, 174)}
${enzymeBody(560)}
${square(546, 130, 18, LIGHT_RED, RED)}${circle(578, 130, 9, LIGHT_RED, RED, 1.2)}
${lbl('products', 562, 100, { s: 13, c: RED })}
${A(180, 200, 232, 200, AMBER, 1.4, 'm-a')}
${A(400, 200, 452, 200, AMBER, 1.4, 'm-a')}
${lbl('enzyme + substrate', 120, 266, { s: 14 })}
${lbl('enzyme-substrate complex', 340, 266, { s: 14 })}
${lbl('enzyme + products', 560, 266, { s: 14 })}
${lbl('The active site is specific, and the enzyme is released unchanged, so it can act again.', 380, 306, { s: 13, c: MUTED })}
`)

/* ============================ 6.2 mitosis ============================ */
const xchrom = (x, y, a = 0, c = RED, len = 15) => {
  const r = (a * Math.PI) / 180
  const dx = Math.cos(r) * len
  const dy = Math.sin(r) * len
  return L(x - dx, y - dy, x + dx, y + dy, c, 4.2) + L(x - dy, y + dx, x + dy, y - dx, c, 4.2)
}
const spindle = (x1, y1, x2, y2) => L(x1, y1, x2, y2, '#cbd5e1', 0.9, '3 3')
svg('bio-6-2-1.svg', 760, 250, `
${circle(105, 105, 60, LIGHT_PINK, LINE, 1.4)}
${xchrom(80, 80, 25)}${xchrom(126, 82, -20)}${xchrom(84, 128, -15)}${xchrom(126, 126, 30)}
${lbl('prophase', 105, 200, { s: 15 })}
${lbl('chromosomes condense', 105, 222, { s: 12, c: MUTED })}

${circle(290, 105, 60, LIGHT_PINK, LINE, 1.4)}
${L(290, 47, 258, 105, '#cbd5e1', 0.9, '3 3')}${L(290, 47, 322, 105, '#cbd5e1', 0.9, '3 3')}
${L(290, 163, 258, 105, '#cbd5e1', 0.9, '3 3')}${L(290, 163, 322, 105, '#cbd5e1', 0.9, '3 3')}
${xchrom(256, 105, 40, RED, 9)}${xchrom(278, 105, -40, RED, 9)}${xchrom(300, 105, 40, RED, 9)}${xchrom(322, 105, -40, RED, 9)}
${lbl('metaphase', 290, 200, { s: 15 })}
${lbl('chromosomes line up', 290, 222, { s: 12, c: MUTED })}

${circle(475, 105, 60, LIGHT_PINK, LINE, 1.4)}
${A(475, 60, 475, 88, MUTED, 1, 'm-g')}${A(475, 150, 475, 122, MUTED, 1, 'm-g')}
${path('M446,70 L458,88 L446,104', 'none', RED, 4.2)}${path('M504,70 L492,88 L504,104', 'none', RED, 4.2)}
${path('M446,140 L458,122 L446,106', 'none', RED, 4.2)}${path('M504,140 L492,122 L504,106', 'none', RED, 4.2)}
${lbl('anaphase', 475, 200, { s: 15 })}
${lbl('chromatids move apart', 475, 222, { s: 12, c: MUTED })}

${circle(645, 105, 34, LIGHT_PINK, LINE, 1.4)}${circle(683, 105, 34, LIGHT_PINK, LINE, 1.4)}
${circle(645, 105, 17, LIGHT_PURPLE, PURPLE, 1.2)}${circle(683, 105, 17, LIGHT_PURPLE, PURPLE, 1.2)}
${dot(640, 100, 2.4, PURPLE)}${dot(650, 110, 2.4, PURPLE)}${dot(678, 100, 2.4, PURPLE)}${dot(688, 112, 2.4, PURPLE)}
${lbl('telophase', 664, 200, { s: 15 })}
${lbl('two nuclei form', 664, 222, { s: 12, c: MUTED })}
`)

/* ============================ 6.3 meiosis ============================ */
const rod = (x, y, a, c, len = 20) => {
  const r = (a * Math.PI) / 180
  return L(x - (Math.cos(r) * len) / 2, y - (Math.sin(r) * len) / 2, x + (Math.cos(r) * len) / 2, y + (Math.sin(r) * len) / 2, c, 4.2)
}
svg('bio-6-3-1.svg', 760, 430, `
${circle(95, 190, 54, LIGHT_PINK, LINE, 1.4)}
${xchrom(72, 172, 22, RED, 13)}${xchrom(118, 172, -22, RED, 13)}
${xchrom(72, 212, 22, BLUE, 13)}${xchrom(118, 212, -22, BLUE, 13)}
${lbl('diploid, 2n = 4', 95, 270, { s: 13, c: MUTED })}
${A(158, 190, 202, 190, MUTED, 1.4, 'm-g')}
${lbl('meiosis I', 180, 166, { s: 13 })}

${circle(250, 122, 42, LIGHT_PINK, LINE, 1.4)}
${xchrom(236, 116, 20, RED, 11)}${xchrom(266, 130, -20, BLUE, 11)}
${circle(250, 258, 42, LIGHT_PINK, LINE, 1.4)}
${xchrom(236, 252, 20, BLUE, 11)}${xchrom(266, 266, -20, RED, 11)}
${lbl('haploid, n = 2', 250, 322, { s: 13, c: MUTED })}

${A(298, 190, 342, 190, MUTED, 1.4, 'm-g')}
${lbl('meiosis II', 320, 166, { s: 13 })}

${circle(404, 122, 36, LIGHT_PINK, LINE, 1.4)}${rod(396, 118, 90, RED)}${rod(412, 126, 90, BLUE)}
${circle(404, 258, 36, LIGHT_PINK, LINE, 1.4)}${rod(396, 254, 90, BLUE)}${rod(412, 262, 90, RED)}
${circle(496, 122, 36, LIGHT_PINK, LINE, 1.4)}${rod(488, 118, 90, BLUE)}${rod(504, 126, 90, RED)}
${circle(496, 258, 36, LIGHT_PINK, LINE, 1.4)}${rod(488, 254, 90, RED)}${rod(504, 262, 90, BLUE)}
${lbl('four haploid gametes, n = 2', 450, 322, { s: 13, c: MUTED })}
${lbl('Meiosis I halves the chromosome number; meiosis II separates the sister chromatids.', 380, 400, { s: 13, c: MUTED })}
`)

/* ============================ 7.2 aerobic respiration ============================ */
svg('bio-7-2-1.svg', 760, 400, `
${rect(24, 54, 296, 300, 16, '#ffffff', BORDER, 1.4)}
${lbl('cytoplasm', 40, 82, { s: 14, c: MUTED, anchor: 'start' })}
${hexagon(96, 132, 26, LIGHT_BLUE, BLUE, 1.4)}
${lbl('glucose', 96, 176, { s: 14, c: BLUE })}
${A(96, 184, 96, 214, AMBER, 1.4, 'm-a')}
${lbl('glycolysis', 150, 204, { s: 12, c: AMBER, anchor: 'start' })}
${hexagon(64, 248, 20, LIGHT_BLUE, BLUE, 1.3)}${hexagon(128, 248, 20, LIGHT_BLUE, BLUE, 1.3)}
${lbl('2 pyruvate', 96, 294, { s: 14, c: BLUE })}
${lbl('2 ATP', 96, 320, { s: 13, c: AMBER })}

${ellipse(540, 200, 158, 118, LIGHT_PURPLE, PURPLE, 2)}
${path('M436,168 q40,20 0,44 q-40,20 0,44', 'none', PURPLE, 1.2)}
${path('M470,150 q36,50 0,100', 'none', PURPLE, 1.2)}
${path('M610,150 q-36,50 0,100', 'none', PURPLE, 1.2)}
${path('M644,168 q-40,20 0,44 q40,20 0,44', 'none', PURPLE, 1.2)}
${lbl('mitochondrion', 540, 56, { s: 15, c: PURPLE })}
${A(166, 246, 366, 214, BLUE, 1.4, 'm-b')}
${lbl('pyruvate enters', 268, 196, { s: 12, c: BLUE })}
${lbl('pyruvate + O2', 540, 140, { s: 15 })}
${A(540, 152, 540, 178, MUTED, 1.2, 'm-g')}
${lbl('CO2 + H2O + energy', 540, 206, { s: 15 })}
${A(540, 218, 540, 244, MUTED, 1.2, 'm-g')}
${lbl('ATP', 540, 272, { s: 16, c: AMBER })}
${lbl('ADP + phosphate', 540, 296, { s: 12, c: MUTED })}
${lbl('Glycolysis happens in the cytoplasm; the pyruvate is then oxidised inside the mitochondrion.', 380, 382, { s: 13, c: MUTED })}
`)

/* ============================ 7.3 fermentation ============================ */
const box = (x, y, w, h, fill, c) => rect(x, y, w, h, 14, fill, c, 1.4)
svg('bio-7-3-1.svg', 760, 440, `
${hexagon(82, 220, 26, LIGHT_BLUE, BLUE, 1.4)}
${lbl('glucose', 82, 264, { s: 14, c: BLUE })}
${A(112, 220, 158, 220, AMBER, 1.4, 'm-a')}
${lbl('glycolysis', 135, 198, { s: 12, c: AMBER })}
${lbl('2 ATP', 135, 244, { s: 12, c: AMBER })}
${hexagon(196, 220, 20, LIGHT_BLUE, BLUE, 1.3)}
${lbl('2 pyruvate', 196, 262, { s: 14, c: BLUE })}

${A(226, 210, 318, 132, MUTED, 1.4, 'm-g')}
${A(226, 230, 318, 308, MUTED, 1.4, 'm-g')}

${box(320, 60, 400, 126, LIGHT_PURPLE, PURPLE)}
${lbl('yeast, paddy', 340, 90, { s: 15, c: PURPLE, anchor: 'start' })}
${lbl('ethanol + CO2 + energy', 340, 122, { s: 15, anchor: 'start' })}
${lbl('used in bread, beer and wine', 340, 152, { s: 12, c: MUTED, anchor: 'start' })}

${box(320, 268, 400, 126, LIGHT_RED, RED)}
${lbl('skeletal muscle', 340, 298, { s: 15, c: RED, anchor: 'start' })}
${lbl('lactic acid + energy', 340, 330, { s: 15, anchor: 'start' })}
${lbl('builds up during vigorous exercise', 340, 360, { s: 12, c: MUTED, anchor: 'start' })}
${lbl('Both routes start with glycolysis, then convert pyruvate without oxygen.', 380, 422, { s: 13, c: MUTED })}
`)

/* ============================ 8.2 mechanism of breathing ============================ */
const thorax = (cx, y0, inhale) => {
  const t = inhale ? BLUE : AMBER
  const ribs = [0, 1, 2, 3]
    .map((i) => {
      const y = y0 + 44 + i * 24
      return path(`M${cx},${y} Q${cx - 55},${y - 4} ${cx - 96},${y + 36}`, 'none', '#cbd5e1', 1) +
        path(`M${cx},${y} Q${cx + 55},${y - 4} ${cx + 96},${y + 36}`, 'none', '#cbd5e1', 1)
    })
    .join('')
  const dia = inhale
    ? path(`M${cx - 104},${y0 + 196} Q${cx},${y0 + 212} ${cx + 104},${y0 + 196}`, 'none', RED, 3)
    : path(`M${cx - 104},${y0 + 186} Q${cx},${y0 + 128} ${cx + 104},${y0 + 186}`, 'none', RED, 3)
  const ribArrows = inhale
    ? A(cx - 116, y0 + 122, cx - 142, y0 + 92, t, 1.4, inhale ? 'm-b' : 'm-a') + A(cx + 116, y0 + 122, cx + 142, y0 + 92, t, 1.4, 'm-b')
    : A(cx - 142, y0 + 92, cx - 116, y0 + 122, t, 1.4, 'm-a') + A(cx + 142, y0 + 92, cx + 116, y0 + 122, t, 1.4, 'm-a')
  const diaArrow = inhale
    ? A(cx, y0 + 148, cx, y0 + 192, t, 1.4, 'm-b')
    : A(cx, y0 + 196, cx, y0 + 150, t, 1.4, 'm-a')
  return rect(cx - 110, y0, 220, 210, 46, '#ffffff', LINE, 1.6) +
    rect(cx - 8, y0 - 58, 16, 62, 5, LIGHT_TEAL, TEAL, 1.2) +
    L(cx - 8, y0 - 44, cx + 8, y0 - 44, TEAL, 0.8) + L(cx - 8, y0 - 30, cx + 8, y0 - 30, TEAL, 0.8) +
    L(cx, y0 + 2, cx - 42, y0 + 32, TEAL, 9) + L(cx, y0 + 2, cx + 42, y0 + 32, TEAL, 9) +
    ellipse(cx - 50, y0 + 92, 40, 62, LIGHT_PINK, RED, 1.3) + ellipse(cx + 50, y0 + 92, 40, 62, LIGHT_PINK, RED, 1.3) +
    ribs + dia + ribArrows + diaArrow +
    A(cx, inhale ? y0 - 96 : y0 - 66, cx, inhale ? y0 - 66 : y0 - 96, t, 1.6, inhale ? 'm-b' : 'm-a')
}
svg('bio-8-2-1.svg', 760, 460, `
${lbl('Inhalation', 195, 38, { s: 17, c: BLUE })}
${thorax(195, 140, true)}
${lbl('ribs move up and out, diaphragm flattens', 195, 392, { s: 12, c: MUTED })}
${lbl('volume increases, pressure falls, air flows in', 195, 414, { s: 12, c: MUTED })}

${lbl('Exhalation', 565, 38, { s: 17, c: AMBER })}
${thorax(565, 140, false)}
${lbl('ribs move down and in, diaphragm domes up', 565, 392, { s: 12, c: MUTED })}
${lbl('volume decreases, pressure rises, air flows out', 565, 414, { s: 12, c: MUTED })}
`)

/* ============================ 8.3 alveolus and capillary ============================ */
svg('bio-8-3-1.svg', 760, 430, `
${circle(300, 160, 100, LIGHT_PINK, LINE, 1.8)}
${lbl('alveolus', 300, 120, { s: 16 })}
${lbl('air sac', 300, 144, { s: 12, c: MUTED })}
${lbl('high O2, low CO2', 300, 196, { s: 13, c: MUTED })}
${rect(80, 300, 560, 54, 27, LIGHT_RED, RED, 1.5)}
${lbl('low O2, high CO2', 360, 333, { s: 13, c: MUTED })}
${A(110, 327, 160, 327, RED, 1.2, 'm-r')}${A(560, 327, 610, 327, RED, 1.2, 'm-r')}
${A(256, 264, 256, 298, BLUE, 1.6, 'm-b')}
${A(344, 298, 344, 264, RED, 1.6, 'm-r')}
${lbl('O2', 240, 288, { s: 16, c: BLUE, anchor: 'end' })}
${lbl('CO2', 360, 288, { s: 16, c: RED, anchor: 'start' })}
${lbl('thin, moist wall', 606, 214, { s: 12, c: MUTED, anchor: 'end' })}${lead(602, 218, 404, 226)}
${lbl('from pulmonary artery', 84, 384, { s: 12, c: MUTED, anchor: 'start' })}
${lbl('to pulmonary vein', 636, 384, { s: 12, c: MUTED, anchor: 'end' })}
${lbl('Oxygen diffuses into the blood, carbon dioxide diffuses out, down their partial pressure gradients.', 380, 414, { s: 13, c: MUTED })}
`)

/* ============================ 9.1 digestive system ============================ */
const tube = (d, fill, outline, w = 16) => path(d, 'none', outline, w) + path(d, 'none', fill, w - 3)
svg('bio-9-1-1.svg', 760, 560, `
${lbl('The human digestive system', 380, 26, { s: 17, c: MUTED })}
${ellipse(150, 62, 22, 12, LIGHT_TEAL, TEAL, 1.3)}
${rect(142, 72, 16, 112, 8, LIGHT_TEAL, TEAL, 1.3)}
${path('M138,182 C104,192 96,232 110,258 C126,286 172,288 194,266 C204,256 198,242 184,238 C160,230 156,204 158,182 Z', LIGHT_AMBER, AMBER, 1.6)}
${tube('M196,264 C216,264 226,276 232,288', LIGHT_PINK, PINK, 14)}
${tube('M232,288 C246,308 248,322 250,334 C251,342 253,348 254,352', LIGHT_PURPLE, PURPLE, 16)}
${tube('M254,352 L400,352 C428,352 428,386 400,386 L250,386 C222,386 222,420 250,420 L400,420 C428,420 428,446 400,446 L256,446', LIGHT_PINK, PINK, 14)}
${tube('M256,446 C230,446 214,454 196,466', LIGHT_PINK, PINK, 14)}
${tube('M190,470 L190,344 Q190,326 210,326 L450,326 Q470,326 470,344 L470,452 Q470,470 452,470 L410,470', LIGHT_BLUE, BLUE, 20)}
${tube('M410,470 L410,514', LIGHT_BLUE, BLUE, 20)}
${circle(410, 518, 6, LIGHT_BLUE, BLUE, 1.4)}
${path('M240,214 C250,180 290,158 330,162 C368,166 392,186 394,210 C396,226 380,234 356,232 L272,238 C250,240 236,230 240,214 Z', LIGHT_RED, RED, 1.6)}
${path('M306,164 C302,186 300,208 298,236', 'none', RED, 0.9, '4 3')}
${ellipse(302, 246, 14, 10, LIGHT_GREEN, GREEN, 1.3)}
${path('M276,286 C300,276 348,274 380,284 C392,288 392,300 378,304 C352,312 322,310 298,304 C284,300 272,294 276,286 Z', '#ffedd5', '#c2410c', 1.5)}
${L(296, 254, 240, 292, GREEN, 0.9, '4 3')}
${L(306, 282, 246, 310, PURPLE, 0.9, '4 3')}

${lbl('mouth', 118, 54, { s: 14, anchor: 'end' })}${lead(122, 56, 132, 60)}
${lbl('oesophagus', 118, 126, { s: 14, anchor: 'end' })}${lead(122, 126, 138, 128)}
${lbl('stomach', 88, 248, { s: 14, anchor: 'end' })}${lead(92, 248, 106, 252)}
${lbl('liver', 530, 182, { s: 14 })}${lead(526, 184, 396, 200)}
${lbl('gallbladder', 530, 224, { s: 14 })}${lead(526, 226, 318, 246)}
${lbl('pancreas', 530, 266, { s: 14 })}${lead(526, 268, 384, 290)}
${lbl('duodenum', 530, 308, { s: 14 })}${lead(526, 308, 252, 302)}
${lbl('small intestine', 530, 394, { s: 14 })}${lead(526, 392, 404, 392)}
${lbl('large intestine', 530, 448, { s: 14 })}${lead(526, 446, 472, 440)}
${lbl('rectum', 530, 500, { s: 14 })}${lead(526, 498, 414, 496)}
${lbl('anus', 530, 532, { s: 14 })}${lead(526, 530, 414, 520)}
`)

/* ============================ 9.3 villus ============================ */
const mvTop = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI + (i / 12) * Math.PI
  return L(380 + 63.5 * Math.cos(a), 200 + 63.5 * Math.sin(a), 380 + 71 * Math.cos(a), 200 + 71 * Math.sin(a), GREEN, 1.3)
}).join('')
const mvSide = [230, 268, 306, 344, 372].map((y) => L(315, y, 307, y, GREEN, 1.3) + L(445, y, 453, y, GREEN, 1.3)).join('')
const villusPath = 'M322,392 L322,200 A58,58 0 0 1 438,200 L438,392'
svg('bio-9-3-1.svg', 760, 440, `
${path(villusPath, 'none', LIGHT_GREEN, 15)}
${path(villusPath, '#ffffff', GREEN, 1.2)}
${mvTop}${mvSide}
${rect(372, 172, 16, 212, 8, LIGHT_AMBER, AMBER, 1.3)}
${path('M344,382 C336,344 352,320 342,292 C334,270 348,246 344,226', 'none', RED, 8)}
${path('M344,382 C336,344 352,320 342,292 C334,270 348,246 344,226', 'none', LIGHT_RED, 5)}
${path('M416,382 C424,344 408,320 418,292 C426,270 412,246 416,226', 'none', RED, 8)}
${path('M416,382 C424,344 408,320 418,292 C426,270 412,246 416,226', 'none', LIGHT_RED, 5)}
${ellipse(322, 290, 7, 11, LIGHT_AMBER, AMBER, 1)}
${ellipse(438, 254, 7, 11, LIGHT_AMBER, AMBER, 1)}
${lbl('microvilli', 478, 124, { s: 14 })}${lead(474, 128, 402, 142)}
${lbl('epithelium one cell thick', 300, 226, { s: 14, anchor: 'end' })}${lead(304, 228, 316, 230)}
${lbl('goblet cell', 300, 292, { s: 14, anchor: 'end' })}${lead(304, 292, 314, 290)}
${lbl('blood capillary', 300, 356, { s: 14, anchor: 'end' })}${lead(304, 354, 338, 350)}
${lbl('lacteal', 478, 300, { s: 14 })}${lead(474, 300, 392, 300)}
${lbl('A one-cell-thick epithelium and microvilli shorten the diffusion path and enlarge the surface area.', 380, 424, { s: 13, c: MUTED })}
`)

/* ============================ 10.2 structure of the heart ============================ */
const vessel = (d, fill, outline, w = 22) => path(d, 'none', outline, w) + path(d, 'none', fill, w - 4)
svg('bio-10-2-1.svg', 760, 540, `
${rect(224, 136, 316, 264, 44, LIGHT_PINK, PINK, 2)}
${vessel('M280,40 L280,152', LIGHT_BLUE, BLUE, 22)}
${vessel('M362,252 L362,60 M362,66 L330,42 M362,66 L394,42', LIGHT_BLUE, BLUE, 22)}
${vessel('M404,252 L404,80 C404,44 456,36 520,44', LIGHT_RED, RED, 22)}
${vessel('M620,190 L516,190', LIGHT_RED, RED, 20)}
${rect(246, 152, 96, 86, 14, LIGHT_BLUE, BLUE, 1.6)}
${rect(420, 152, 96, 86, 14, LIGHT_RED, RED, 1.6)}
${rect(370, 146, 26, 242, 8, LIGHT_PINK, PINK, 1.2)}
${rect(240, 248, 116, 136, 16, LIGHT_BLUE, BLUE, 2.2)}
${rect(410, 248, 106, 136, 16, LIGHT_RED, RED, 4.6)}
${L(288, 238, 300, 250, BLUE, 2)}${L(288, 238, 276, 250, BLUE, 2)}
${L(456, 238, 468, 250, RED, 2)}${L(456, 238, 444, 250, RED, 2)}
${A(280, 56, 280, 104, BLUE, 1.4, 'm-b')}
${A(362, 240, 362, 190, BLUE, 1.4, 'm-b')}
${A(330, 42, 348, 58, BLUE, 1.2, 'm-b')}${A(394, 42, 376, 58, BLUE, 1.2, 'm-b')}
${A(404, 248, 404, 196, RED, 1.4, 'm-r')}
${A(520, 44, 556, 48, RED, 1.4, 'm-r')}
${A(576, 190, 530, 190, RED, 1.4, 'm-r')}
${lbl('vena cava', 196, 70, { s: 14, anchor: 'end' })}${lead(200, 72, 270, 78)}
${lbl('right atrium', 196, 190, { s: 14, anchor: 'end' })}${lead(200, 190, 244, 190)}
${lbl('right ventricle', 196, 322, { s: 14, anchor: 'end' })}${lead(200, 322, 238, 322)}
${lbl('pulmonary artery', 362, 26, { s: 14, c: BLUE })}
${lbl('aorta', 508, 22, { s: 14, c: RED })}
${lbl('pulmonary vein', 620, 160, { s: 14 })}${lead(616, 162, 596, 178)}
${lbl('left atrium', 620, 210, { s: 14 })}${lead(616, 210, 518, 200)}
${lbl('left ventricle', 620, 352, { s: 14 })}${lead(616, 350, 518, 346)}
${lbl('septum', 380, 470, { s: 14 })}${lead(380, 462, 380, 392)}
${lbl('Blue carries deoxygenated blood, red carries oxygenated blood.', 380, 514, { s: 13, c: MUTED })}
`)

/* ============================ 12.3 neurone and synapse ============================ */
svg('bio-12-3-1.svg', 760, 470, `
${circle(160, 150, 32, LIGHT_PURPLE, PURPLE, 1.6)}
${circle(160, 150, 12, PURPLE)}
${L(136, 128, 112, 106, PURPLE, 2.4)}${L(128, 150, 100, 148, PURPLE, 2.4)}${L(136, 172, 112, 194, PURPLE, 2.4)}
${L(184, 132, 206, 112, PURPLE, 2.4)}
${L(112, 106, 98, 96, PURPLE, 1.8)}${L(100, 148, 84, 142, PURPLE, 1.8)}${L(112, 194, 98, 206, PURPLE, 1.8)}
${L(192, 150, 566, 150, PURPLE, 4)}
${rect(224, 137, 74, 26, 12, LIGHT_AMBER, AMBER, 1.3)}
${rect(322, 137, 74, 26, 12, LIGHT_AMBER, AMBER, 1.3)}
${rect(420, 137, 74, 26, 12, LIGHT_AMBER, AMBER, 1.3)}
${L(512, 150, 556, 150, PURPLE, 4)}
${L(556, 150, 600, 118, PURPLE, 3)}${L(556, 150, 600, 182, PURPLE, 3)}
${circle(610, 114, 15, LIGHT_PURPLE, PURPLE, 1.5)}
${circle(610, 186, 15, LIGHT_PURPLE, PURPLE, 1.5)}
${A(240, 82, 340, 82, PURPLE, 1.4, 'm-p')}
${lbl('impulse', 290, 70, { s: 12, c: PURPLE })}
${lbl('dendrites', 96, 100, { s: 14, anchor: 'end' })}
${lbl('nucleus', 96, 196, { s: 14, anchor: 'end' })}${lead(100, 194, 146, 168)}
${lbl('cell body', 160, 218, { s: 14 })}
${lbl('axon', 310, 190, { s: 14 })}
${lbl('myelin sheath', 261, 108, { s: 14 })}${lead(261, 114, 261, 134)}
${lbl('node of Ranvier', 428, 108, { s: 14 })}${lead(428, 114, 418, 138)}
${lbl('synaptic knob', 700, 110, { s: 14 })}${lead(660, 112, 640, 114)}

${ellipse(340, 300, 58, 38, LIGHT_PURPLE, PURPLE, 1.5)}
${circle(318, 292, 5, LIGHT_PINK, PINK, 1)}${circle(338, 286, 5, LIGHT_PINK, PINK, 1)}${circle(358, 296, 5, LIGHT_PINK, PINK, 1)}
${circle(326, 312, 5, LIGHT_PINK, PINK, 1)}${circle(350, 314, 5, LIGHT_PINK, PINK, 1)}${circle(368, 280, 5, LIGHT_PINK, PINK, 1)}
${dot(310, 336, 3, PINK)}${dot(330, 342, 3, PINK)}${dot(350, 340, 3, PINK)}${dot(368, 334, 3, PINK)}
${rect(250, 360, 200, 16, 8, LIGHT_PINK, PINK, 1.4)}
${rect(286, 354, 10, 12, 3, LIGHT_GREEN, GREEN, 1.1)}${rect(334, 354, 10, 12, 3, LIGHT_GREEN, GREEN, 1.1)}${rect(382, 354, 10, 12, 3, LIGHT_GREEN, GREEN, 1.1)}
${A(340, 246, 340, 264, PURPLE, 1.4, 'm-p')}
${A(340, 342, 340, 352, AMBER, 1.2, 'm-a')}
${A(340, 380, 340, 400, PURPLE, 1.4, 'm-p')}
${lbl('synaptic knob', 430, 272, { s: 14 })}${lead(426, 276, 392, 286)}
${lbl('vesicles', 250, 288, { s: 14, anchor: 'end' })}${lead(254, 290, 308, 296)}
${lbl('synaptic cleft', 466, 344, { s: 14 })}${lead(462, 346, 380, 348)}
${lbl('receptor', 500, 392, { s: 14 })}${lead(476, 388, 440, 374)}
${lbl('postsynaptic membrane', 466, 412, { s: 14 })}${lead(462, 408, 440, 376)}
${lbl('Neurotransmitter crosses the cleft and binds to receptors on the next neurone.', 380, 448, { s: 13, c: MUTED })}
`)

/* ============================ 13.2 the nephron ============================ */
svg('bio-13-2-1.svg', 760, 536, `
${circle(218, 146, 56, '#ffffff', PINK, 2)}
${circle(218, 146, 30, LIGHT_RED, RED, 1.4)}
${path('M196,146 C196,128 220,124 232,138 C244,152 228,170 210,164 C192,158 190,136 206,130', 'none', RED, 2.2)}
${path('M218,140 C234,136 242,150 234,160 C226,170 208,164 208,152', 'none', RED, 2.2)}
${path('M120,110 L172,132', 'none', RED, 9)}${path('M120,110 L172,132', 'none', LIGHT_RED, 6)}
${path('M172,146 L120,168', 'none', BLUE, 9)}${path('M172,146 L120,168', 'none', LIGHT_BLUE, 6)}
${A(140, 116, 160, 126, RED, 1.2, 'm-r')}
${A(160, 158, 140, 166, BLUE, 1.2, 'm-b')}
${tube('M218,202 C186,222 250,238 216,262 C182,286 252,300 226,322 C206,338 226,352 226,362', LIGHT_AMBER, AMBER, 16)}
${tube('M226,362 L226,430 Q226,452 248,452 L268,452 Q290,452 290,430 L290,362', LIGHT_AMBER, AMBER, 16)}
${tube('M290,362 C320,344 274,322 302,302 C322,288 348,290 362,276', LIGHT_AMBER, AMBER, 16)}
${tube('M362,276 L410,262', LIGHT_AMBER, AMBER, 16)}
${tube('M410,196 L410,468', LIGHT_AMBER, AMBER, 18)}
${tube('M410,468 L410,486', LIGHT_AMBER, AMBER, 18)}
${A(410, 214, 410, 246, AMBER, 1.2, 'm-a')}
${lbl('glomerulus', 96, 132, { s: 14, anchor: 'end' })}${lead(100, 134, 190, 140)}
${lbl("Bowman's capsule", 218, 72, { s: 14 })}${lead(218, 78, 218, 88)}
${lbl('proximal tubule', 14, 268, { s: 14, anchor: 'start' })}${lead(122, 268, 198, 268)}
${lbl('loop of Henle', 96, 442, { s: 14, anchor: 'end' })}${lead(100, 442, 226, 442)}
${lbl('distal tubule', 336, 244, { s: 14 })}${lead(336, 252, 344, 282)}
${lbl('collecting duct', 432, 208, { s: 14, anchor: 'start' })}${lead(428, 210, 420, 214)}
${lbl('to the ureter', 432, 480, { s: 14, anchor: 'start' })}${lead(428, 478, 414, 470)}
${lbl('Filtration happens in the glomerulus; useful substances are reabsorbed along the tubule.', 380, 516, { s: 13, c: MUTED })}
`)

/* ============================ 15.2 gametogenesis ============================ */
const cellN = (x, y, r, n, fill, c) => circle(x, y, r, fill, c, 1.5) + lbl(n, x, y + 6, { s: r > 20 ? 15 : 12, c })
svg('bio-15-2-1.svg', 760, 470, `
${lbl('Spermatogenesis', 30, 34, { s: 17, c: BLUE, anchor: 'start' })}
${cellN(96, 130, 22, '2n', LIGHT_BLUE, BLUE)}
${A(122, 130, 168, 130, MUTED, 1.4, 'm-g')}
${cellN(206, 130, 26, '2n', LIGHT_BLUE, BLUE)}
${A(238, 130, 288, 130, MUTED, 1.4, 'm-g')}
${lbl('meiosis I', 262, 116, { s: 12, c: MUTED })}
${circle(330, 104, 18, LIGHT_BLUE, BLUE, 1.4)}${lbl('n', 330, 109, { s: 12, c: BLUE })}
${circle(330, 156, 18, LIGHT_BLUE, BLUE, 1.4)}${lbl('n', 330, 161, { s: 12, c: BLUE })}
${A(356, 130, 400, 130, MUTED, 1.4, 'm-g')}
${lbl('meiosis II', 378, 116, { s: 12, c: MUTED })}
${[0, 1, 2, 3].map((i) => circle(438, 74 + i * 38, 13, LIGHT_BLUE, BLUE, 1.3) + lbl('n', 438, 78 + i * 38, { s: 10, c: BLUE })).join('')}
${A(460, 130, 528, 130, MUTED, 1.4, 'm-g')}
${path('M540,130 q10,-16 26,-16 q16,0 16,16 q0,16 -16,16 q-16,0 -26,-16 Z', LIGHT_BLUE, BLUE, 1.3)}
${L(582, 130, 606, 130, BLUE, 2)}${path('M594,124 q10,6 0,12', 'none', BLUE, 1.6)}
${lbl('four sperm, n', 600, 180, { s: 13, c: BLUE, anchor: 'start' })}

${lbl('Oogenesis', 30, 262, { s: 17, c: PINK, anchor: 'start' })}
${cellN(96, 348, 22, '2n', LIGHT_PINK, PINK)}
${A(122, 348, 168, 348, MUTED, 1.4, 'm-g')}
${cellN(206, 348, 30, '2n', LIGHT_PINK, PINK)}
${A(240, 348, 288, 348, MUTED, 1.4, 'm-g')}
${lbl('meiosis I', 264, 334, { s: 12, c: MUTED })}
${cellN(334, 334, 26, 'n', LIGHT_PINK, PINK)}
${circle(334, 396, 10, LIGHT_PINK, PINK, 1.2)}${lbl('n', 334, 400, { s: 9, c: PINK })}
${A(364, 340, 410, 336, MUTED, 1.4, 'm-g')}
${lbl('meiosis II', 386, 320, { s: 12, c: MUTED })}
${cellN(452, 330, 24, 'n', LIGHT_PINK, PINK)}
${circle(492, 372, 8, LIGHT_PINK, PINK, 1.1)}${circle(514, 354, 8, LIGHT_PINK, PINK, 1.1)}${circle(516, 384, 8, LIGHT_PINK, PINK, 1.1)}
${lbl('one ovum and three polar bodies, n', 500, 330, { s: 13, c: PINK, anchor: 'start' })}
${lbl('Meiosis halves the chromosome number; spermatogenesis gives four gametes, oogenesis gives one.', 380, 444, { s: 13, c: MUTED })}
`)

/* ============================ 15.3 menstrual cycle ============================ */
const mdx = (d) => 78 + (d / 28) * 630
const mhy = (v) => 292 - v * 205
const curve = (pts, c) => smooth(pts.map(([d, v]) => [mdx(d), mhy(v)]), c, 2.2)
svg('bio-15-3-1.svg', 760, 480, `
${rect(mdx(0), 44, mdx(5) - mdx(0), 14, 7, LIGHT_PINK, PINK, 1)}
${rect(mdx(5), 44, mdx(13) - mdx(5), 14, 7, LIGHT_TEAL, TEAL, 1)}
${rect(mdx(13), 44, mdx(15) - mdx(13), 14, 7, LIGHT_AMBER, AMBER, 1)}
${rect(mdx(15), 44, mdx(28) - mdx(15), 14, 7, LIGHT_PURPLE, PURPLE, 1)}
${lbl('menstruation', mdx(2.5), 34, { s: 10, c: MUTED })}
${lbl('follicle', mdx(9), 34, { s: 10, c: MUTED })}
${lbl('ovulation', mdx(14), 34, { s: 10, c: AMBER })}
${lbl('corpus luteum', mdx(21.5), 34, { s: 10, c: MUTED })}
${L(mdx(0), 292, mdx(28), 292, LINE, 1.2)}
${L(mdx(0), 87, mdx(0), 292, LINE, 1.2)}
${A(78, 112, 78, 84, MUTED, 1.1, 'm-g')}
${lbl('hormone level', 90, 96, { s: 11, c: MUTED, anchor: 'start' })}
${[0, 7, 14, 21, 28].map((d) => L(mdx(d), 292, mdx(d), 298, LINE, 1) + lbl(String(d), mdx(d), 314, { s: 11, c: MUTED })).join('')}
${lbl('day', mdx(28) + 22, 314, { s: 11, c: MUTED, anchor: 'start' })}
${curve([[0, 0.14], [4, 0.18], [8, 0.3], [12, 0.52], [13.2, 0.55], [15, 0.3], [18, 0.14], [28, 0.12]], TEAL)}
${curve([[0, 0.08], [10, 0.12], [13, 0.2], [14, 0.88], [15, 0.5], [17, 0.12], [28, 0.1]], AMBER)}
${curve([[0, 0.12], [6, 0.24], [10, 0.42], [12.5, 0.66], [14, 0.4], [16, 0.22], [21, 0.34], [25, 0.2], [28, 0.1]], PINK)}
${curve([[0, 0.06], [12, 0.08], [15, 0.22], [21, 0.7], [24, 0.6], [28, 0.1]], PURPLE)}
${L(mdx(14), 52, mdx(14), 292, MUTED, 0.9, '4 4')}

${lbl('endometrium', mdx(0), 344, { s: 12, c: MUTED, anchor: 'start' })}
${L(mdx(0), 428, mdx(28), 428, LINE, 1.2)}
${path('M78,424 C110,422 140,410 190,396 C240,382 300,364 370,364 L470,364 C540,364 620,372 660,392 C690,406 700,416 708,424 L708,428 L78,428 Z', LIGHT_PINK, PINK, 1.2)}

${L(120, 458, 146, 458, TEAL, 2.4)}${lbl('FSH', 152, 462, { s: 12, anchor: 'start' })}
${L(210, 458, 236, 458, AMBER, 2.4)}${lbl('LH', 242, 462, { s: 12, anchor: 'start' })}
${L(300, 458, 326, 458, PINK, 2.4)}${lbl('oestrogen', 332, 462, { s: 12, anchor: 'start' })}
${L(430, 458, 456, 458, PURPLE, 2.4)}${lbl('progesterone', 462, 462, { s: 12, anchor: 'start' })}
`)

console.log(`biology SVGs written (${LANG})`)
