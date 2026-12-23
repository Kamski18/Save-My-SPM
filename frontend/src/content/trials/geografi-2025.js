// The 2025 Geography (Geografi) trial Paper 1 sets (Perlis and Selangor 2025
// were added earlier and live in backlog.js). Every set is the same
// paper — one 40-question Paper 1 in Malay — differing only in where it comes
// from, so each is built from its id slug and state.

// A label, when given, is shown after the state name, so a state's set can be
// told apart from its other papers (for example the four Sarawak module sets).
function geografiTrial(slug, state, { label, note, count = 40 } = {}) {
  const name = [state, label].filter(Boolean).join(' ')
  return {
    id: `geografi-${slug}-2025`,
    subject: 'Geografi',
    subjectSlug: 'geografi',
    code: '2280',
    year: 2025,
    state,
    language: 'bm',
    source: `2025 ${name} Geografi K1`,
    blurb: `The full ${name} Geografi trial, Paper 1: ${count === 40 ? 'forty' : count} multiple-choice questions with the paper’s own diagrams, marked at the end like the real paper.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '2280/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: count,
        count,
        description: `${count} multiple-choice questions`,
        note: note
          ? `Answer all questions. Answers are marked at the end, like the real paper. ${note}`
          : 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  }
}

export const GEOGRAFI_2025_TRIALS = [
  geografiTrial('johor', 'Johor', {
    note: 'For Question 2 the answer scheme says A, but the Peru-Chile Trench and the Japanese islands come from plates colliding, so this site marks C. For Question 15 the scheme says A, but fertility (I) and migration (IV) are what change population size, so this site marks B. For Question 24 the scheme says B, but the number in the centre of a simple wind rose is the number of calm days, so this site marks C. Questions 14 and 27 follow the scheme (A and B), though the usual textbook answers differ.',
  }),
  geografiTrial('kelantan', 'Kelantan', {
    count: 37,
    note: 'Questions 30 to 32 are left out because that page of the source paper is blank.',
  }),
  geografiTrial('melaka', 'Melaka', {
    note: 'This site marks its own answer where the answer scheme is clearly wrong: Question 16 is B (the scheme says D; the figures give 1.19%), Question 23 is B (satellite towns; the scheme says C), Question 26 is C (British and Laurentian climates; the scheme says D) and Question 29 is C (a fennec fox lives in hot deserts; the scheme says A). Questions 12, 13 and 28 follow the scheme (B, B and A), though the usual textbook answers differ.',
  }),
  geografiTrial('negeri-sembilan', 'Negeri Sembilan'),
  geografiTrial('pahang', 'Pahang'),
  geografiTrial('perak', 'Perak'),
  geografiTrial('sarawak-set-1', 'Sarawak', {
    label: 'Set 1',
    note: 'Question 18 follows the answer scheme (D), though A fits the description at least as well.',
  }),
  geografiTrial('sarawak-set-2', 'Sarawak', {
    label: 'Set 2',
  }),
  geografiTrial('sarawak-set-3', 'Sarawak', {
    label: 'Set 3',
    note: 'Question 37 follows the answer scheme (D), though the usual textbook answer is C.',
  }),
  geografiTrial('sarawak-set-4', 'Sarawak', {
    label: 'Set 4',
    note: 'For Question 1 the answer scheme says A, but the Peru-Chile Trench forms where an oceanic plate meets a continental plate; the Mariana Trench (C) is the one formed by two oceanic plates, so this site marks C.',
  }),
  geografiTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
  }),
]

export const GEOGRAFI_2025_LOADERS = {
  'geografi-johor-2025': { 'paper-1': () => import('./geografi-johor-2025.paper1.json') },
  'geografi-kelantan-2025': { 'paper-1': () => import('./geografi-kelantan-2025.paper1.json') },
  'geografi-melaka-2025': { 'paper-1': () => import('./geografi-melaka-2025.paper1.json') },
  'geografi-negeri-sembilan-2025': { 'paper-1': () => import('./geografi-negeri-sembilan-2025.paper1.json') },
  'geografi-pahang-2025': { 'paper-1': () => import('./geografi-pahang-2025.paper1.json') },
  'geografi-perak-2025': { 'paper-1': () => import('./geografi-perak-2025.paper1.json') },
  'geografi-sarawak-set-1-2025': { 'paper-1': () => import('./geografi-sarawak-set-1-2025.paper1.json') },
  'geografi-sarawak-set-2-2025': { 'paper-1': () => import('./geografi-sarawak-set-2-2025.paper1.json') },
  'geografi-sarawak-set-3-2025': { 'paper-1': () => import('./geografi-sarawak-set-3-2025.paper1.json') },
  'geografi-sarawak-set-4-2025': { 'paper-1': () => import('./geografi-sarawak-set-4-2025.paper1.json') },
  'geografi-terengganu-2025': { 'paper-1': () => import('./geografi-terengganu-2025.paper1.json') },
}
