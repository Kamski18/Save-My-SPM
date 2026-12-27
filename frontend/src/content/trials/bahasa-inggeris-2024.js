// The 2024 English (Bahasa Inggeris) trial Paper 1 sets. Like the 2026 sets,
// every paper has the same five-part shape (40 questions, the last four
// written answers), so each entry is built from its id slug and where the
// paper comes from.

// A place, when given, is what the paper lists show, so two sets from one
// source (Johor (Kluang) Set A and Set B) can be told apart there. A count below 40
// means questions were left out, and the note says why.
function englishTrial(slug, state, { place, label, note, count = 40 } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `bahasa-inggeris-${slug}-2024`,
    subject: 'Bahasa Inggeris',
    subjectSlug: 'bahasa-inggeris',
    code: '1119',
    year: 2024,
    language: 'en',
    source: `2024 ${name} Bahasa Inggeris K1`,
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

export const BAHASA_INGGERIS_2024_TRIALS = [
  englishTrial('johor-batu-pahat', 'Johor', {
    place: 'Johor (Batu Pahat)',
    note: 'For Questions 28 and 29 this site follows the answer scheme (C, then B), although C may read better at gap 29.',
  }),
  englishTrial('johor-kluang-set-a', 'Johor', {
    place: 'Johor (Kluang) Set A',
  }),
  englishTrial('johor-kluang-set-b', 'Johor', {
    place: 'Johor (Kluang) Set B',
    note: "For Question 38 the notes mention older people, whom no text describes; this site follows the scheme's answer, \"dislike\".",
  }),
  englishTrial('johor-muar', 'Johor', {
    place: 'Johor (Muar)',
  }),
  englishTrial('johor-pontian', 'Johor', {
    place: 'Johor (Pontian)',
  }),
  englishTrial('johor-segamat-set-1', 'Johor', {
    place: 'Johor (Segamat) Set 1',
  }),
  englishTrial('johor-segamat-set-2', 'Johor', {
    place: 'Johor (Segamat) Set 2',
  }),
  englishTrial('kedah', 'Kedah'),
  englishTrial('kelantan', 'Kelantan'),
  englishTrial('melaka', 'Melaka', {
    note: 'The corrections in the official errata sheet are already applied.',
  }),
  englishTrial('negeri-sembilan', 'Negeri Sembilan'),
  englishTrial('pahang', 'Pahang', {
    note: 'The answer scheme lists \'32\' twice; this site reads the first as Question 31 (E) and the second as Question 32 (F).',
  }),
  englishTrial('perak', 'Perak', {
    note: 'For Question 23 the answer scheme gives C, but the passage names the death of a loved one as a cause; this site uses D, the only option the passage does not mention. For Question 13 it follows the scheme (thwarted).',
  }),
  englishTrial('perlis', 'Perlis', {
    note: "For Question 37 both \"beauty\" (the scheme's answer) and \"appeal\" are accepted.",
  }),
  englishTrial('pulau-pinang', 'Pulau Pinang', {
    note: 'The paragraph numbers in Part 3 were misprinted, so the paragraphs are shown in order without numbers.',
  }),
  englishTrial('sabah', 'Sabah', {
    label: 'Set 2',
    note: 'Question 22 asked about \'line 27\' of a passage with no line numbers; it now names paragraph 5, where the phrase is.',
  }),
  englishTrial('sarawak', 'Sarawak'),
  englishTrial('sbp', null, {
    place: 'SBP',
  }),
  englishTrial('selangor-set-1', 'Selangor', {
    place: 'Selangor Set 1',
  }),
  englishTrial('selangor-set-2', 'Selangor', {
    place: 'Selangor Set 2',
  }),
  englishTrial('smka-sabk', null, {
    place: 'SMKA & SABK',
  }),
  englishTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
    note: "The answer scheme's errata change Question 6 to A and Question 20 to D; this site uses the corrected answers.",
  }),
]

export const BAHASA_INGGERIS_2024_LOADERS = {
  'bahasa-inggeris-johor-batu-pahat-2024': { 'paper-1': () => import('./bahasa-inggeris-johor-batu-pahat-2024.paper1.json') },
  'bahasa-inggeris-johor-kluang-set-a-2024': { 'paper-1': () => import('./bahasa-inggeris-johor-kluang-set-a-2024.paper1.json') },
  'bahasa-inggeris-johor-kluang-set-b-2024': { 'paper-1': () => import('./bahasa-inggeris-johor-kluang-set-b-2024.paper1.json') },
  'bahasa-inggeris-johor-muar-2024': { 'paper-1': () => import('./bahasa-inggeris-johor-muar-2024.paper1.json') },
  'bahasa-inggeris-johor-pontian-2024': { 'paper-1': () => import('./bahasa-inggeris-johor-pontian-2024.paper1.json') },
  'bahasa-inggeris-johor-segamat-set-1-2024': { 'paper-1': () => import('./bahasa-inggeris-johor-segamat-set-1-2024.paper1.json') },
  'bahasa-inggeris-johor-segamat-set-2-2024': { 'paper-1': () => import('./bahasa-inggeris-johor-segamat-set-2-2024.paper1.json') },
  'bahasa-inggeris-kedah-2024': { 'paper-1': () => import('./bahasa-inggeris-kedah-2024.paper1.json') },
  'bahasa-inggeris-kelantan-2024': { 'paper-1': () => import('./bahasa-inggeris-kelantan-2024.paper1.json') },
  'bahasa-inggeris-melaka-2024': { 'paper-1': () => import('./bahasa-inggeris-melaka-2024.paper1.json') },
  'bahasa-inggeris-negeri-sembilan-2024': { 'paper-1': () => import('./bahasa-inggeris-negeri-sembilan-2024.paper1.json') },
  'bahasa-inggeris-pahang-2024': { 'paper-1': () => import('./bahasa-inggeris-pahang-2024.paper1.json') },
  'bahasa-inggeris-perak-2024': { 'paper-1': () => import('./bahasa-inggeris-perak-2024.paper1.json') },
  'bahasa-inggeris-perlis-2024': { 'paper-1': () => import('./bahasa-inggeris-perlis-2024.paper1.json') },
  'bahasa-inggeris-pulau-pinang-2024': { 'paper-1': () => import('./bahasa-inggeris-pulau-pinang-2024.paper1.json') },
  'bahasa-inggeris-sabah-2024': { 'paper-1': () => import('./bahasa-inggeris-sabah-2024.paper1.json') },
  'bahasa-inggeris-sarawak-2024': { 'paper-1': () => import('./bahasa-inggeris-sarawak-2024.paper1.json') },
  'bahasa-inggeris-sbp-2024': { 'paper-1': () => import('./bahasa-inggeris-sbp-2024.paper1.json') },
  'bahasa-inggeris-selangor-set-1-2024': { 'paper-1': () => import('./bahasa-inggeris-selangor-set-1-2024.paper1.json') },
  'bahasa-inggeris-selangor-set-2-2024': { 'paper-1': () => import('./bahasa-inggeris-selangor-set-2-2024.paper1.json') },
  'bahasa-inggeris-smka-sabk-2024': { 'paper-1': () => import('./bahasa-inggeris-smka-sabk-2024.paper1.json') },
  'bahasa-inggeris-terengganu-2024': { 'paper-1': () => import('./bahasa-inggeris-terengganu-2024.paper1.json') },
}
