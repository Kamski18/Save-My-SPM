import { getTrial, trialSubjectName } from './index.js'

// Topical index for trial papers.
//
// Each topic points at one syllabus chapter and lists the question numbers in
// Paper 1 and Paper 2 that test it. Keep the question numbers in paper order.
// The exam paper itself stays untouched; this file is the study layer that lets
// a student pull every question on a chapter into one set. The same topic id
// across trials is merged, so the set spans every trial.

const BATU_PAHAT_2026 = [
  {
    id: 't4-bab-1',
    form: 'Form 4',
    chapter: 1,
    title: 'Warisan Negara Bangsa',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-1-warisan-negara-bangsa',
    paper1: [1],
    paper2: [1],
  },
  {
    id: 't4-bab-2',
    form: 'Form 4',
    chapter: 2,
    title: 'Kebangkitan Nasionalisme',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-2-kebangkitan-nasionalisme',
    paper1: [2, 3, 4],
    paper2: [],
  },
  {
    id: 't4-bab-3',
    form: 'Form 4',
    chapter: 3,
    title: 'Konflik Dunia dan Pendudukan Jepun di Negara Kita',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-3-konflik-dunia-dan-pendudukan-jepun-di-negara-kita',
    paper1: [5, 6],
    paper2: [],
  },
  {
    id: 't4-bab-4',
    form: 'Form 4',
    chapter: 4,
    title: 'Era Peralihan Kuasa British di Negara Kita',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-4-era-peralihan-kuasa-british-di-negara-kita',
    paper1: [7, 8],
    paper2: [2],
  },
  {
    id: 't4-bab-5',
    form: 'Form 4',
    chapter: 5,
    title: 'Persekutuan Tanah Melayu 1948',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-5-persekutuan-tanah-melayu-1948',
    paper1: [9, 10],
    paper2: [5],
  },
  {
    id: 't4-bab-6',
    form: 'Form 4',
    chapter: 6,
    title: 'Ancaman Komunis dan Perisytiharan Darurat',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-6-ancaman-komunis-dan-perisytiharan-darurat',
    paper1: [11, 12],
    paper2: [],
  },
  {
    id: 't4-bab-7',
    form: 'Form 4',
    chapter: 7,
    title: 'Usaha ke Arah Kemerdekaan',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-7-usaha-ke-arah-kemerdekaan',
    paper1: [13, 14, 17],
    paper2: [],
  },
  {
    id: 't4-bab-8',
    form: 'Form 4',
    chapter: 8,
    title: 'Pilihan Raya',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-8-pilihan-raya',
    paper1: [15, 16],
    paper2: [],
  },
  {
    id: 't4-bab-9',
    form: 'Form 4',
    chapter: 9,
    title: 'Perlembagaan Persekutuan Tanah Melayu 1957',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-9-perlembagaan-persekutuan-tanah-melayu-1957',
    paper1: [18],
    paper2: [],
  },
  {
    id: 't4-bab-10',
    form: 'Form 4',
    chapter: 10,
    title: 'Pemasyhuran Kemerdekaan',
    subjectSlug: 'sejarah-t4',
    chapterSlug: 'bab-10-pemasyhuran-kemerdekaan',
    paper1: [19],
    paper2: [6],
  },
  {
    id: 't5-bab-1',
    form: 'Form 5',
    chapter: 1,
    title: 'Kedaulatan Negara',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-1-Kedaulatan-negara',
    paper1: [20, 21, 22],
    paper2: [],
  },
  {
    id: 't5-bab-2',
    form: 'Form 5',
    chapter: 2,
    title: 'Perlembagaan Persekutuan',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-2-perlembagaan-persekutuan',
    paper1: [23, 24],
    paper2: [],
  },
  {
    id: 't5-bab-3',
    form: 'Form 5',
    chapter: 3,
    title: 'Raja Berperlembagaan dan Demokrasi Berparlimen',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-3-raja-berperlembagaan-dan-demokrasi-berparlimen',
    paper1: [25, 26],
    paper2: [3],
  },
  {
    id: 't5-bab-4',
    form: 'Form 5',
    chapter: 4,
    title: 'Sistem Persekutuan',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-4-sistem-persekutuan',
    paper1: [27, 28],
    paper2: [7],
  },
  {
    id: 't5-bab-5',
    form: 'Form 5',
    chapter: 5,
    title: 'Pembentukan Malaysia',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-5-pembentukan-malaysia',
    paper1: [29, 30],
    paper2: [],
  },
  {
    id: 't5-bab-6',
    form: 'Form 5',
    chapter: 6,
    title: 'Cabaran Selepas Pembentukan Malaysia',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-6-cabaran-selepas-pembentukan-malaysia',
    paper1: [31],
    paper2: [8],
  },
  {
    id: 't5-bab-7',
    form: 'Form 5',
    chapter: 7,
    title: 'Membina Kesejahteraan Negara',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-7-membina-kesejahteraan-negara',
    paper1: [32, 33, 34],
    paper2: [4],
  },
  {
    id: 't5-bab-8',
    form: 'Form 5',
    chapter: 8,
    title: 'Membina Kemakmuran Negara',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-8-membina-kemakmuran-negara',
    paper1: [35, 36],
    paper2: [],
  },
  {
    id: 't5-bab-9',
    form: 'Form 5',
    chapter: 9,
    title: 'Dasar Luar Malaysia',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-9-dasar-luar-malaysia',
    paper1: [37, 38],
    paper2: [],
  },
  {
    id: 't5-bab-10',
    form: 'Form 5',
    chapter: 10,
    title: 'Kecemerlangan Malaysia di Persada Dunia',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-10-kecemerlangan-malaysia-di-persada-dunia',
    paper1: [39, 40],
    paper2: [9],
  },
]

// The Johor Bahru set tests the same chapters in the same question order as the
// Batu Pahat set (questions 1-40 in Paper 1, 1-9 in Paper 2), so it shares the map.
const JOHOR_BAHRU_2026 = BATU_PAHAT_2026

// Kota Tinggi tests the same chapters as Batu Pahat in Paper 1 (questions 1-40),
// but its Paper 2 questions sit on different chapters, so only Paper 2 is remapped.
const KOTA_TINGGI_PAPER2 = {
  't4-bab-1': [1],
  't4-bab-4': [2],
  't4-bab-6': [5],
  't4-bab-7': [4],
  't4-bab-10': [6],
  't5-bab-2': [3],
  't5-bab-4': [7],
  't5-bab-6': [8],
  't5-bab-10': [9],
}

const KOTA_TINGGI_2026 = BATU_PAHAT_2026.map((topic) => ({
  ...topic,
  paper2: KOTA_TINGGI_PAPER2[topic.id] || [],
}))

// Muar's Paper 2 matches Batu Pahat chapter for chapter; Paper 1 differs only on
// the questions listed here, so the rest of the Paper 1 map is inherited.
const MUAR_PAPER1 = {
  't4-bab-5': [9],
  't4-bab-7': [10, 13, 14, 16, 17, 18],
  't4-bab-8': [15],
  't4-bab-9': [],
  't4-bab-10': [19],
  't5-bab-6': [32],
  't5-bab-7': [33, 34],
  't5-bab-8': [31, 35, 36],
}

const MUAR_2026 = BATU_PAHAT_2026.map((topic) => ({
  ...topic,
  paper1: topic.id in MUAR_PAPER1 ? MUAR_PAPER1[topic.id] : topic.paper1,
}))

// The newer sets follow the same forty-question blueprint, but each of them
// moves several questions onto different chapters, so every set carries its own
// map instead of inheriting Batu Pahat's. Each entry lists the Paper 1 questions
// and, only where the set has them, the Paper 2 questions. A chapter left out of
// a map has no questions from that set, which mergeTopics already handles.
function mapTopics(map) {
  return BATU_PAHAT_2026.map((topic) => {
    const entry = map[topic.id] || {}
    return {
      ...topic,
      paper1: entry.paper1 || [],
      paper2: entry.paper2 || [],
    }
  })
}

const NEGERI_SEMBILAN_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2, 25], paper2: [1] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6], paper2: [2] },
  't4-bab-4': { paper1: [7, 8] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12], paper2: [5] },
  't4-bab-7': { paper1: [13, 14, 17] },
  't4-bab-8': { paper1: [15, 16] },
  't4-bab-9': { paper1: [18], paper2: [6] },
  't4-bab-10': { paper1: [19, 20] },
  't5-bab-1': { paper1: [21, 22, 23] },
  't5-bab-2': { paper1: [24] },
  't5-bab-3': { paper1: [26], paper2: [3] },
  't5-bab-4': { paper1: [27, 28], paper2: [7] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31], paper2: [8] },
  't5-bab-7': { paper1: [32, 33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38] },
  't5-bab-10': { paper1: [39, 40], paper2: [9] },
})

const PAHANG_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [5] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6] },
  't4-bab-4': { paper1: [7, 8, 14], paper2: [1] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 17], paper2: [2] },
  't4-bab-8': { paper1: [15, 16], paper2: [6] },
  't4-bab-9': { paper1: [18] },
  't4-bab-10': { paper1: [19] },
  't5-bab-1': { paper1: [20, 21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26], paper2: [7] },
  't5-bab-4': { paper1: [27, 28], paper2: [3] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31], paper2: [8] },
  't5-bab-7': { paper1: [32, 33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40] },
})

const PERAK_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6], paper2: [1] },
  't4-bab-4': { paper1: [7, 8], paper2: [5] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12], paper2: [2] },
  't4-bab-7': { paper1: [13, 14], paper2: [6] },
  't4-bab-8': { paper1: [15, 16] },
  't4-bab-9': { paper1: [17, 18] },
  't4-bab-10': { paper1: [20] },
  't5-bab-1': { paper1: [19, 21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26], paper2: [7] },
  't5-bab-4': { paper1: [27, 28], paper2: [3] },
  't5-bab-5': { paper1: [29, 30, 31] },
  't5-bab-6': { paper1: [32, 33], paper2: [8] },
  't5-bab-8': { paper1: [34, 35] },
  't5-bab-9': { paper1: [36, 37, 38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40], paper2: [4] },
})

const PERLIS_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6], paper2: [1] },
  't4-bab-4': { paper1: [7, 8, 9], paper2: [5] },
  't4-bab-5': { paper1: [10] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 14], paper2: [6] },
  't4-bab-8': { paper1: [15, 16], paper2: [2] },
  't4-bab-9': { paper1: [17, 18] },
  't4-bab-10': { paper1: [19, 20] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26], paper2: [7] },
  't5-bab-4': { paper1: [27, 28], paper2: [3] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31], paper2: [8] },
  't5-bab-7': { paper1: [32, 33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40] },
})

const PULAU_PINANG_SET1_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2] },
  't4-bab-2': { paper1: [3, 4], paper2: [1] },
  't4-bab-3': { paper1: [5, 6] },
  't4-bab-4': { paper1: [7, 8] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12], paper2: [5] },
  't4-bab-7': { paper1: [13, 14, 16, 17] },
  't4-bab-8': { paper1: [15], paper2: [2] },
  't4-bab-10': { paper1: [18, 19, 20], paper2: [6] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26] },
  't5-bab-4': { paper1: [27, 28], paper2: [3, 7] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31, 32], paper2: [8] },
  't5-bab-7': { paper1: [33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38] },
  't5-bab-10': { paper1: [39, 40], paper2: [9] },
})

const PUTRAJAYA_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4], paper2: [6] },
  't4-bab-3': { paper1: [5, 6], paper2: [5] },
  't4-bab-4': { paper1: [7, 8] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12], paper2: [2] },
  't4-bab-7': { paper1: [13, 14, 17] },
  't4-bab-8': { paper1: [15, 16] },
  't4-bab-9': { paper1: [18] },
  't4-bab-10': { paper1: [19] },
  't5-bab-1': { paper1: [20, 21, 22, 23] },
  't5-bab-2': { paper1: [24, 25] },
  't5-bab-3': { paper1: [26] },
  't5-bab-4': { paper1: [27, 28], paper2: [3] },
  't5-bab-5': { paper1: [30, 31], paper2: [7] },
  't5-bab-6': { paper1: [29, 32, 33] },
  't5-bab-7': { paper1: [34, 35], paper2: [4] },
  't5-bab-8': { paper1: [36, 37], paper2: [8] },
  't5-bab-9': { paper1: [38, 39], paper2: [9] },
  't5-bab-10': { paper1: [40] },
})

const SABAH_SET1_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2] },
  't4-bab-2': { paper1: [3, 4, 5, 6], paper2: [1] },
  't4-bab-3': { paper1: [7, 8, 9] },
  't4-bab-4': { paper1: [10, 11], paper2: [5] },
  't4-bab-5': { paper1: [12] },
  't4-bab-6': { paper1: [13, 14], paper2: [6] },
  't4-bab-7': { paper1: [15, 16] },
  't4-bab-8': { paper1: [17] },
  't4-bab-9': { paper1: [18, 19], paper2: [2] },
  't5-bab-1': { paper1: [20, 21] },
  't5-bab-2': { paper1: [22, 23] },
  't5-bab-3': { paper1: [24, 25], paper2: [3] },
  't5-bab-4': { paper1: [26, 27] },
  't5-bab-5': { paper1: [28, 29], paper2: [7] },
  't5-bab-6': { paper1: [30, 31], paper2: [8] },
  't5-bab-7': { paper1: [32, 33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40] },
})

const SABAH_SET2_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4, 5] },
  't4-bab-3': { paper1: [6, 7, 8], paper2: [5] },
  't4-bab-4': { paper1: [9, 10, 15] },
  't4-bab-5': { paper1: [11, 12], paper2: [6] },
  't4-bab-6': { paper1: [13, 14] },
  't4-bab-7': { paper1: [16, 18], paper2: [2] },
  't4-bab-8': { paper1: [17] },
  't4-bab-9': { paper1: [19] },
  't4-bab-10': { paper1: [20] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26], paper2: [3] },
  't5-bab-4': { paper1: [27, 28], paper2: [7] },
  't5-bab-5': { paper1: [29, 30], paper2: [8] },
  't5-bab-6': { paper1: [31, 32] },
  't5-bab-7': { paper1: [33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38] },
  't5-bab-10': { paper1: [39, 40], paper2: [9] },
})

// Sarawak sets 1 and 2 share a Paper 1 (the same forty questions), so only the
// Paper 2 mapping differs between them.
const SARAWAK_SET1_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2, 25], paper2: [1] },
  't4-bab-2': { paper1: [3, 4, 5], paper2: [5] },
  't4-bab-3': { paper1: [6] },
  't4-bab-4': { paper1: [7, 8, 9], paper2: [2] },
  't4-bab-5': { paper1: [10] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 14] },
  't4-bab-8': { paper1: [15, 16, 17, 18] },
  't4-bab-9': { paper1: [19], paper2: [6] },
  't4-bab-10': { paper1: [20] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [26], paper2: [3] },
  't5-bab-4': { paper1: [27, 28], paper2: [7] },
  't5-bab-5': { paper1: [29, 30], paper2: [4] },
  't5-bab-6': { paper1: [31, 32] },
  't5-bab-7': { paper1: [33, 34], paper2: [8] },
  't5-bab-8': { paper1: [35, 36, 37] },
  't5-bab-9': { paper1: [38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40] },
})

const SARAWAK_SET2_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2, 25] },
  't4-bab-2': { paper1: [3, 4, 5], paper2: [1] },
  't4-bab-3': { paper1: [6] },
  't4-bab-4': { paper1: [7, 8, 9] },
  't4-bab-5': { paper1: [10], paper2: [5] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 14] },
  't4-bab-8': { paper1: [15, 16, 17, 18], paper2: [2] },
  't4-bab-9': { paper1: [19] },
  't4-bab-10': { paper1: [20], paper2: [6] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [26] },
  't5-bab-4': { paper1: [27, 28], paper2: [7] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31, 32], paper2: [8] },
  't5-bab-7': { paper1: [33, 34], paper2: [3] },
  't5-bab-8': { paper1: [35, 36, 37] },
  't5-bab-9': { paper1: [38], paper2: [4] },
  't5-bab-10': { paper1: [39, 40], paper2: [9] },
})

const SBP_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6] },
  't4-bab-4': { paper1: [7, 8] },
  't4-bab-5': { paper1: [9, 10], paper2: [5] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 14] },
  't4-bab-8': { paper1: [15, 16], paper2: [2] },
  't4-bab-9': { paper1: [17, 18] },
  't4-bab-10': { paper1: [19], paper2: [6] },
  't5-bab-1': { paper1: [20, 21] },
  't5-bab-2': { paper1: [23, 24], paper2: [3] },
  't5-bab-3': { paper1: [25, 26], paper2: [7] },
  't5-bab-4': { paper1: [27, 28] },
  't5-bab-5': { paper1: [29, 30], paper2: [8] },
  't5-bab-6': { paper1: [31, 32] },
  't5-bab-7': { paper1: [22, 33, 34] },
  't5-bab-8': { paper1: [35, 36], paper2: [4] },
  't5-bab-9': { paper1: [37, 38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40] },
})

const SELANGOR_SET1_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6] },
  't4-bab-4': { paper1: [7, 8] },
  't4-bab-5': { paper1: [9, 10], paper2: [5] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 17] },
  't4-bab-8': { paper1: [14, 15, 16], paper2: [2] },
  't4-bab-9': { paper1: [18], paper2: [6] },
  't4-bab-10': { paper1: [19] },
  't5-bab-1': { paper1: [20, 21, 22] },
  't5-bab-2': { paper1: [23, 24], paper2: [3] },
  't5-bab-3': { paper1: [25, 26], paper2: [7] },
  't5-bab-4': { paper1: [27, 28], paper2: [4] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31, 32] },
  't5-bab-7': { paper1: [33, 34], paper2: [8] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40] },
})

const TERENGGANU_MPP3_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2] },
  't4-bab-2': { paper1: [3, 4], paper2: [5] },
  't4-bab-3': { paper1: [5, 6], paper2: [1] },
  't4-bab-4': { paper1: [7, 8] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12], paper2: [6] },
  't4-bab-7': { paper1: [13, 14, 17], paper2: [2] },
  't4-bab-8': { paper1: [15, 16] },
  't4-bab-9': { paper1: [18] },
  't4-bab-10': { paper1: [20] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [19, 25, 26], paper2: [3] },
  't5-bab-4': { paper1: [27, 28] },
  't5-bab-5': { paper1: [29, 30], paper2: [7] },
  't5-bab-6': { paper1: [31] },
  't5-bab-7': { paper1: [32, 33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36], paper2: [8] },
  't5-bab-9': { paper1: [37, 38], paper2: [9] },
  't5-bab-10': { paper1: [39, 40] },
})

const KEDAH_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6], paper2: [5] },
  't4-bab-4': { paper1: [7, 8], paper2: [2] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12], paper2: [6] },
  't4-bab-7': { paper1: [13, 14, 18] },
  't4-bab-8': { paper1: [15, 16] },
  't4-bab-9': { paper1: [17], paper2: [7] },
  't4-bab-10': { paper1: [19, 20] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26], paper2: [3] },
  't5-bab-4': { paper1: [27] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [28, 31, 32], paper2: [8] },
  't5-bab-7': { paper1: [33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38, 39], paper2: [9] },
  't5-bab-10': { paper1: [40] },
})

const KELANTAN_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6], paper2: [5] },
  't4-bab-4': { paper1: [7], paper2: [2] },
  't4-bab-5': { paper1: [8, 9, 10, 11, 12] },
  't4-bab-6': { paper1: [13, 14] },
  't4-bab-7': { paper1: [15, 16] },
  't4-bab-8': { paper1: [17] },
  't4-bab-9': { paper1: [18, 19], paper2: [6] },
  't4-bab-10': { paper1: [20] },
  't5-bab-1': { paper1: [21, 22, 23] },
  't5-bab-2': { paper1: [24, 26, 27] },
  't5-bab-3': { paper1: [25, 28, 29, 30], paper2: [3] },
  't5-bab-4': { paper1: [31, 32, 33, 34, 35], paper2: [7] },
  't5-bab-5': { paper1: [36, 37, 38, 39, 40] },
  't5-bab-6': { paper2: [8] },
  't5-bab-7': { paper2: [4] },
  't5-bab-10': { paper2: [9] },
})

const KL_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4] },
  't4-bab-3': { paper1: [5, 6] },
  't4-bab-4': { paper1: [7, 8], paper2: [5] },
  't4-bab-5': { paper1: [9, 10] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 14], paper2: [2] },
  't4-bab-8': { paper1: [15, 16] },
  't4-bab-9': { paper1: [17, 18], paper2: [6] },
  't4-bab-10': { paper1: [19] },
  't5-bab-1': { paper1: [20, 21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26], paper2: [3] },
  't5-bab-4': { paper1: [27, 28], paper2: [7] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31, 32], paper2: [4] },
  't5-bab-7': { paper1: [33, 34], paper2: [8] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38] },
  't5-bab-10': { paper1: [39, 40], paper2: [9] },
})

const MELAKA_2026 = mapTopics({
  't4-bab-1': { paper1: [1, 2], paper2: [1] },
  't4-bab-2': { paper1: [3, 4, 5, 6] },
  't4-bab-3': { paper1: [7, 8, 9], paper2: [2] },
  't4-bab-4': { paper1: [10, 11, 12] },
  't4-bab-5': { paper1: [13] },
  't4-bab-6': { paper1: [14, 15], paper2: [5] },
  't4-bab-7': { paper1: [16, 17] },
  't4-bab-8': { paper1: [18] },
  't4-bab-9': { paper1: [19], paper2: [6] },
  't4-bab-10': { paper1: [20] },
  't5-bab-1': { paper1: [21, 22] },
  't5-bab-2': { paper1: [23, 24] },
  't5-bab-3': { paper1: [25, 26], paper2: [7] },
  't5-bab-4': { paper1: [27, 28], paper2: [3] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31, 32], paper2: [8] },
  't5-bab-7': { paper1: [33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [38] },
  't5-bab-10': { paper1: [37, 39, 40], paper2: [9] },
})

const PASIR_GUDANG_2026 = mapTopics({
  't4-bab-1': { paper1: [1], paper2: [1] },
  't4-bab-2': { paper1: [2, 3, 4] },
  't4-bab-3': { paper1: [5, 6] },
  't4-bab-4': { paper1: [7, 8], paper2: [2] },
  't4-bab-5': { paper1: [9, 10], paper2: [5] },
  't4-bab-6': { paper1: [11, 12] },
  't4-bab-7': { paper1: [13, 14] },
  't4-bab-8': { paper1: [15, 16] },
  't4-bab-9': { paper1: [17, 18] },
  't4-bab-10': { paper1: [19], paper2: [6] },
  't5-bab-1': { paper1: [20, 21, 22] },
  't5-bab-2': { paper1: [23, 24], paper2: [3] },
  't5-bab-3': { paper1: [25, 26] },
  't5-bab-4': { paper1: [27, 28], paper2: [7] },
  't5-bab-5': { paper1: [29, 30] },
  't5-bab-6': { paper1: [31, 32], paper2: [8] },
  't5-bab-7': { paper1: [33, 34], paper2: [4] },
  't5-bab-8': { paper1: [35, 36] },
  't5-bab-9': { paper1: [37, 38] },
  't5-bab-10': { paper1: [39, 40], paper2: [9] },
})

// Matematik chapter titles match the notes catalogue, which is DLP, so the
// topical index reads in the same words as the chapter it opens. Questions that
// test earlier-secondary work carry no chapter: they sit in one Form 1–3 group.
function chapterTopic(id, form, chapter, title, subjectSlug, chapterSlug = null) {
  return { id, form, chapter, title, subjectSlug, chapterSlug, paper1: [], paper2: [] }
}

function paper1Map(topics, questions) {
  return topics.map((topic) => ({
    ...topic,
    paper1: questions[topic.id] || [],
  }))
}

const MATEMATIK_TOPICS = [
  chapterTopic('math-t4-1', 'Form 4', 1, 'Quadratic Functions and Equations in One Variable', 'mathematics-t4', 'chapter-1-quadratic-functions-and-equations-in-one-variable'),
  chapterTopic('math-t4-2', 'Form 4', 2, 'Number Bases', 'mathematics-t4', 'chapter-2-number-bases'),
  chapterTopic('math-t4-3', 'Form 4', 3, 'Logical Reasoning', 'mathematics-t4', 'chapter-3-logical-reasoning'),
  chapterTopic('math-t4-4', 'Form 4', 4, 'Operations on Sets', 'mathematics-t4', 'chapter-4-operations-on-sets'),
  chapterTopic('math-t4-5', 'Form 4', 5, 'Network in Graph Theory', 'mathematics-t4', 'chapter-5-network-in-graph-theory'),
  chapterTopic('math-t4-6', 'Form 4', 6, 'Linear Inequalities in Two Variables', 'mathematics-t4', 'chapter-6-linear-inequalities-in-two-variables'),
  chapterTopic('math-t4-7', 'Form 4', 7, 'Graphs of Motion', 'mathematics-t4', 'chapter-7-graphs-of-motion'),
  chapterTopic('math-t4-8', 'Form 4', 8, 'Measures of Dispersion for Ungrouped Data', 'mathematics-t4', 'chapter-8-measures-of-dispersion-for-ungrouped-data'),
  chapterTopic('math-t4-9', 'Form 4', 9, 'Probability of Combined Events', 'mathematics-t4', 'chapter-9-probability-of-combined-events'),
  chapterTopic('math-t4-10', 'Form 4', 10, 'Consumer Mathematics: Financial Management', 'mathematics-t4', 'chapter-10-consumer-mathematics-financial-management'),
  chapterTopic('math-t5-1', 'Form 5', 1, 'Variation', 'mathematics', 'chapter-1-variation'),
  chapterTopic('math-t5-2', 'Form 5', 2, 'Matrices', 'mathematics', 'chapter-2-matrices'),
  chapterTopic('math-t5-3', 'Form 5', 3, 'Consumer Mathematics: Insurance', 'mathematics', 'chapter-3-consumer-mathematics-insurance'),
  chapterTopic('math-t5-4', 'Form 5', 4, 'Consumer Mathematics: Taxation', 'mathematics', 'chapter-4-consumer-mathematics-taxation'),
  chapterTopic('math-t5-5', 'Form 5', 5, 'Congruency, Enlargement and Combined Transformations', 'mathematics', 'chapter-5-congruency-enlargement-combined-transformations'),
  chapterTopic('math-t5-6', 'Form 5', 6, 'Ratios and Graphs of Trigonometric Functions', 'mathematics', 'chapter-6-ratios-and-graphs-of-trigonometric-functions'),
  chapterTopic('math-t5-7', 'Form 5', 7, 'Measures of Dispersion for Grouped Data', 'mathematics', 'chapter-7-measures-of-dispersion-for-grouped-data'),
  chapterTopic('math-t5-8', 'Form 5', 8, 'Mathematical Modeling', 'mathematics', 'chapter-8-mathematical-modeling'),
  chapterTopic('math-f123-numbers', 'Form 1–3', null, 'Numbers and Factors'),
  chapterTopic('math-f123-patterns', 'Form 1–3', null, 'Patterns and Sequences'),
  chapterTopic('math-f123-ratio', 'Form 1–3', null, 'Ratio, Rate and Proportion'),
  chapterTopic('math-f123-algebra', 'Form 1–3', null, 'Algebraic Expressions and Formulae'),
  chapterTopic('math-f123-indices', 'Form 1–3', null, 'Indices'),
  chapterTopic('math-f123-stdform', 'Form 1–3', null, 'Standard Form and Significant Figures'),
  chapterTopic('math-f123-linear', 'Form 1–3', null, 'Linear Equations and Inequalities'),
  chapterTopic('math-f123-lines', 'Form 1–3', null, 'Lines, Angles and Polygons'),
  chapterTopic('math-f123-circles', 'Form 1–3', null, 'Circles'),
  chapterTopic('math-f123-solids', 'Form 1–3', null, 'Three-Dimensional Shapes'),
  chapterTopic('math-f123-graphs', 'Form 1–3', null, 'Graphs of Functions'),
  chapterTopic('math-f123-coords', 'Form 1–3', null, 'Coordinates and Straight Lines'),
  chapterTopic('math-f123-transforms', 'Form 1–3', null, 'Transformations'),
  chapterTopic('math-f123-loci', 'Form 1–3', null, 'Loci in Two Dimensions'),
  chapterTopic('math-f123-scale', 'Form 1–3', null, 'Scale Drawings and Plans'),
  chapterTopic('math-f123-trigratio', 'Form 1–3', null, 'Trigonometric Ratios'),
  chapterTopic('math-f123-pythagoras', 'Form 1–3', null, 'Pythagoras Theorem'),
  chapterTopic('math-f123-consumer', 'Form 1–3', null, 'Consumer Mathematics: Savings and Debt'),
]

// Each state sat a different forty-question paper, so each one keeps its own
// map: the id of every topic that paper tests, and its question numbers there.
function matematikMap(questions) {
  return paper1Map(MATEMATIK_TOPICS, questions)
}

const MATEMATIK_KEDAH_2026 = matematikMap({
  'math-t4-2': [1, 2],
  'math-t4-1': [9],
  'math-t4-3': [29],
  'math-t4-4': [31, 32],
  'math-t4-5': [33],
  'math-t4-6': [14],
  'math-t4-7': [15, 16],
  'math-t4-8': [34, 35, 37, 38],
  'math-t4-9': [36, 39],
  'math-t4-10': [6],
  'math-t5-1': [17, 18, 19],
  'math-t5-2': [20, 21],
  'math-t5-3': [10, 13],
  'math-t5-4': [7],
  'math-t5-5': [24],
  'math-t5-6': [27, 28],
  'math-t5-7': [40],
  'math-f123-patterns': [4, 30],
  'math-f123-algebra': [11],
  'math-f123-indices': [3],
  'math-f123-linear': [8],
  'math-f123-lines': [22],
  'math-f123-solids': [5],
  'math-f123-coords': [12],
  'math-f123-transforms': [25, 26],
  'math-f123-loci': [23],
})

const MATEMATIK_KELANTAN_2026 = matematikMap({
  'math-t4-2': [23],
  'math-t4-1': [11],
  'math-t4-4': [22],
  'math-t4-5': [24],
  'math-t4-6': [28],
  'math-t4-7': [35],
  'math-t4-8': [10, 26],
  'math-t4-9': [15, 27],
  'math-t4-10': [36],
  'math-t5-1': [31, 33],
  'math-t5-2': [29, 30],
  'math-t5-3': [34],
  'math-t5-4': [37],
  'math-t5-5': [38],
  'math-t5-6': [40],
  'math-t5-7': [39],
  'math-f123-patterns': [1],
  'math-f123-ratio': [2],
  'math-f123-algebra': [3, 7, 8],
  'math-f123-linear': [4, 5],
  'math-f123-lines': [6, 9],
  'math-f123-indices': [12],
  'math-f123-circles': [13, 21],
  'math-f123-solids': [14],
  'math-f123-stdform': [16],
  'math-f123-consumer': [17],
  'math-f123-scale': [18],
  'math-f123-trigratio': [19],
  'math-f123-coords': [20],
  'math-f123-loci': [25],
  'math-f123-graphs': [32],
})

const MATEMATIK_KL_2026 = matematikMap({
  'math-t4-2': [2, 4],
  'math-t4-5': [37],
  'math-t4-1': [15, 16],
  'math-t4-6': [17, 18, 19],
  'math-t4-7': [20, 21],
  'math-t4-4': [35],
  'math-t4-8': [36],
  'math-t4-9': [29, 38],
  'math-t4-10': [5],
  'math-t5-1': [22, 23],
  'math-t5-2': [25, 26],
  'math-t5-3': [3, 24],
  'math-t5-4': [27, 32],
  'math-t5-5': [31],
  'math-t5-6': [34],
  'math-t5-7': [39, 40],
  'math-f123-indices': [1],
  'math-f123-patterns': [6],
  'math-f123-ratio': [12],
  'math-f123-algebra': [9, 10, 11],
  'math-f123-solids': [7, 13],
  'math-f123-lines': [8],
  'math-f123-consumer': [14],
  'math-f123-circles': [33],
  'math-f123-scale': [30],
  'math-f123-pythagoras': [28],
})

const MATEMATIK_MELAKA_2026 = matematikMap({
  'math-t4-2': [2],
  'math-t4-3': [4],
  'math-t4-5': [12],
  'math-t4-1': [17],
  'math-t4-4': [25, 26],
  'math-t4-8': [8, 24],
  'math-t4-9': [28],
  'math-t4-7': [35],
  'math-t4-10': [32],
  'math-t5-1': [22, 23],
  'math-t5-2': [10, 13, 14],
  'math-t5-3': [36],
  'math-t5-4': [27, 29],
  'math-t5-5': [34],
  'math-t5-6': [37, 39],
  'math-f123-numbers': [11],
  'math-f123-patterns': [5],
  'math-f123-algebra': [18, 19],
  'math-f123-indices': [7],
  'math-f123-stdform': [1],
  'math-f123-linear': [33],
  'math-f123-circles': [20],
  'math-f123-solids': [40],
  'math-f123-coords': [21, 38],
  'math-f123-loci': [16],
  'math-f123-scale': [30, 31],
  'math-f123-trigratio': [6],
  'math-f123-pythagoras': [9],
  'math-f123-consumer': [3, 15],
})

const MATEMATIK_NEGERI_SEMBILAN_2026 = matematikMap({
  'math-t4-2': [21],
  'math-t4-1': [22],
  'math-t4-3': [35],
  'math-t4-4': [7, 37],
  'math-t4-5': [31],
  'math-t4-7': [9],
  'math-t4-8': [15, 27],
  'math-t4-9': [2, 38],
  'math-t4-10': [32],
  'math-t5-1': [3, 36],
  'math-t5-2': [8, 40],
  'math-t5-3': [6, 24],
  'math-t5-4': [4],
  'math-t5-6': [29, 30, 34],
  'math-t5-7': [17],
  'math-f123-indices': [5, 23],
  'math-f123-stdform': [18, 25],
  'math-f123-algebra': [10, 11],
  'math-f123-linear': [14, 28],
  'math-f123-lines': [26],
  'math-f123-circles': [12, 19],
  'math-f123-solids': [13],
  'math-f123-coords': [1, 33],
  'math-f123-trigratio': [16, 39],
  'math-f123-consumer': [20],
})

const MATEMATIK_PAHANG_2026 = matematikMap({
  'math-t4-2': [18],
  'math-t4-1': [19],
  'math-t4-3': [13, 14, 15],
  'math-t4-4': [21, 22],
  'math-t4-5': [16, 17],
  'math-t4-6': [23],
  'math-t4-7': [24],
  'math-t4-8': [7, 25, 38, 39],
  'math-t4-10': [26],
  'math-t5-1': [27, 28],
  'math-t5-2': [33, 34, 35, 36],
  'math-t5-3': [30],
  'math-t5-5': [31, 32],
  'math-t5-6': [37],
  'math-t5-7': [40],
  'math-f123-numbers': [1, 2],
  'math-f123-ratio': [3],
  'math-f123-algebra': [5],
  'math-f123-stdform': [9],
  'math-f123-lines': [4],
  'math-f123-circles': [6],
  'math-f123-solids': [20],
  'math-f123-coords': [12],
  'math-f123-transforms': [8],
  'math-f123-loci': [11],
  'math-f123-consumer': [10, 29],
})

const SAINS_TOPICS = [
  chapterTopic('sci-t4-1', 'Form 4', 1, 'Safety Measures in the Laboratory', 'sains-t4', 'bab-1-safety-measures-in-the-laboratory'),
  chapterTopic('sci-t4-2', 'Form 4', 2, 'Emergency Help', 'sains-t4', 'bab-2-emergency-help'),
  chapterTopic('sci-t4-3', 'Form 4', 3, 'Techniques of Measuring Body Health Parameters', 'sains-t4', 'bab-3-techniques-of-measuring-body-health-parameters'),
  chapterTopic('sci-t4-4', 'Form 4', 4, 'Green Technology in Environmental Sustainability', 'sains-t4', 'bab-4-green-technology-in-environmental-sustainability'),
  chapterTopic('sci-t4-5', 'Form 4', 5, 'Genetics', 'sains-t4', 'bab-5-genetics'),
  chapterTopic('sci-t4-6', 'Form 4', 6, 'Support, Movement and Growth', 'sains-t4'),
  chapterTopic('sci-t4-7', 'Form 4', 7, 'Body Coordination', 'sains-t4'),
  chapterTopic('sci-t4-8', 'Form 4', 8, 'Elements and Substances', 'sains-t4'),
  chapterTopic('sci-t4-9', 'Form 4', 9, 'Chemicals in Industry', 'sains-t4'),
  chapterTopic('sci-t4-10', 'Form 4', 10, 'Chemicals in Medicine and Health', 'sains-t4'),
  chapterTopic('sci-t4-11', 'Form 4', 11, 'Force and Motion', 'sains-t4'),
  chapterTopic('sci-t4-12', 'Form 4', 12, 'Nuclear Energy', 'sains-t4'),
  chapterTopic('sci-t5-1', 'Form 5', 1, 'Microorganisms', 'science', 'chapter-1-microorganisms'),
  chapterTopic('sci-t5-2', 'Form 5', 2, 'Nutrition and Food Technology', 'science', 'chapter-2-nutrition-and-food-technology'),
  chapterTopic('sci-t5-3', 'Form 5', 3, 'Environmental Sustainability', 'science', 'chapter-3-environmental-sustainability'),
  chapterTopic('sci-t5-4', 'Form 5', 4, 'Rate of Reaction', 'science', 'chapter-4-rate-of-reaction'),
  chapterTopic('sci-t5-5', 'Form 5', 5, 'Carbon Compounds', 'science', 'chapter-5-carbon-compounds'),
  chapterTopic('sci-t5-6', 'Form 5', 6, 'Electrochemistry', 'science', 'chapter-6-electrochemistry'),
  chapterTopic('sci-t5-7', 'Form 5', 7, 'Light and Optics', 'science', 'chapter-7-light-and-optics'),
  chapterTopic('sci-t5-8', 'Form 5', 8, 'Force and Pressure', 'science', 'chapter-8-force-and-pressure'),
  chapterTopic('sci-t5-9', 'Form 5', 9, 'Space Technology', 'science', 'chapter-9-space-technology'),
]

const SAINS_BATU_PAHAT_2022 = paper1Map(SAINS_TOPICS, {
  'sci-t4-1': [1],
  'sci-t4-2': [2],
  'sci-t4-3': [3],
  'sci-t4-4': [4, 5],
  'sci-t4-5': [6],
  'sci-t4-6': [7, 8],
  'sci-t4-7': [9, 10],
  'sci-t4-8': [11, 12],
  'sci-t4-9': [13, 14],
  'sci-t4-10': [15, 16, 17],
  'sci-t4-11': [18],
  'sci-t4-12': [19, 20],
  'sci-t5-1': [21, 22, 23],
  'sci-t5-2': [24, 25],
  'sci-t5-3': [26, 27],
  'sci-t5-4': [28, 29],
  'sci-t5-5': [30, 31],
  'sci-t5-6': [32, 33],
  'sci-t5-7': [34, 35],
  'sci-t5-8': [36, 37, 38, 39],
  'sci-t5-9': [40],
})

const KIMIA_TOPICS = [
  chapterTopic('chem-t4-1', 'Form 4', 1, 'Introduction to Chemistry', 'chemistry-t4', 'bab-1-introduction-to-chemistry'),
  chapterTopic('chem-t4-2', 'Form 4', 2, 'Matter and the Atomic Structure', 'chemistry-t4', 'bab-2-matter-and-the-atomic-structure'),
  chapterTopic('chem-t4-3', 'Form 4', 3, 'The Mole Concept, Chemical Formula and Equation', 'chemistry-t4', 'bab-3-mole-concept-chemical-formula-and-equation'),
  chapterTopic('chem-t4-4', 'Form 4', 4, 'The Periodic Table of Elements', 'chemistry-t4', 'bab-4-the-periodic-table-of-elements'),
  chapterTopic('chem-t4-5', 'Form 4', 5, 'Chemical Bond', 'chemistry-t4', 'bab-5-chemical-bond'),
  chapterTopic('chem-t4-6', 'Form 4', 6, 'Acid, Base and Salt', 'chemistry-t4', 'bab-6-acid-base-and-salt'),
  chapterTopic('chem-t4-7', 'Form 4', 7, 'Rate of Reaction', 'chemistry-t4', 'bab-7-rate-of-reaction'),
  chapterTopic('chem-t4-8', 'Form 4', 8, 'Manufactured Substances in Industry', 'chemistry-t4', 'bab-8-manufactured-substances-in-industry'),
  chapterTopic('chem-t5-1', 'Form 5', 1, 'Redox Equilibrium', 'chemistry', 'bab-1-redox-equilibrium'),
  chapterTopic('chem-t5-2', 'Form 5', 2, 'Carbon Compounds', 'chemistry', 'bab-2-carbon-compounds'),
  chapterTopic('chem-t5-3', 'Form 5', 3, 'Thermochemistry', 'chemistry', 'bab-3-thermochemistry'),
  chapterTopic('chem-t5-4', 'Form 5', 4, 'Polymer', 'chemistry', 'bab-4-polymer'),
  chapterTopic('chem-t5-5', 'Form 5', 5, 'Consumer and Industrial Chemistry', 'chemistry', 'bab-5-consumer-and-industrial-chemistry'),
]

const KIMIA_SMKA_SABK_2021 = paper1Map(KIMIA_TOPICS, {
  'chem-t4-2': [1, 25, 28],
  'chem-t4-3': [6, 15, 29],
  'chem-t4-4': [5, 14, 26, 30],
  'chem-t4-5': [11, 31],
  'chem-t4-6': [2, 3, 12, 32, 33, 38],
  'chem-t4-7': [4, 18, 27, 35],
  'chem-t4-8': [34, 39],
  'chem-t5-1': [7, 19, 20, 40],
  'chem-t5-2': [16, 21, 37],
  'chem-t5-3': [9, 13, 17, 22],
  'chem-t5-4': [10, 24],
  'chem-t5-5': [8, 23, 36],
})

const BIOLOGI_TOPICS = [
  chapterTopic('bio-t4-1', 'Form 4', 1, 'Introduction to Biology and Laboratory Rules', 'biology-t4', 'bab-1-introduction-to-biology-and-laboratory-rules'),
  chapterTopic('bio-t4-2', 'Form 4', 2, 'Cell Biology and Organisation', 'biology-t4', 'bab-2-cell-biology-and-organisation'),
  chapterTopic('bio-t4-3', 'Form 4', 3, 'Movement of Substances across a Plasma Membrane', 'biology-t4', 'bab-3-movement-of-substances-across-a-plasma-membrane'),
  chapterTopic('bio-t4-4', 'Form 4', 4, 'Chemical Composition in a Cell', 'biology-t4', 'bab-4-chemical-composition-in-a-cell'),
  chapterTopic('bio-t4-5', 'Form 4', 5, 'Metabolism and Enzymes', 'biology-t4', 'bab-5-metabolism-and-enzymes'),
  chapterTopic('bio-t4-6', 'Form 4', 6, 'Cell Division', 'biology-t4', 'bab-6-cell-division'),
  chapterTopic('bio-t4-7', 'Form 4', 7, 'Cellular Respiration', 'biology-t4', 'bab-7-cellular-respiration'),
  chapterTopic('bio-t4-8', 'Form 4', 8, 'Respiratory Systems in Humans and Animals', 'biology-t4', 'bab-8-respiratory-systems-in-humans-and-animals'),
  chapterTopic('bio-t4-9', 'Form 4', 9, 'Nutrition and the Human Digestive System', 'biology-t4', 'bab-9-nutrition-and-the-human-digestive-system'),
  chapterTopic('bio-t4-10', 'Form 4', 10, 'Transport in Humans and Animals', 'biology-t4', 'bab-10-transport-in-humans-and-animals'),
  chapterTopic('bio-t4-11', 'Form 4', 11, 'Immunity in Humans', 'biology-t4', 'bab-11-immunity-in-humans'),
  chapterTopic('bio-t4-12', 'Form 4', 12, 'Coordination and Response in Humans', 'biology-t4', 'bab-12-coordination-and-response-in-humans'),
  chapterTopic('bio-t4-13', 'Form 4', 13, 'Homeostasis and the Human Urinary System', 'biology-t4', 'bab-13-homeostasis-and-the-human-urinary-system'),
  chapterTopic('bio-t4-14', 'Form 4', 14, 'Support and Movement in Humans and Animals', 'biology-t4', 'bab-14-support-and-movement-in-humans-and-animals'),
  chapterTopic('bio-t4-15', 'Form 4', 15, 'Sexual Reproduction, Development and Growth in Humans and Animals', 'biology-t4', 'bab-15-sexual-reproduction-development-and-growth-in-humans-and-animals'),
  chapterTopic('bio-t5-1', 'Form 5', 1, 'Organisation of Plant Tissues and Growth', 'biology', 'bab-1-organisation-of-plant-tissues-and-growth'),
  chapterTopic('bio-t5-2', 'Form 5', 2, 'Leaf Structure and Function', 'biology', 'bab-2-leaf-structure-and-function'),
  chapterTopic('bio-t5-3', 'Form 5', 3, 'Nutrition in Plants', 'biology', 'bab-3-nutrition-in-plants'),
  chapterTopic('bio-t5-4', 'Form 5', 4, 'Transport in Plants', 'biology', 'bab-4-transport-in-plants'),
  chapterTopic('bio-t5-5', 'Form 5', 5, 'Response in Plants', 'biology', 'bab-5-response-in-plants'),
  chapterTopic('bio-t5-6', 'Form 5', 6, 'Sexual Reproduction in Flowering Plants', 'biology', 'bab-6-sexual-reproduction-in-flowering-plants'),
  chapterTopic('bio-t5-7', 'Form 5', 7, 'Adaptations of Plants in Different Habitats', 'biology', 'bab-7-adaptations-of-plants-in-different-habitats'),
  chapterTopic('bio-t5-8', 'Form 5', 8, 'Biodiversity', 'biology', 'bab-8-biodiversity'),
  chapterTopic('bio-t5-9', 'Form 5', 9, 'Ecosystem', 'biology', 'bab-9-ecosystem'),
  chapterTopic('bio-t5-10', 'Form 5', 10, 'Environmental Sustainability', 'biology', 'bab-10-environmental-sustainability'),
  chapterTopic('bio-t5-11', 'Form 5', 11, 'Inheritance', 'biology', 'bab-11-inheritance'),
  chapterTopic('bio-t5-12', 'Form 5', 12, 'Variation', 'biology', 'bab-12-variation'),
  chapterTopic('bio-t5-13', 'Form 5', 13, 'Genetic Technology', 'biology', 'bab-13-genetic-technology'),
]

const BIOLOGI_JOHOR_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1, 2], 'bio-t4-2': [3], 'bio-t4-3': [4, 5], 'bio-t4-4': [6], 'bio-t4-5': [7], 'bio-t4-6': [8, 9], 'bio-t4-7': [10], 'bio-t4-8': [11, 12], 'bio-t4-9': [13], 'bio-t4-10': [14, 15], 'bio-t4-11': [16], 'bio-t4-12': [17], 'bio-t4-13': [18, 19], 'bio-t4-14': [20], 'bio-t4-15': [21, 22], 'bio-t5-1': [23], 'bio-t5-2': [24], 'bio-t5-3': [25, 26], 'bio-t5-4': [27], 'bio-t5-5': [28], 'bio-t5-6': [29, 30], 'bio-t5-7': [31], 'bio-t5-8': [32], 'bio-t5-9': [33], 'bio-t5-10': [34], 'bio-t5-11': [35, 36], 'bio-t5-12': [37, 38], 'bio-t5-13': [39, 40] })
const BIOLOGI_KEDAH_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1, 2], 'bio-t4-2': [3, 4], 'bio-t4-3': [5, 6], 'bio-t4-4': [7], 'bio-t4-5': [8], 'bio-t4-6': [9], 'bio-t4-7': [10], 'bio-t4-8': [11], 'bio-t4-9': [12, 13], 'bio-t4-10': [14, 15], 'bio-t4-11': [16], 'bio-t4-12': [17], 'bio-t4-13': [18, 19], 'bio-t4-14': [20, 21], 'bio-t4-15': [22, 23], 'bio-t5-1': [24], 'bio-t5-2': [25, 26], 'bio-t5-3': [27], 'bio-t5-5': [28], 'bio-t5-6': [29], 'bio-t5-4': [30], 'bio-t5-7': [31], 'bio-t5-8': [32], 'bio-t5-9': [33, 34], 'bio-t5-10': [35], 'bio-t5-11': [36, 37], 'bio-t5-12': [38, 39], 'bio-t5-13': [40] })
const BIOLOGI_KELANTAN_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2], 'bio-t4-3': [3], 'bio-t4-4': [4], 'bio-t4-5': [5], 'bio-t4-6': [6, 7], 'bio-t4-7': [8], 'bio-t4-8': [9], 'bio-t4-9': [10, 11], 'bio-t4-10': [12, 13], 'bio-t4-11': [14], 'bio-t4-12': [15, 16], 'bio-t4-13': [17], 'bio-t4-14': [18], 'bio-t4-15': [19, 20], 'bio-t5-1': [21], 'bio-t5-2': [22, 23], 'bio-t5-3': [24, 25], 'bio-t5-4': [26, 27], 'bio-t5-5': [28, 29], 'bio-t5-6': [30], 'bio-t5-7': [31], 'bio-t5-8': [32, 33], 'bio-t5-9': [34], 'bio-t5-10': [35], 'bio-t5-11': [36, 37], 'bio-t5-12': [38, 39], 'bio-t5-13': [40] })
const BIOLOGI_KUALA_LUMPUR_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2], 'bio-t4-3': [3, 4], 'bio-t4-4': [5], 'bio-t4-5': [6], 'bio-t4-6': [7, 8], 'bio-t4-7': [9], 'bio-t4-8': [10, 11], 'bio-t4-9': [12, 13], 'bio-t4-10': [14], 'bio-t4-11': [15], 'bio-t4-12': [16, 17, 18], 'bio-t4-13': [19], 'bio-t4-14': [20], 'bio-t4-15': [21], 'bio-t5-1': [22, 23], 'bio-t5-2': [24, 25], 'bio-t5-3': [26], 'bio-t5-4': [27], 'bio-t5-5': [28], 'bio-t5-6': [29], 'bio-t5-7': [30, 31], 'bio-t5-8': [32, 33], 'bio-t5-9': [34, 35], 'bio-t5-10': [36], 'bio-t5-11': [37], 'bio-t5-12': [38, 39], 'bio-t5-13': [40] })
const BIOLOGI_MELAKA_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2, 3], 'bio-t4-3': [4], 'bio-t4-4': [5], 'bio-t4-5': [6], 'bio-t4-6': [7], 'bio-t4-7': [8], 'bio-t4-8': [9], 'bio-t4-9': [10, 11], 'bio-t4-10': [12, 13], 'bio-t4-11': [14], 'bio-t4-12': [15, 16], 'bio-t4-13': [17], 'bio-t4-14': [18], 'bio-t4-15': [19, 20], 'bio-t5-1': [21], 'bio-t5-2': [22], 'bio-t5-4': [23, 26, 27], 'bio-t5-3': [24, 25], 'bio-t5-5': [28], 'bio-t5-6': [29, 30], 'bio-t5-7': [31], 'bio-t5-8': [32], 'bio-t5-9': [33, 34], 'bio-t5-10': [35, 36], 'bio-t5-11': [37, 38], 'bio-t5-12': [39], 'bio-t5-13': [40] })
const BIOLOGI_NEGERI_SEMBILAN_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2], 'bio-t4-3': [3, 4], 'bio-t4-5': [5], 'bio-t4-4': [6], 'bio-t4-7': [7], 'bio-t4-6': [8], 'bio-t4-9': [9, 12], 'bio-t4-8': [10], 'bio-t4-10': [11, 13], 'bio-t4-11': [14], 'bio-t4-13': [15, 16, 18], 'bio-t4-12': [17], 'bio-t4-14': [19, 20], 'bio-t4-15': [21, 22], 'bio-t5-1': [23], 'bio-t5-2': [24], 'bio-t5-3': [25], 'bio-t5-4': [26, 27], 'bio-t5-5': [28, 29], 'bio-t5-6': [30], 'bio-t5-8': [31], 'bio-t5-7': [32, 33], 'bio-t5-9': [34], 'bio-t5-10': [35, 36], 'bio-t5-11': [37, 38], 'bio-t5-13': [39], 'bio-t5-12': [40] })
const BIOLOGI_PAHANG_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2], 'bio-t4-3': [3, 4], 'bio-t4-4': [5, 6], 'bio-t4-5': [7, 8], 'bio-t4-6': [9], 'bio-t4-7': [10], 'bio-t4-8': [11, 12], 'bio-t4-9': [13, 14], 'bio-t4-10': [15, 16, 17], 'bio-t4-11': [18], 'bio-t4-12': [19, 20], 'bio-t4-13': [21], 'bio-t4-14': [22], 'bio-t4-15': [23, 24], 'bio-t5-1': [25, 26], 'bio-t5-2': [27], 'bio-t5-3': [28], 'bio-t5-4': [29], 'bio-t5-5': [30], 'bio-t5-6': [31], 'bio-t5-7': [32], 'bio-t5-8': [33], 'bio-t5-9': [34], 'bio-t5-10': [35], 'bio-t5-11': [36, 37], 'bio-t5-12': [38], 'bio-t5-13': [39, 40] })
const BIOLOGI_PERAK_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2, 3], 'bio-t4-3': [4, 5], 'bio-t4-4': [6], 'bio-t4-5': [7], 'bio-t4-6': [8, 9], 'bio-t4-7': [10], 'bio-t4-8': [11, 12], 'bio-t4-9': [13, 14], 'bio-t4-10': [15, 16], 'bio-t4-11': [17], 'bio-t4-12': [18, 19], 'bio-t4-13': [20], 'bio-t4-14': [21], 'bio-t4-15': [22, 23], 'bio-t5-1': [24, 27], 'bio-t5-2': [25, 26], 'bio-t5-4': [28], 'bio-t5-5': [29], 'bio-t5-6': [30], 'bio-t5-7': [31], 'bio-t5-10': [32, 35, 36], 'bio-t5-9': [33, 34], 'bio-t5-11': [37, 38], 'bio-t5-12': [39], 'bio-t5-13': [40] })
const BIOLOGI_PERLIS_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2, 3], 'bio-t4-3': [4, 5], 'bio-t4-5': [6, 7], 'bio-t4-6': [8, 9], 'bio-t4-8': [10, 11], 'bio-t4-9': [12, 13], 'bio-t4-10': [14], 'bio-t4-11': [15, 16, 17], 'bio-t4-12': [18], 'bio-t4-13': [19, 20], 'bio-t4-14': [21, 22], 'bio-t4-15': [23], 'bio-t5-1': [24], 'bio-t5-2': [25], 'bio-t5-3': [26, 27], 'bio-t5-4': [28], 'bio-t5-5': [29], 'bio-t5-6': [30, 31, 32], 'bio-t5-10': [33], 'bio-t5-7': [34], 'bio-t5-8': [35, 36], 'bio-t5-9': [37], 'bio-t5-12': [38], 'bio-t5-11': [39], 'bio-t5-13': [40] })
const BIOLOGI_SBP_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2], 'bio-t4-3': [3, 4], 'bio-t4-4': [5], 'bio-t4-5': [6, 7], 'bio-t4-6': [8, 9], 'bio-t4-7': [10], 'bio-t4-8': [11], 'bio-t4-9': [12], 'bio-t4-10': [13, 14], 'bio-t4-11': [15, 16], 'bio-t4-13': [17, 18, 19], 'bio-t4-14': [20], 'bio-t4-15': [21], 'bio-t5-1': [22], 'bio-t5-2': [23], 'bio-t5-3': [24, 25], 'bio-t5-4': [26], 'bio-t5-5': [27], 'bio-t5-6': [28, 29], 'bio-t5-7': [30], 'bio-t5-8': [31], 'bio-t5-9': [32, 33], 'bio-t5-10': [34], 'bio-t5-11': [35, 36], 'bio-t5-12': [37, 38], 'bio-t5-13': [39, 40] })
const BIOLOGI_SELANGOR_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-13': [2, 17], 'bio-t4-3': [3, 4], 'bio-t4-4': [5], 'bio-t4-5': [6], 'bio-t4-6': [7, 8], 'bio-t4-7': [9], 'bio-t4-8': [10], 'bio-t4-9': [11, 12], 'bio-t4-10': [13], 'bio-t4-11': [14, 15], 'bio-t4-12': [16], 'bio-t4-14': [18], 'bio-t4-15': [19, 20], 'bio-t5-1': [21, 22], 'bio-t5-2': [23], 'bio-t5-3': [24], 'bio-t5-4': [25, 26], 'bio-t5-5': [27], 'bio-t5-6': [28], 'bio-t5-7': [29], 'bio-t5-8': [30, 31], 'bio-t5-9': [32], 'bio-t5-10': [33, 34], 'bio-t5-11': [35, 36], 'bio-t5-12': [37, 38], 'bio-t5-13': [39, 40] })
const BIOLOGI_TERENGGANU_2026 = paper1Map(BIOLOGI_TOPICS, { 'bio-t4-1': [1], 'bio-t4-2': [2, 3], 'bio-t4-3': [4], 'bio-t4-4': [5], 'bio-t4-5': [6, 7], 'bio-t4-6': [8], 'bio-t4-7': [9, 10], 'bio-t4-8': [11], 'bio-t4-9': [12], 'bio-t4-10': [13], 'bio-t4-11': [14, 15], 'bio-t4-12': [16], 'bio-t4-13': [17], 'bio-t4-14': [18, 19], 'bio-t4-15': [20], 'bio-t5-1': [21, 22], 'bio-t5-2': [23], 'bio-t5-3': [24, 25], 'bio-t5-4': [26, 27], 'bio-t5-5': [28, 29], 'bio-t5-6': [30], 'bio-t5-7': [31, 32], 'bio-t5-8': [33], 'bio-t5-9': [34, 35], 'bio-t5-10': [36], 'bio-t5-11': [37, 40], 'bio-t5-12': [38, 39] })

const FIZIK_TOPICS = [
  chapterTopic('phy-t4-1', 'Form 4', 1, 'Measurement', 'physics-t4', 'chapter-1-measurement'),
  chapterTopic('phy-t4-2', 'Form 4', 2, 'Force and Motion I', 'physics-t4', 'chapter-2-force-and-motion-i'),
  chapterTopic('phy-t4-3', 'Form 4', 3, 'Gravitation', 'physics-t4', 'chapter-3-gravitation'),
  chapterTopic('phy-t4-4', 'Form 4', 4, 'Heat', 'physics-t4', 'chapter-4-heat'),
  chapterTopic('phy-t4-5', 'Form 4', 5, 'Waves', 'physics-t4', 'chapter-5-waves'),
  chapterTopic('phy-t4-6', 'Form 4', 6, 'Light and Optics', 'physics-t4', 'chapter-6-light-and-optics'),
  chapterTopic('phy-t5-1', 'Form 5', 1, 'Force and Motion II', 'physics', 'chapter-1-force-and-motion-II'),
  chapterTopic('phy-t5-2', 'Form 5', 2, 'Pressure', 'physics', 'chapter-2-pressure'),
  chapterTopic('phy-t5-3', 'Form 5', 3, 'Electricity', 'physics', 'chapter-3-electricity'),
  chapterTopic('phy-t5-4', 'Form 5', 4, 'Electromagnetism', 'physics', 'chapter-4-electromagnetism'),
  chapterTopic('phy-t5-5', 'Form 5', 5, 'Electronics', 'physics', 'chapter-5-electronics'),
  chapterTopic('phy-t5-6', 'Form 5', 6, 'Nuclear Physics', 'physics', 'chapter-6-nuclear-physics'),
  chapterTopic('phy-t5-7', 'Form 5', 7, 'Quantum Physics', 'physics', 'chapter-7-quantum-physics'),
]

const FIZIK_KEDAH_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t4-2': [2, 3, 4, 5], 'phy-t4-3': [6, 7, 8], 'phy-t4-4': [9, 10, 11], 'phy-t4-5': [12, 13, 14, 15, 16, 17], 'phy-t4-6': [18, 19, 20, 21, 22], 'phy-t5-1': [23, 24, 25], 'phy-t5-2': [26, 27, 28, 29], 'phy-t5-3': [30, 31, 32], 'phy-t5-4': [33, 34], 'phy-t5-5': [35, 36], 'phy-t5-6': [37, 38], 'phy-t5-7': [39, 40] })
const FIZIK_KELANTAN_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t4-4': [2, 10, 11, 12], 'phy-t4-2': [3, 4, 5, 6], 'phy-t4-3': [7, 8, 9], 'phy-t4-5': [13, 14, 15, 16, 17, 19], 'phy-t4-6': [18, 20], 'phy-t5-1': [21, 22, 23], 'phy-t5-2': [24, 25, 26, 27, 28], 'phy-t5-3': [29, 30], 'phy-t5-4': [31, 32], 'phy-t5-5': [33, 34, 35], 'phy-t5-6': [36, 37, 38], 'phy-t5-7': [39, 40] })
const FIZIK_KUALA_LUMPUR_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1, 2, 3], 'phy-t4-2': [4, 5, 6, 7], 'phy-t4-3': [8, 9], 'phy-t4-4': [10, 11, 12, 13, 14, 15], 'phy-t4-5': [16, 17, 18, 19, 20, 21], 'phy-t4-6': [22, 23, 24, 25, 26, 27], 'phy-t5-1': [28, 29], 'phy-t5-2': [30, 31, 32], 'phy-t5-3': [33, 34], 'phy-t5-4': [35], 'phy-t5-5': [36, 37], 'phy-t5-6': [38], 'phy-t5-7': [39, 40] })
const FIZIK_MELAKA_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t4-2': [2, 3, 4, 5], 'phy-t4-3': [6, 7, 8], 'phy-t4-4': [9, 10, 11], 'phy-t4-5': [12, 14, 15, 16], 'phy-t4-6': [13, 17, 18, 19, 20], 'phy-t5-1': [21, 22, 23, 24], 'phy-t5-2': [25, 26, 27], 'phy-t5-3': [28, 29, 30], 'phy-t5-4': [31, 32, 33], 'phy-t5-5': [34, 35, 36], 'phy-t5-6': [37, 38], 'phy-t5-7': [39, 40] })
const FIZIK_NEGERI_SEMBILAN_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t4-2': [2, 3, 4], 'phy-t4-3': [5, 6, 22], 'phy-t4-4': [7, 8, 9], 'phy-t4-6': [10, 14, 16], 'phy-t5-2': [11, 23, 25, 26], 'phy-t4-5': [12, 13, 15, 17], 'phy-t5-1': [18, 20, 21], 'phy-t5-3': [19, 27, 28, 29], 'phy-t5-5': [24, 34, 35], 'phy-t5-6': [30, 36, 38], 'phy-t5-4': [31, 32, 33], 'phy-t5-7': [37, 39, 40] })
const FIZIK_PAHANG_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t4-4': [2, 12, 13], 'phy-t4-2': [3, 4, 5, 6, 7, 8], 'phy-t4-3': [9, 10, 11], 'phy-t4-5': [14, 15, 16, 17, 18], 'phy-t4-6': [19, 20, 21, 22], 'phy-t5-1': [23, 24, 25], 'phy-t5-2': [26, 27, 28, 29], 'phy-t5-3': [30, 31, 32], 'phy-t5-4': [33, 34, 35], 'phy-t5-5': [36, 37], 'phy-t5-6': [38], 'phy-t5-7': [39, 40] })
const FIZIK_PERAK_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t4-2': [2, 3, 4, 5], 'phy-t4-3': [6, 7, 8], 'phy-t4-4': [9, 10, 11, 12], 'phy-t4-5': [13, 14, 15, 16], 'phy-t4-6': [17, 18, 19, 20], 'phy-t5-1': [21, 22, 23], 'phy-t5-2': [24, 25, 26], 'phy-t5-3': [27, 28, 29], 'phy-t5-4': [30, 31, 32], 'phy-t5-5': [33, 34, 35], 'phy-t5-6': [36, 37], 'phy-t5-7': [38, 39, 40] })
const FIZIK_PERLIS_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-4': [1, 9, 10, 11], 'phy-t4-2': [2, 3, 4, 5], 'phy-t4-3': [6, 7, 8], 'phy-t4-5': [12, 13, 14, 15, 16], 'phy-t4-6': [17, 18, 19, 20], 'phy-t5-1': [21, 22, 23], 'phy-t5-2': [24, 25, 26, 27], 'phy-t5-3': [28, 29, 30, 31], 'phy-t5-4': [32, 33], 'phy-t5-5': [34, 35, 36], 'phy-t5-6': [37, 38], 'phy-t5-7': [39, 40] })
const FIZIK_SARAWAK_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t4-2': [2, 3, 4, 5, 6, 7], 'phy-t4-3': [8, 9], 'phy-t4-4': [10, 11, 12, 13], 'phy-t4-5': [14, 15, 16], 'phy-t4-6': [17, 18, 19, 20], 'phy-t5-1': [21, 22, 23], 'phy-t5-2': [24, 25, 26, 27], 'phy-t5-3': [28, 29, 30, 31], 'phy-t5-4': [32, 33, 34], 'phy-t5-5': [35, 36, 37], 'phy-t5-6': [38, 39], 'phy-t5-7': [40] })
const FIZIK_SELANGOR_SET_1_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1], 'phy-t5-3': [2, 33], 'phy-t4-2': [3, 4, 5, 6, 7, 8], 'phy-t4-3': [9, 10, 11], 'phy-t4-4': [12, 13, 14], 'phy-t4-5': [15, 16, 17, 18, 19, 20], 'phy-t4-6': [21, 22, 23, 24, 25], 'phy-t5-1': [26, 27], 'phy-t5-2': [28, 29, 30, 31, 32], 'phy-t5-4': [34, 35], 'phy-t5-5': [36, 37], 'phy-t5-6': [38], 'phy-t5-7': [39, 40] })
const FIZIK_TERENGGANU_MPP3_2026 = paper1Map(FIZIK_TOPICS, { 'phy-t4-1': [1, 2], 'phy-t4-2': [3, 4, 5, 6, 7, 8, 9], 'phy-t4-3': [10, 11, 12], 'phy-t4-4': [13, 14, 15], 'phy-t4-5': [16, 18, 19], 'phy-t4-6': [17, 20, 21, 22], 'phy-t5-1': [23, 24, 25], 'phy-t5-2': [26, 27, 28, 29], 'phy-t5-3': [30, 31], 'phy-t5-4': [32, 33, 34], 'phy-t5-5': [35, 36], 'phy-t5-6': [37, 38], 'phy-t5-7': [39, 40] })

export const TRIAL_TOPICS = {
  'matematik-kedah-2026': MATEMATIK_KEDAH_2026,
  'matematik-kelantan-2026': MATEMATIK_KELANTAN_2026,
  'matematik-kl-2026': MATEMATIK_KL_2026,
  'matematik-melaka-2026': MATEMATIK_MELAKA_2026,
  'matematik-negeri-sembilan-2026': MATEMATIK_NEGERI_SEMBILAN_2026,
  'matematik-pahang-2026': MATEMATIK_PAHANG_2026,
  'sains-batu-pahat-2022': SAINS_BATU_PAHAT_2022,
  'kimia-smka-set1-sabk-bm-only-2021': KIMIA_SMKA_SABK_2021,
  'biologi-johor-2026': BIOLOGI_JOHOR_2026,
  'biologi-kedah-2026': BIOLOGI_KEDAH_2026,
  'biologi-kelantan-2026': BIOLOGI_KELANTAN_2026,
  'biologi-kuala-lumpur-2026': BIOLOGI_KUALA_LUMPUR_2026,
  'biologi-melaka-2026': BIOLOGI_MELAKA_2026,
  'biologi-negeri-sembilan-2026': BIOLOGI_NEGERI_SEMBILAN_2026,
  'biologi-pahang-2026': BIOLOGI_PAHANG_2026,
  'biologi-perak-2026': BIOLOGI_PERAK_2026,
  'biologi-perlis-2026': BIOLOGI_PERLIS_2026,
  'biologi-sbp-2026': BIOLOGI_SBP_2026,
  'biologi-selangor-2026': BIOLOGI_SELANGOR_2026,
  'biologi-terengganu-2026': BIOLOGI_TERENGGANU_2026,
  'fizik-kedah-2026': FIZIK_KEDAH_2026,
  'fizik-kelantan-2026': FIZIK_KELANTAN_2026,
  'fizik-kuala-lumpur-2026': FIZIK_KUALA_LUMPUR_2026,
  'fizik-melaka-2026': FIZIK_MELAKA_2026,
  'fizik-negeri-sembilan-2026': FIZIK_NEGERI_SEMBILAN_2026,
  'fizik-pahang-2026': FIZIK_PAHANG_2026,
  'fizik-perak-2026': FIZIK_PERAK_2026,
  'fizik-perlis-2026': FIZIK_PERLIS_2026,
  'fizik-sarawak-2026': FIZIK_SARAWAK_2026,
  'fizik-selangor-set-1-2026': FIZIK_SELANGOR_SET_1_2026,
  'fizik-terengganu-mpp3-2026': FIZIK_TERENGGANU_MPP3_2026,
  'sejarah-kedah-2026': KEDAH_2026,
  'sejarah-kelantan-2026': KELANTAN_2026,
  'sejarah-kl-2026': KL_2026,
  'sejarah-melaka-2026': MELAKA_2026,
  'sejarah-pasir-gudang-2026': PASIR_GUDANG_2026,
  'sejarah-batu-pahat-2026': BATU_PAHAT_2026,
  'sejarah-johor-bahru-2026': JOHOR_BAHRU_2026,
  'sejarah-kota-tinggi-2026': KOTA_TINGGI_2026,
  'sejarah-muar-2026': MUAR_2026,
  'sejarah-negeri-sembilan-2026': NEGERI_SEMBILAN_2026,
  'sejarah-pahang-2026': PAHANG_2026,
  'sejarah-perak-2026': PERAK_2026,
  'sejarah-perlis-2026': PERLIS_2026,
  'sejarah-pulau-pinang-set1-2026': PULAU_PINANG_SET1_2026,
  'sejarah-putrajaya-2026': PUTRAJAYA_2026,
  'sejarah-sabah-set1-2026': SABAH_SET1_2026,
  'sejarah-sabah-set2-2026': SABAH_SET2_2026,
  'sejarah-sarawak-set1-2026': SARAWAK_SET1_2026,
  'sejarah-sarawak-2026-set2': SARAWAK_SET2_2026,
  'sejarah-sbp-2026': SBP_2026,
  'sejarah-selangor-2026-set1': SELANGOR_SET1_2026,
  'sejarah-terengganu-2026-mpp3': TERENGGANU_MPP3_2026,
}

export function topicQuestionCount(topic) {
  return topic.paper1.length + topic.paper2.length
}

// Fold the same topic from every trial into one study set. Question numbers are
// trial-local, so each trial keeps its own list in `sources`.
export function mergeTopics(trialTopics) {
  const byId = new Map()

  for (const [trialId, topics] of Object.entries(trialTopics)) {
    for (const topic of topics) {
      const merged = byId.get(topic.id) || {
        ...topic,
        paper1: [],
        paper2: [],
        sources: [],
      }
      merged.paper1.push(...topic.paper1)
      merged.paper2.push(...topic.paper2)
      merged.sources.push({ trialId, paper1: topic.paper1, paper2: topic.paper2 })
      byId.set(topic.id, merged)
    }
  }

  return [...byId.values()]
}

export function getCombinedTopics() {
  return mergeTopics(TRIAL_TOPICS)
}

export function getCombinedTopic(topicId) {
  return getCombinedTopics().find((topic) => topic.id === topicId) || null
}

const FORMS = ['Form 4', 'Form 5', 'Form 1–3']

// Topics grouped by subject, then by form, so the topical index folds away per
// subject. A topic only appears under a subject whose trials test it.
export function getCombinedTopicSubjects() {
  const bySubject = new Map()

  for (const [trialId, topics] of Object.entries(TRIAL_TOPICS)) {
    const subject = trialSubjectName(getTrial(trialId)?.subject || 'Other')
    if (!bySubject.has(subject)) bySubject.set(subject, {})
    bySubject.get(subject)[trialId] = topics
  }

  return [...bySubject]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([subject, trialTopics]) => {
      const topics = mergeTopics(trialTopics).filter(
        (topic) => topicQuestionCount(topic) > 0,
      )
      return {
        subject,
        forms: FORMS.map((form) => ({
          form,
          topics: topics.filter((topic) => topic.form === form),
        })).filter((group) => group.topics.length > 0),
      }
    })
    .filter((group) => group.forms.length > 0)
}

export function combinedTopicTotals() {
  const topics = getCombinedTopics()
  return {
    topics: topics.length,
    questions: topics.reduce((total, topic) => total + topicQuestionCount(topic), 0),
  }
}
