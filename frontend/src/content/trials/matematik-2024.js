// The 2024 Mathematics (Matematik) trial Paper 1 sets. Each set is built from
// its id slug and where the paper comes from.

// A place, when given, is what the paper lists show, so two sets from one
// state (Johor MPSM and Johor Muar) can be told apart there.
function matematikTrial(slug, state, { place, label, note, count = 40 } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `matematik-${slug}-2024`,
    subject: 'Matematik',
    subjectSlug: 'matematik',
    code: '1449',
    year: 2024,
    language: 'bm',
    source: `2024 ${name} Matematik K1`,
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

export const MATEMATIK_2024_TRIALS = [
  matematikTrial('johor-mpsm', 'Johor', {
    place: 'Johor MPSM',
    note: 'For Question 4 this site marks A (1.38 × 10⁻² m²); the official answer scheme gives B, the area in cm². For Question 16 this site marks A (U = 108, since the car slows from U to 0 at 12 m s⁻² in the last 9 seconds); the scheme gives B. In Question 20 one entry of option D is blank in the scan and is shown as 7, the only value that fits.',
  }),
  matematikTrial('johor-muar', 'Johor', {
    place: 'Johor Muar',
  }),
  matematikTrial('kedah', 'Kedah', {
    note: 'For Question 14 this site marks C (a speed of 12, which is x + 2); the official answer scheme gives B, the value of x. In Question 4 the expression simplifies to 4m⁶n³/9, but option C prints m⁴; this site follows the scheme (C).',
  }),
  matematikTrial('kelantan', 'Kelantan', {
    note: 'For Question 3 this site marks B (y = 2/9); the official answer scheme gives A. For Question 32 this site marks C (her loss of RM195 000); the scheme gives B, the compensation paid. In Question 31 the Malay and English texts print one entry of S differently; this site uses −6, the only value that gives an option.',
  }),
  matematikTrial('kelantan-yik', 'Kelantan', {
    label: 'YIK',
    note: 'In Question 37 the formula in every option fits the terms only from n = 1, not n = 0; this site follows the official answer scheme (B). In Question 31 options A and C are printed the same.',
  }),
  matematikTrial('melaka', 'Melaka'),
  matematikTrial('mrsm', null, {
    place: 'MRSM',
    note: 'In Question 4 both p = 2 and p = −2 work; this site follows the official answer scheme (D). In Question 24 options C and D are printed the same and the right order is not among the options; this site follows the scheme (D).',
  }),
  matematikTrial('negeri-sembilan', 'Negeri Sembilan', {
    note: 'In Question 39 the scan\'s vertical axis label was corrected by hand from Distance to Speed; the diagram is shown as scanned.',
  }),
  matematikTrial('perak', 'Perak', {
    note: 'For Question 33 this site marks D (RM70.20, since a 2 550 cc car falls in the 3 050 cc row); the official answer scheme gives C, which uses the 2 200 cc row. In Question 39 the interquartile range cannot be found from the median and first quartile alone; this site follows the scheme (A).',
  }),
  matematikTrial('perlis', 'Perlis', {
    note: 'In Questions 13, 20 and 36 no option fits what the paper prints; this site follows the official answer scheme.',
  }),
  matematikTrial('pulau-pinang', 'Pulau Pinang', {
    note: 'For Question 10 this site marks B, the only pair of matrices that can be multiplied; the official answer scheme gives D. In Question 11 every option prints x twice; it is shown with y as the second variable.',
  }),
  matematikTrial('sabah', 'Sabah', {
    note: 'In Question 39 the working gives a minimum of 50, which is not an option; this site follows the official answer scheme (B). Question 27 prints no options, so the points A to D in the diagram are used.',
  }),
  matematikTrial('sbp', null, {
    place: 'SBP',
  }),
  matematikTrial('selangor-set-1', 'Selangor', {
    label: 'Set 1',
    note: 'Some questions are printed in Malay only; the English for those is this site\'s own translation.',
  }),
  matematikTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
    note: 'In Question 37 options B (3/4) and C (6/8) are equal; this site follows the official answer scheme (B).',
  }),
]

export const MATEMATIK_2024_LOADERS = {
  'matematik-johor-mpsm-2024': { 'paper-1': () => import('./matematik-johor-mpsm-2024.paper1.json') },
  'matematik-johor-muar-2024': { 'paper-1': () => import('./matematik-johor-muar-2024.paper1.json') },
  'matematik-kedah-2024': { 'paper-1': () => import('./matematik-kedah-2024.paper1.json') },
  'matematik-kelantan-2024': { 'paper-1': () => import('./matematik-kelantan-2024.paper1.json') },
  'matematik-kelantan-yik-2024': { 'paper-1': () => import('./matematik-kelantan-yik-2024.paper1.json') },
  'matematik-melaka-2024': { 'paper-1': () => import('./matematik-melaka-2024.paper1.json') },
  'matematik-mrsm-2024': { 'paper-1': () => import('./matematik-mrsm-2024.paper1.json') },
  'matematik-negeri-sembilan-2024': { 'paper-1': () => import('./matematik-negeri-sembilan-2024.paper1.json') },
  'matematik-perak-2024': { 'paper-1': () => import('./matematik-perak-2024.paper1.json') },
  'matematik-perlis-2024': { 'paper-1': () => import('./matematik-perlis-2024.paper1.json') },
  'matematik-pulau-pinang-2024': { 'paper-1': () => import('./matematik-pulau-pinang-2024.paper1.json') },
  'matematik-sabah-2024': { 'paper-1': () => import('./matematik-sabah-2024.paper1.json') },
  'matematik-sbp-2024': { 'paper-1': () => import('./matematik-sbp-2024.paper1.json') },
  'matematik-selangor-set-1-2024': { 'paper-1': () => import('./matematik-selangor-set-1-2024.paper1.json') },
  'matematik-terengganu-2024': { 'paper-1': () => import('./matematik-terengganu-2024.paper1.json') },
}
