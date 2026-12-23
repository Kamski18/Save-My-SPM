// The 2026 English (Bahasa Inggeris) trial Paper 1 sets, besides Johor, which
// is defined in index.js. Every set has the same five-part shape (40 questions,
// the last four written answers), so each entry is built from its id slug and
// where the paper comes from.

// A place, when given, is what the paper lists show, so two sets from one
// state (Selangor Set 1 and Set 2) can be told apart there.
function englishTrial(slug, state, { place, label, note } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `bahasa-inggeris-${slug}-2026`,
    subject: 'Bahasa Inggeris',
    subjectSlug: 'bahasa-inggeris',
    code: '1119',
    year: 2026,
    language: 'en',
    source: `2026 ${name} Bahasa Inggeris K1`,
    blurb: `The full ${name} English trial, Paper 1: five parts of reading and use of English, with every passage kept as it was printed.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1119/1',
        kind: 'mcq',
        duration: '1 hour 30 minutes',
        marks: 40,
        count: 40,
        description: '40 questions across five parts',
        note: note
          ? `Answer all questions. Answers are marked at the end, like the real paper. ${note}`
          : 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  }
  if (state) trial.state = state
  if (place) trial.place = place
  return trial
}

export const BAHASA_INGGERIS_2026_TRIALS = [
  englishTrial('kedah', 'Kedah', {
    note: 'The official answer scheme gives D for Question 7, which only has options A to C; this site uses C, the answer the poster supports.',
  }),
  englishTrial('kelantan', 'Kelantan'),
  englishTrial('melaka', 'Melaka'),
  englishTrial('negeri-sembilan', 'Negeri Sembilan'),
  englishTrial('pahang', 'Pahang'),
  englishTrial('perak', 'Perak'),
  englishTrial('perlis', 'Perlis'),
  englishTrial('pulau-pinang', 'Pulau Pinang', { label: 'Set 2' }),
  englishTrial('sbp', null, { place: 'SBP' }),
  englishTrial('selangor-set-1', 'Selangor', { place: 'Selangor Set 1' }),
  englishTrial('selangor-set-2', 'Selangor', { place: 'Selangor Set 2' }),
  englishTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
    note: 'For Question 19 the answer scheme has a handwritten correction from B to C; this site follows the correction.',
  }),
]

export const BAHASA_INGGERIS_2026_LOADERS = {
  'bahasa-inggeris-kedah-2026': { 'paper-1': () => import('./bahasa-inggeris-kedah-2026.paper1.json') },
  'bahasa-inggeris-kelantan-2026': { 'paper-1': () => import('./bahasa-inggeris-kelantan-2026.paper1.json') },
  'bahasa-inggeris-melaka-2026': { 'paper-1': () => import('./bahasa-inggeris-melaka-2026.paper1.json') },
  'bahasa-inggeris-negeri-sembilan-2026': { 'paper-1': () => import('./bahasa-inggeris-negeri-sembilan-2026.paper1.json') },
  'bahasa-inggeris-pahang-2026': { 'paper-1': () => import('./bahasa-inggeris-pahang-2026.paper1.json') },
  'bahasa-inggeris-perak-2026': { 'paper-1': () => import('./bahasa-inggeris-perak-2026.paper1.json') },
  'bahasa-inggeris-perlis-2026': { 'paper-1': () => import('./bahasa-inggeris-perlis-2026.paper1.json') },
  'bahasa-inggeris-pulau-pinang-2026': { 'paper-1': () => import('./bahasa-inggeris-pulau-pinang-2026.paper1.json') },
  'bahasa-inggeris-sbp-2026': { 'paper-1': () => import('./bahasa-inggeris-sbp-2026.paper1.json') },
  'bahasa-inggeris-selangor-set-1-2026': { 'paper-1': () => import('./bahasa-inggeris-selangor-set-1-2026.paper1.json') },
  'bahasa-inggeris-selangor-set-2-2026': { 'paper-1': () => import('./bahasa-inggeris-selangor-set-2-2026.paper1.json') },
  'bahasa-inggeris-terengganu-2026': { 'paper-1': () => import('./bahasa-inggeris-terengganu-2026.paper1.json') },
}
