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
  // ---------------------------------------------------------------
  // 2.1  PERMINTAAN
  // ---------------------------------------------------------------
 
  // Jadual 2.1: Han Boon beli durian. RM5 -> 4kg, RM4 -> 6kg, RM3 -> 8kg, RM2 -> 10kg
  'keluk-permintaan-individu': {
    title: 'Keluk Permintaan Han Boon terhadap Durian',
    x: { label: 'Kuantiti (kg)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM/kg)', min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6] },
    series: [
      { label: 'Dd (Permintaan)', tone: 'demand', points: [[4, 5], [10, 2]] },
    ],
    rules: [],
    marks: [
      { x: 4, y: 5, label: 'a', place: 'above', guide: true },
      { x: 6, y: 4, label: 'b', place: 'above', guide: true },
      { x: 8, y: 3, label: 'c', place: 'above', guide: true },
      { x: 10, y: 2, label: 'd', place: 'above', guide: true },
    ],
  },
 
  // Jadual 2.2: Rani + Sofea = Pasaran (jumlahkan secara mendatar)
  'permintaan-pasaran': {
    title: 'Permintaan Pasaran Baju Kemeja',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 60, ticks: [0, 10, 20, 30, 40, 50, 60] },
    series: [
      { label: 'Rani', tone: 'muted', points: [[1, 50], [4, 20]] },
      { label: 'Sofea', tone: 'muted', points: [[2, 50], [5, 20]] },
      { label: 'Dd Pasaran', tone: 'demand', points: [[3, 50], [9, 20]] },
    ],
    rules: [],
    marks: [
      { x: 3, y: 50, label: '1 + 2 = 3', place: 'above', guide: false },
      { x: 9, y: 20, label: '4 + 5 = 9', place: 'above', guide: false },
    ],
  },
 
  // Perubahan kuantiti diminta = bergerak SEPANJANG keluk yang sama
  'pergerakan-keluk-permintaan': {
    title: 'Perubahan Kuantiti Diminta',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2.5, 5, 7.5, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'Dd (Permintaan)', tone: 'demand', points: [[0, 6], [10, 0]] },
    ],
    rules: [],
    marks: [
      { x: 5, y: 3, label: 'a (asal)', place: 'above', guide: true },
      { x: 7.5, y: 1.5, label: 'b (pengembangan)', place: 'above', guide: true },
      { x: 2.5, y: 4.5, label: 'c (penguncupan)', place: 'above', guide: true },
    ],
  },
 
  // Perubahan permintaan = keluk BERALIH (selari)
  'peralihan-permintaan': {
    title: 'Perubahan Permintaan',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 3, 6, 9, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'D0 (asal)', tone: 'demand', points: [[3, 6], [9, 0]] },
      { label: 'D1 (pertambahan, ke kanan)', tone: 'muted', points: [[6, 6], [12, 0]] },
      { label: 'D2 (pengurangan, ke kiri)', tone: 'muted', points: [[0, 6], [6, 0]] },
    ],
    rules: [],
    marks: [],
  },
 
  // ---------------------------------------------------------------
  // 2.1  PENAWARAN
  // ---------------------------------------------------------------
 
  // Jadual 2.5: Syarikat Kasut Teguh. RM20 -> 4, RM40 -> 6, RM60 -> 8, RM80 -> 10 (ribu pasang)
  'keluk-penawaran-firma': {
    title: 'Keluk Penawaran Syarikat Kasut Teguh',
    x: { label: "Kuantiti ('000 pasang)", min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM/pasang)', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
    series: [
      { label: 'Ss (Penawaran)', tone: 'supply', points: [[4, 20], [10, 80]] },
    ],
    rules: [],
    marks: [
      { x: 4, y: 20, label: 'a', place: 'above', guide: true },
      { x: 6, y: 40, label: 'b', place: 'above', guide: true },
      { x: 8, y: 60, label: 'c', place: 'above', guide: true },
      { x: 10, y: 80, label: 'd', place: 'above', guide: true },
    ],
  },
 
  // Jadual 2.6: Syarikat Jenas + Syarikat Kiwis = Pasaran beg galas
  'penawaran-pasaran': {
    title: 'Penawaran Pasaran Beg Galas',
    x: { label: 'Kuantiti (unit)', min: 0, max: 70, ticks: [0, 10, 20, 30, 40, 50, 60, 70] },
    y: { label: 'Harga (RM)', min: 0, max: 60, ticks: [0, 15, 30, 45, 60] },
    series: [
      { label: 'Jenas', tone: 'muted', points: [[20, 15], [35, 60]] },
      { label: 'Kiwis', tone: 'muted', points: [[10, 15], [25, 60]] },
      { label: 'Ss Pasaran', tone: 'supply', points: [[30, 15], [60, 60]] },
    ],
    rules: [],
    marks: [
      { x: 30, y: 15, label: '20 + 10 = 30', place: 'above', guide: false },
      { x: 60, y: 60, label: '35 + 25 = 60', place: 'below', guide: false },
    ],
  },
 
  // Perubahan kuantiti ditawarkan = bergerak SEPANJANG keluk yang sama
  'pergerakan-keluk-penawaran': {
    title: 'Perubahan Kuantiti Ditawarkan',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2.5, 5, 7.5, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'Ss (Penawaran)', tone: 'supply', points: [[0, 0], [10, 6]] },
    ],
    rules: [],
    marks: [
      { x: 5, y: 3, label: 'a (asal)', place: 'below', guide: true },
      { x: 7.5, y: 4.5, label: 'b (pengembangan)', place: 'below', guide: true },
      { x: 2.5, y: 1.5, label: 'c (penguncupan)', place: 'below', guide: true },
    ],
  },
 
  // Perubahan penawaran = keluk BERALIH (selari)
  'peralihan-penawaran': {
    title: 'Perubahan Penawaran',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 3, 6, 9, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'S0 (asal)', tone: 'supply', points: [[3, 0], [9, 6]] },
      { label: 'S1 (pertambahan, ke kanan)', tone: 'muted', points: [[6, 0], [12, 6]] },
      { label: 'S2 (pengurangan, ke kiri)', tone: 'muted', points: [[0, 0], [6, 6]] },
    ],
    rules: [],
    marks: [],
  },
 
  // ---------------------------------------------------------------
  // 2.1  KESEIMBANGAN PASARAN
  // ---------------------------------------------------------------
 
  // Milik anda (tidak diubah): P1 = lebihan penawaran, P2 = lebihan permintaan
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
 
  // Jadual 2.7 / 2.8: seluar sukan. Seimbang pada RM30 dan 9 000 helai
  'keseimbangan-seluar-sukan': {
    title: 'Pasaran Seluar Sukan',
    x: { label: "Kuantiti ('000 helai)", min: 0, max: 18, ticks: [0, 3, 6, 9, 12, 15, 18] },
    y: { label: 'Harga (RM/helai)', min: 0, max: 60, ticks: [0, 10, 20, 30, 40, 50, 60] },
    series: [
      { label: 'Dd (Permintaan)', tone: 'demand', points: [[3, 50], [15, 10]] },
      { label: 'Ss (Penawaran)', tone: 'supply', points: [[3, 10], [15, 50]] },
    ],
    rules: [
      { y: 40, label: 'RM40: lebihan penawaran', tone: 'muted' },
      { y: 20, label: 'RM20: lebihan permintaan', tone: 'muted' },
    ],
    marks: [
      { x: 9, y: 30, label: 'E (Pe = RM30)', place: 'above', guide: true },
      { x: 9, y: 30, label: 'Qe', place: 'below', guide: false },
    ],
  },
 
  // ---------------------------------------------------------------
  // 2.1  PERUBAHAN KESEIMBANGAN (D atau S beralih)
  // ---------------------------------------------------------------
 
  'pertambahan-permintaan': {
    title: 'Pertambahan Permintaan',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'D0 (asal)', tone: 'muted', points: [[0, 6], [10, 0]] },
      { label: 'D1 (baharu)', tone: 'demand', points: [[2, 6], [12, 0]] },
      { label: 'S (Penawaran tetap)', tone: 'supply', points: [[0, 0], [10, 6]] },
    ],
    rules: [
      { y: 3, label: 'P0', tone: 'muted' },
      { y: 3.6, label: 'P1', tone: 'muted' },
    ],
    marks: [
      { x: 5, y: 3, label: 'E0', place: 'below', guide: true },
      { x: 6, y: 3.6, label: 'E1', place: 'above', guide: true },
    ],
  },
 
  'pengurangan-permintaan': {
    title: 'Pengurangan Permintaan',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'D0 (asal)', tone: 'muted', points: [[0, 6], [10, 0]] },
      { label: 'D1 (baharu)', tone: 'demand', points: [[0, 4.8], [8, 0]] },
      { label: 'S (Penawaran tetap)', tone: 'supply', points: [[0, 0], [10, 6]] },
    ],
    rules: [
      { y: 3, label: 'P0', tone: 'muted' },
      { y: 2.4, label: 'P1', tone: 'muted' },
    ],
    marks: [
      { x: 5, y: 3, label: 'E0', place: 'above', guide: true },
      { x: 4, y: 2.4, label: 'E1', place: 'below', guide: true },
    ],
  },
 
  'pertambahan-penawaran': {
    title: 'Pertambahan Penawaran',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'D (Permintaan tetap)', tone: 'demand', points: [[0, 6], [10, 0]] },
      { label: 'S0 (asal)', tone: 'muted', points: [[0, 0], [10, 6]] },
      { label: 'S1 (baharu)', tone: 'supply', points: [[2, 0], [12, 6]] },
    ],
    rules: [
      { y: 3, label: 'P0', tone: 'muted' },
      { y: 2.4, label: 'P1', tone: 'muted' },
    ],
    marks: [
      { x: 5, y: 3, label: 'E0', place: 'above', guide: true },
      { x: 6, y: 2.4, label: 'E1', place: 'below', guide: true },
    ],
  },
 
  'pengurangan-penawaran': {
    title: 'Pengurangan Penawaran',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'D (Permintaan tetap)', tone: 'demand', points: [[0, 6], [10, 0]] },
      { label: 'S0 (asal)', tone: 'muted', points: [[0, 0], [10, 6]] },
      { label: 'S1 (baharu)', tone: 'supply', points: [[0, 1.2], [8, 6]] },
    ],
    rules: [
      { y: 3, label: 'P0', tone: 'muted' },
      { y: 3.6, label: 'P1', tone: 'muted' },
    ],
    marks: [
      { x: 5, y: 3, label: 'E0', place: 'below', guide: true },
      { x: 4, y: 3.6, label: 'E1', place: 'above', guide: true },
    ],
  },
 
  // ---------------------------------------------------------------
  // 2.2  KEANJALAN HARGA
  // ---------------------------------------------------------------
 
  // Harga naik RM3 -> RM4. Keluk landai: Q turun banyak. Keluk curam: Q turun sedikit.
  'keanjalan-permintaan': {
    title: 'Keanjalan Harga Permintaan',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6] },
    series: [
      { label: 'D anjal (landai)', tone: 'demand', points: [[1, 4], [9, 2]] },
      { label: 'D tak anjal (curam)', tone: 'muted', points: [[4, 6], [6, 0]] },
    ],
    rules: [
      { y: 3, label: 'P0', tone: 'muted' },
      { y: 4, label: 'P1', tone: 'muted' },
    ],
    marks: [
      { x: 1, y: 4, label: 'Anjal: Q turun banyak', place: 'above', guide: true },
      { x: 4.67, y: 4, label: 'Tak anjal: Q turun sedikit', place: 'above', guide: true },
    ],
  },
 
  // Harga naik RM3 -> RM4. Keluk landai: Q naik banyak. Keluk curam: Q naik sedikit.
  'keanjalan-penawaran': {
    title: 'Keanjalan Harga Penawaran',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6] },
    series: [
      { label: 'S anjal (landai)', tone: 'supply', points: [[1, 2], [9, 4]] },
      { label: 'S tak anjal (curam)', tone: 'muted', points: [[4, 0], [6, 6]] },
    ],
    rules: [
      { y: 3, label: 'P0', tone: 'muted' },
      { y: 4, label: 'P1', tone: 'muted' },
    ],
    marks: [
      { x: 9, y: 4, label: 'Anjal: Q naik banyak', place: 'below', guide: true },
      { x: 5.33, y: 4, label: 'Tak anjal: Q naik sedikit', place: 'above', guide: true },
    ],
  },
 
  // ---------------------------------------------------------------
  // 2.2  CUKAI (S beralih ke kiri, jarak menegak = cukai seunit RM1.50)
  // ---------------------------------------------------------------
 
  // Permintaan anjal: pembeli bayar +RM0.50, pengeluar tanggung RM1.00
  'cukai-permintaan-anjal': {
    title: 'Cukai: Permintaan Anjal',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 8, ticks: [0, 2, 4, 6, 8] },
    series: [
      { label: 'Dd (anjal)', tone: 'demand', points: [[0, 6], [12, 0]] },
      { label: 'S0 (sebelum cukai)', tone: 'muted', points: [[0, 0], [8, 8]] },
      { label: 'S1 (selepas cukai)', tone: 'supply', points: [[0, 1.5], [6.5, 8]] },
    ],
    rules: [
      { y: 4.5, label: 'P1 (pembeli bayar)', tone: 'muted' },
      { y: 4, label: 'P0', tone: 'muted' },
      { y: 3, label: 'P2 (pengeluar terima)', tone: 'muted' },
    ],
    marks: [
      { x: 4, y: 4, label: 'E0', place: 'below', guide: false },
      { x: 3, y: 4.5, label: 'E1', place: 'above', guide: true },
    ],
  },
 
  // Permintaan tak anjal: pembeli bayar +RM1.00, pengeluar tanggung RM0.50
  'cukai-permintaan-tak-anjal': {
    title: 'Cukai: Permintaan Tak Anjal',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 8, ticks: [0, 2, 4, 6, 8] },
    series: [
      { label: 'Dd (tak anjal)', tone: 'demand', points: [[2, 8], [6, 0]] },
      { label: 'S0 (sebelum cukai)', tone: 'muted', points: [[0, 0], [8, 8]] },
      { label: 'S1 (selepas cukai)', tone: 'supply', points: [[0, 1.5], [6.5, 8]] },
    ],
    rules: [
      { y: 5, label: 'P1 (pembeli bayar)', tone: 'muted' },
      { y: 4, label: 'P0', tone: 'muted' },
      { y: 3.5, label: 'P2 (pengeluar terima)', tone: 'muted' },
    ],
    marks: [
      { x: 4, y: 4, label: 'E0', place: 'below', guide: false },
      { x: 3.5, y: 5, label: 'E1', place: 'above', guide: true },
    ],
  },
 
  // ---------------------------------------------------------------
  // 2.2  SUBSIDI (S beralih ke kanan, jarak menegak = subsidi seunit RM1.50)
  // ---------------------------------------------------------------
 
  // Permintaan anjal: pembeli untung RM0.50, pengeluar untung RM1.00
  'subsidi-permintaan-anjal': {
    title: 'Subsidi: Permintaan Anjal',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 8, ticks: [0, 2, 4, 6, 8] },
    series: [
      { label: 'Dd (anjal)', tone: 'demand', points: [[0, 6], [12, 0]] },
      { label: 'S0 (sebelum subsidi)', tone: 'muted', points: [[0, 0], [8, 8]] },
      { label: 'S1 (selepas subsidi)', tone: 'supply', points: [[1.5, 0], [9.5, 8]] },
    ],
    rules: [
      { y: 5, label: 'P2 (pengeluar terima)', tone: 'muted' },
      { y: 4, label: 'P0', tone: 'muted' },
      { y: 3.5, label: 'P1 (pembeli bayar)', tone: 'muted' },
    ],
    marks: [
      { x: 4, y: 4, label: 'E0', place: 'above', guide: false },
      { x: 5, y: 3.5, label: 'E1', place: 'below', guide: true },
    ],
  },
 
  // Permintaan tak anjal: pembeli untung RM1.00, pengeluar untung RM0.50
  'subsidi-permintaan-tak-anjal': {
    title: 'Subsidi: Permintaan Tak Anjal',
    x: { label: 'Kuantiti (unit)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
    y: { label: 'Harga (RM)', min: 0, max: 8, ticks: [0, 2, 4, 6, 8] },
    series: [
      { label: 'Dd (tak anjal)', tone: 'demand', points: [[2, 8], [6, 0]] },
      { label: 'S0 (sebelum subsidi)', tone: 'muted', points: [[0, 0], [8, 8]] },
      { label: 'S1 (selepas subsidi)', tone: 'supply', points: [[1.5, 0], [9.5, 8]] },
    ],
    rules: [
      { y: 4.5, label: 'P2 (pengeluar terima)', tone: 'muted' },
      { y: 4, label: 'P0', tone: 'muted' },
      { y: 3, label: 'P1 (pembeli bayar)', tone: 'muted' },
    ],
    marks: [
      { x: 4, y: 4, label: 'E0', place: 'above', guide: false },
      { x: 4.5, y: 3, label: 'E1', place: 'below', guide: true },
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



  // Kos purata, kos berubah purata dan kos marginal (Bab 4).
  'kos-purata-marginal': {
    title: 'Keluk AC, AVC dan MC',
    x: { label: 'Kuantiti keluaran (unit)', min: 0, max: 8, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
    y: { label: 'Kos (RM)', min: 0, max: 20, ticks: [0, 4, 8, 12, 16, 20] },
    series: [
      { label: 'AC (Kos Purata)', tone: 'demand', points: [[1, 9], [2, 6], [3, 4.7], [4, 4.3], [5, 4.4], [6, 5], [7, 6], [8, 7.5]] },
      { label: 'AVC (Kos Berubah Purata)', tone: 'supply', points: [[1, 4], [2, 3.5], [3, 3], [4, 3], [5, 3.4], [6, 4.2], [7, 5.3], [8, 6.9]] },
      { label: 'MC (Kos Marginal)', tone: 'marginal', points: [[1, 9], [2, 3], [3, 2], [4, 3], [5, 5], [6, 8], [7, 12], [8, 18]] },
    ],
    marks: [{ x: 4.3, y: 4.3, label: 'MC = AC (AC minimum)', place: 'right', guide: true }],
  },

  // Harga siling di bawah harga keseimbangan: Qd > Qs, berlaku kekurangan.
  'harga-siling': {
    title: 'Harga Siling (Harga Maksimum)',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'Dd (Permintaan)', tone: 'demand', points: [[0, 6], [10, 0]] },
      { label: 'Ss (Penawaran)', tone: 'supply', points: [[0, 0], [10, 6]] },
    ],
    rules: [
      { y: 3, label: 'Pe', tone: 'muted' },
      { y: 1.8, label: 'Harga siling', tone: 'tariff' },
    ],
    marks: [
      { x: 5, y: 3, label: 'E', place: 'above', guide: true },
      { x: 7, y: 1.8, label: 'Qd', place: 'above', guide: true },
      { x: 3, y: 1.8, label: 'Qs', place: 'below', guide: true },
    ],
  },

  // Harga dasar di atas harga keseimbangan: Qs > Qd, berlaku lebihan penawaran.
  'harga-dasar': {
    title: 'Harga Dasar (Harga Minimum)',
    x: { label: 'Kuantiti (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
    series: [
      { label: 'Dd (Permintaan)', tone: 'demand', points: [[0, 6], [10, 0]] },
      { label: 'Ss (Penawaran)', tone: 'supply', points: [[0, 0], [10, 6]] },
    ],
    rules: [
      { y: 3, label: 'Pe', tone: 'muted' },
      { y: 4.2, label: 'Harga dasar', tone: 'tariff' },
    ],
    marks: [
      { x: 5, y: 3, label: 'E', place: 'above', guide: true },
      { x: 3, y: 4.2, label: 'Qd', place: 'above', guide: true },
      { x: 7, y: 4.2, label: 'Qs', place: 'below', guide: true },
    ],
  },

  // Risiko meningkat seiring pulangan dijangka (Bab 3).
  'risiko-pulangan': {
    title: 'Hubungan Risiko dengan Pulangan Pelaburan',
    x: { label: 'Tahap risiko', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'Pulangan (%)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    series: [{ label: 'Garis risiko-pulangan', tone: 'demand', points: [[0, 0.8], [10, 9]] }],
    marks: [
      { x: 1, y: 1.6, label: 'Simpanan tetap', place: 'above' },
      { x: 4.5, y: 4.5, label: 'Unit amanah', place: 'above' },
      { x: 7, y: 6.6, label: 'Saham', place: 'above' },
      { x: 9, y: 8.2, label: 'Hartanah', place: 'below' },
    ],
  },

  // TR memotong TC pada titik pulang modal (Bab 4).
  'hasil-dan-kos': {
    title: 'Jumlah Hasil, Jumlah Kos dan Untung',
    x: { label: 'Kuantiti keluaran (unit)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    y: { label: 'RM', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
    series: [
      { label: 'TR (Jumlah Hasil)', tone: 'demand', points: [[0, 0], [10, 90]] },
      { label: 'TC (Jumlah Kos)', tone: 'marginal', points: [[0, 20], [10, 80]] },
    ],
    marks: [{ x: 6.67, y: 60, label: 'Pulang modal (TR = TC)', place: 'above', guide: true }],
  },
}


export const chartNames = Object.keys(CHART_SPECS)
