// The 2026 Mathematics (Matematik) trial Paper 1 sets added after the first
// six (Kedah, Kelantan, Kuala Lumpur, Melaka, Negeri Sembilan, Pahang), which
// are defined in index.js. Each set is built from its id slug and where the
// paper comes from.

// A place, when given, is what the paper lists show, so two sets from one
// state (Selangor Set 1 and Set 2) can be told apart there.
function matematikTrial(slug, state, { place, label, note, count = 40 } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `matematik-${slug}-2026`,
    subject: 'Matematik',
    subjectSlug: 'matematik',
    code: '1449',
    year: 2026,
    language: 'bm',
    source: `2026 ${name} Matematik K1`,
    blurb: `The full ${name} Maths trial, Paper 1: ${count === 40 ? 'forty' : count} bilingual multiple-choice questions with the paper’s own diagrams, marked at the end like the real paper.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1449/1',
        kind: 'mcq',
        duration: '1 hour 30 minutes',
        marks: count,
        count,
        description: `${count} multiple-choice questions`,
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

export const MATEMATIK_2026_TRIALS = [
  matematikTrial('perak', 'Perak', { label: 'Set 1' }),
  matematikTrial('perlis', 'Perlis', {
    note: 'For Question 39 this site follows the official answer scheme (D), which works out the return on the purchase price alone.',
  }),
  matematikTrial('pulau-pinang', 'Pulau Pinang', { label: 'Set 1' }),
  matematikTrial('sarawak', 'Sarawak', { label: 'Set 1' }),
  matematikTrial('sbp', null, { place: 'SBP' }),
  matematikTrial('selangor-set-1', 'Selangor', {
    place: 'Selangor Set 1',
    count: 38,
    note: 'Questions 38 and 39 are missing from the source scan (a page was skipped), so they are left out.',
  }),
  matematikTrial('selangor-set-2', 'Selangor', { place: 'Selangor Set 2' }),
  matematikTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
    count: 39,
    note: 'Question 20 is left out: the official answer scheme says none of its options is correct and gives the mark as a bonus.',
  }),
]

export const MATEMATIK_2026_LOADERS = {
  'matematik-perak-2026': { 'paper-1': () => import('./matematik-perak-2026.paper1.json') },
  'matematik-perlis-2026': { 'paper-1': () => import('./matematik-perlis-2026.paper1.json') },
  'matematik-pulau-pinang-2026': { 'paper-1': () => import('./matematik-pulau-pinang-2026.paper1.json') },
  'matematik-sarawak-2026': { 'paper-1': () => import('./matematik-sarawak-2026.paper1.json') },
  'matematik-sbp-2026': { 'paper-1': () => import('./matematik-sbp-2026.paper1.json') },
  'matematik-selangor-set-1-2026': { 'paper-1': () => import('./matematik-selangor-set-1-2026.paper1.json') },
  'matematik-selangor-set-2-2026': { 'paper-1': () => import('./matematik-selangor-set-2-2026.paper1.json') },
  'matematik-terengganu-2026': { 'paper-1': () => import('./matematik-terengganu-2026.paper1.json') },
}
