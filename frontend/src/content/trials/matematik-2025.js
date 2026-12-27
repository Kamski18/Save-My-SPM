// The 2025 Mathematics (Matematik) trial Paper 1 sets. Each set is built from
// its id slug and where the paper comes from.

// A place, when given, is what the paper lists show, so two sets from one
// state (Johor Set 1 and Set 2) can be told apart there.
function matematikTrial(slug, state, { place, label, note, count = 40 } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `matematik-${slug}-2025`,
    subject: 'Matematik',
    subjectSlug: 'matematik',
    code: '1449',
    year: 2025,
    language: 'bm',
    source: `2025 ${name} Matematik K1`,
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

export const MATEMATIK_2025_TRIALS = [
  matematikTrial('johor-set-1', 'Johor', {
    place: 'Johor Set 1',
    note: 'For Question 34 this site marks D (16), the largest value of y/x; the official answer scheme gives B. In Question 18 the working gives 1 090, which is not one of the options, so this site follows the scheme (B).',
  }),
  matematikTrial('johor-set-2', 'Johor', {
    place: 'Johor Set 2',
    note: 'For Question 21 this site marks B (RM172.80 for three rooms over four nights); the official answer scheme gives C, the charge for one room. In Questions 32 and 36 no option fits what the paper shows, so this site follows the scheme.',
  }),
  matematikTrial('kedah', 'Kedah', {
    note: 'In Question 19 the paper labels the image J′K′M′J′ (L′ is printed as J′); this site follows the official answer scheme.',
  }),
  matematikTrial('kelantan', 'Kelantan'),
  matematikTrial('kuala-lumpur', 'Kuala Lumpur', {
    note: 'In Question 38 the graph drawn does not match y = 2 cos 2x; this site follows the official answer scheme (D).',
  }),
  matematikTrial('melaka', 'Melaka', {
    note: 'For Question 31 this site marks C (RM2.37, the average cost per unit when the same amount is invested each month); the official answer scheme gives D, the plain mean of the prices.',
  }),
  matematikTrial('negeri-sembilan', 'Negeri Sembilan', {
    note: 'In Question 22 more than one statement is true; this site follows the official answer scheme (C).',
  }),
  matematikTrial('pahang', 'Pahang'),
  matematikTrial('perak', 'Perak', {
    note: 'Question 19 option D uses the correction (erratum) issued with the paper.',
  }),
  matematikTrial('perlis', 'Perlis', {
    note: 'In Question 15 the time axis is labelled 6, 20, 15; this site follows the official answer scheme (B), which takes the whole journey as 15 minutes.',
  }),
  matematikTrial('pulau-pinang', 'Pulau Pinang', {
    count: 39,
    note: 'Question 32 is left out: the official answer scheme cancels it. In Question 26 no option fits the figures given, so this site follows the scheme (C).',
  }),
  matematikTrial('sabk', null, {
    place: 'SABK',
    note: 'In Question 2 the working gives 6.0 × 10⁴, which is not one of the options; this site follows the official answer scheme (B).',
  }),
  matematikTrial('sbp', null, { place: 'SBP' }),
  matematikTrial('selangor', 'Selangor'),
  matematikTrial('terengganu', 'Terengganu', { label: 'MPP3' }),
]

export const MATEMATIK_2025_LOADERS = {
  'matematik-johor-set-1-2025': { 'paper-1': () => import('./matematik-johor-set-1-2025.paper1.json') },
  'matematik-johor-set-2-2025': { 'paper-1': () => import('./matematik-johor-set-2-2025.paper1.json') },
  'matematik-kedah-2025': { 'paper-1': () => import('./matematik-kedah-2025.paper1.json') },
  'matematik-kelantan-2025': { 'paper-1': () => import('./matematik-kelantan-2025.paper1.json') },
  'matematik-kuala-lumpur-2025': { 'paper-1': () => import('./matematik-kuala-lumpur-2025.paper1.json') },
  'matematik-melaka-2025': { 'paper-1': () => import('./matematik-melaka-2025.paper1.json') },
  'matematik-negeri-sembilan-2025': { 'paper-1': () => import('./matematik-negeri-sembilan-2025.paper1.json') },
  'matematik-pahang-2025': { 'paper-1': () => import('./matematik-pahang-2025.paper1.json') },
  'matematik-perak-2025': { 'paper-1': () => import('./matematik-perak-2025.paper1.json') },
  'matematik-perlis-2025': { 'paper-1': () => import('./matematik-perlis-2025.paper1.json') },
  'matematik-pulau-pinang-2025': { 'paper-1': () => import('./matematik-pulau-pinang-2025.paper1.json') },
  'matematik-sabk-2025': { 'paper-1': () => import('./matematik-sabk-2025.paper1.json') },
  'matematik-sbp-2025': { 'paper-1': () => import('./matematik-sbp-2025.paper1.json') },
  'matematik-selangor-2025': { 'paper-1': () => import('./matematik-selangor-2025.paper1.json') },
  'matematik-terengganu-2025': { 'paper-1': () => import('./matematik-terengganu-2025.paper1.json') },
}
