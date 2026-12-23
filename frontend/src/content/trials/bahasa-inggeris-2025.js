// The 2025 English (Bahasa Inggeris) trial Paper 1 sets. Like the 2026 sets,
// every paper has the same five-part shape (40 questions, the last four
// written answers), so each entry is built from its id slug and where the
// paper comes from.

// A place, when given, is what the paper lists show, so two sets from one
// source (SABK Set 1 and Set 2) can be told apart there. A count below 40
// means questions were left out, and the note says why.
function englishTrial(slug, state, { place, label, note, count = 40 } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `bahasa-inggeris-${slug}-2025`,
    subject: 'Bahasa Inggeris',
    subjectSlug: 'bahasa-inggeris',
    code: '1119',
    year: 2025,
    language: 'en',
    source: `2025 ${name} Bahasa Inggeris K1`,
    blurb: `The full ${name} English trial, Paper 1: five parts of reading and use of English, with every passage kept as it was printed.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1119/1',
        kind: 'mcq',
        duration: '1 hour 30 minutes',
        marks: count,
        count,
        description: `${count} questions across five parts`,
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

export const BAHASA_INGGERIS_2025_TRIALS = [
  englishTrial('johor', 'Johor'),
  englishTrial('kedah', 'Kedah', {
    note: 'For Question 36 the answer scheme gives A, although the idea of parents explaining their expectations is in text D (Leo); this site follows the scheme.',
  }),
  englishTrial('kelantan', 'Kelantan'),
  englishTrial('melaka', 'Melaka'),
  englishTrial('negeri-sembilan', 'Negeri Sembilan'),
  englishTrial('pahang', 'Pahang', {
    note: 'The answer scheme lists "32" twice; this site reads the first as Question 31 (E) and the second as Question 32 (C).',
  }),
  englishTrial('perak', 'Perak', { label: 'Set 1' }),
  englishTrial('perlis', 'Perlis'),
  englishTrial('pulau-pinang', 'Pulau Pinang'),
  englishTrial('putrajaya', 'Putrajaya'),
  englishTrial('sabk-set-1', 'SABK', { place: 'SABK Set 1' }),
  englishTrial('sabk-set-2', 'SABK', {
    place: 'SABK Set 2',
    count: 38,
    note: 'Questions 1 and 2 are left out because the paper printed questions that do not match their texts. Part 4 has only seven sentences (A to G), so one is extra.',
  }),
  englishTrial('selangor', 'Selangor'),
  englishTrial('terengganu', 'Terengganu', { label: 'MPP3' }),
]

export const BAHASA_INGGERIS_2025_LOADERS = {
  'bahasa-inggeris-johor-2025': { 'paper-1': () => import('./bahasa-inggeris-johor-2025.paper1.json') },
  'bahasa-inggeris-kedah-2025': { 'paper-1': () => import('./bahasa-inggeris-kedah-2025.paper1.json') },
  'bahasa-inggeris-kelantan-2025': { 'paper-1': () => import('./bahasa-inggeris-kelantan-2025.paper1.json') },
  'bahasa-inggeris-melaka-2025': { 'paper-1': () => import('./bahasa-inggeris-melaka-2025.paper1.json') },
  'bahasa-inggeris-negeri-sembilan-2025': { 'paper-1': () => import('./bahasa-inggeris-negeri-sembilan-2025.paper1.json') },
  'bahasa-inggeris-pahang-2025': { 'paper-1': () => import('./bahasa-inggeris-pahang-2025.paper1.json') },
  'bahasa-inggeris-perak-2025': { 'paper-1': () => import('./bahasa-inggeris-perak-2025.paper1.json') },
  'bahasa-inggeris-perlis-2025': { 'paper-1': () => import('./bahasa-inggeris-perlis-2025.paper1.json') },
  'bahasa-inggeris-pulau-pinang-2025': { 'paper-1': () => import('./bahasa-inggeris-pulau-pinang-2025.paper1.json') },
  'bahasa-inggeris-putrajaya-2025': { 'paper-1': () => import('./bahasa-inggeris-putrajaya-2025.paper1.json') },
  'bahasa-inggeris-sabk-set-1-2025': { 'paper-1': () => import('./bahasa-inggeris-sabk-set-1-2025.paper1.json') },
  'bahasa-inggeris-sabk-set-2-2025': { 'paper-1': () => import('./bahasa-inggeris-sabk-set-2-2025.paper1.json') },
  'bahasa-inggeris-selangor-2025': { 'paper-1': () => import('./bahasa-inggeris-selangor-2025.paper1.json') },
  'bahasa-inggeris-terengganu-2025': { 'paper-1': () => import('./bahasa-inggeris-terengganu-2025.paper1.json') },
}
