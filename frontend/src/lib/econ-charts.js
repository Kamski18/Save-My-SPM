// Diagrams for the economy notes.
//
// These are plotted by components/EconChart from the specs below, not lifted
// from an image: every stroke and label uses the site's own colour tokens, so a
// figure flips with the light/dark toggle exactly like the text around it, and
// the labels use the same font as the rest of the note.
//
// Geometry is the economics, so the numbers matter: crossings sit on the
// quantity/price the chapter text quotes (Q1..Q4, Pe, KKP points A-G).
export const CHART_SPECS = {
  // Kesan tarif import: world supply is horizontal, the tariff lifts it by P2-P1.
  'tarif-import': {
    title: 'Kesan Tarif Import ke atas Pasaran Domestik',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    series: [
      { label: 'Dd (Permintaan Domestik)', tone: 'demand', points: [[0, 10], [10, 0]] },
      { label: 'Sd (Penawaran Domestik)', tone: 'supply', points: [[0, 2], [10, 7]] },
      { label: 'Sd + Tarif', tone: 'tariff', points: [[0, 3.5], [10, 8.5]] },
    ],
    rules: [
      { y: 3, label: 'P1', tone: 'muted' },
      { y: 4.5, label: 'P2', tone: 'muted' },
    ],
    marks: [
      { x: 2, y: 3, label: 'Q1', place: 'below', guide: true },
      { x: 5, y: 4.5, label: 'Q2', place: 'above', guide: true },
      { x: 5.5, y: 4.5, label: 'Q3', place: 'below', guide: true },
      { x: 7, y: 3, label: 'Q4', place: 'below', guide: true },
    ],
  },

  // Kadar pertukaran asing: D and S of USD cross at the equilibrium rate.
  'kadar-pertukaran-asing': {
    title: 'Penentuan Kadar Pertukaran Asing (USD)',
    x: { label: 'Kuantiti USD', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'RM per USD', min: 3, max: 6, ticks: [3, 3.5, 4, 4.5, 5, 5.5, 6] },
    series: [
      { label: 'D (Permintaan USD)', tone: 'demand', points: [[0, 6], [10, 3]] },
      { label: 'S (Penawaran USD)', tone: 'supply', points: [[0, 3], [10, 6]] },
    ],
    rules: [{ y: 4.5, label: 'RM4.50', tone: 'muted' }],
    marks: [{ x: 5, y: 4.5, label: 'E', place: 'above', guide: true }],
  },

  // Keseimbangan pasaran: P1 leaves a surplus, P2 leaves a shortage.
  'keseimbangan-pasaran': {
    title: 'Keseimbangan Pasaran',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'Dd (Permintaan)', tone: 'demand', points: [[0, 6], [10, 0]] },
      { label: 'Ss (Penawaran)', tone: 'supply', points: [[0, 0], [10, 6]] },
    ],
    rules: [
      { y: 4.5, label: 'P1', tone: 'muted' },
      { y: 1.5, label: 'P2', tone: 'muted' },
    ],
    marks: [
      { x: 5, y: 3, label: 'E (Pe = RM3.00)', place: 'above', guide: true },
      { x: 5, y: 3, label: 'Qe', place: 'below', guide: false },
    ],
  },

  // KKP: A-E sit on the curve, F inside it (waste), G outside it (unreachable).
  kkp: {
    title: 'Keluk Kemungkinan Pengeluaran (KKP)',
    x: { label: 'Makanan (tan metrik)', min: 0, max: 4, ticks: [0, 1, 2, 3, 4] },
    y: { label: 'Pakaian (ribu helai)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    series: [
      {
        label: 'KKP (A-B-C-D-E)',
        tone: 'demand',
        points: [[0, 10], [1, 8], [2, 6], [3, 4], [4, 0]],
      },
    ],
    marks: [
      { x: 0, y: 10, label: 'A', place: 'right' },
      { x: 1, y: 8, label: 'B', place: 'above' },
      { x: 2, y: 6, label: 'C', place: 'above' },
      { x: 3, y: 4, label: 'D', place: 'above' },
      { x: 4, y: 0, label: 'E', place: 'left' },
      { x: 1, y: 4, label: 'F', tone: 'tariff', place: 'below' },
      { x: 3, y: 6, label: 'G', tone: 'marginal', place: 'right' },
    ],
  },

  // Pulangan berkurangan: TP on the left axis, AP and MP on the right.
  'pulangan-berkurangan': {
    title: 'Hukum Pulangan Berkurangan',
    x: { label: 'Buruh (input berubah)', min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6] },
    y: { label: 'Jumlah keluaran (unit)', min: 0, max: 50, ticks: [0, 10, 20, 30, 40, 50] },
    y2: { label: 'AP / MP (unit)', min: 0, max: 20, ticks: [0, 5, 10, 15, 20] },
    series: [
      {
        label: 'TP (Jumlah Keluaran)',
        tone: 'demand',
        points: [[0, 0], [1, 10], [2, 24], [3, 36], [4, 44], [5, 48], [6, 48]],
      },
      {
        label: 'AP (Keluaran Purata)',
        tone: 'supply',
        axis: 'right',
        points: [[1, 10], [2, 12], [3, 12], [4, 11], [5, 9.6], [6, 8]],
      },
      {
        label: 'MP (Keluaran Marginal)',
        tone: 'marginal',
        axis: 'right',
        points: [[1, 10], [2, 14], [3, 12], [4, 8], [5, 4], [6, 0]],
      },
    ],
  },
}

export const chartNames = Object.keys(CHART_SPECS)
