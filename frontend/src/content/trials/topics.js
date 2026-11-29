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
  't4-bab-10': [19, 20],
  't5-bab-7': [33, 34],
  't5-bab-8': [31, 35, 36],
}

const MUAR_2026 = BATU_PAHAT_2026.map((topic) => ({
  ...topic,
  paper1: topic.id in MUAR_PAPER1 ? MUAR_PAPER1[topic.id] : topic.paper1,
}))

export const TRIAL_TOPICS = {
  'sejarah-batu-pahat-2026': BATU_PAHAT_2026,
  'sejarah-johor-bahru-2026': JOHOR_BAHRU_2026,
  'sejarah-kota-tinggi-2026': KOTA_TINGGI_2026,
  'sejarah-muar-2026': MUAR_2026,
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

export function getCombinedTopicGroups() {
  const topics = getCombinedTopics().filter((topic) => topicQuestionCount(topic) > 0)
  return ['Form 4', 'Form 5']
    .map((form) => ({
      form,
      topics: topics.filter((topic) => topic.form === form),
    }))
    .filter((group) => group.topics.length > 0)
}

export function combinedTopicTotals() {
  const topics = getCombinedTopics()
  return {
    topics: topics.length,
    questions: topics.reduce((total, topic) => total + topicQuestionCount(topic), 0),
  }
}
