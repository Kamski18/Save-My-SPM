// The 2024 Geography (Geografi) trial Paper 1 sets. Every set is the same
// paper — one 40-question Paper 1 in Malay — differing only in where it comes
// from, so each is built from its id slug and state.

// A label, when given, is shown after the state name, so a state's set can be
// told apart from its other papers (for example the four Sarawak module sets).
function geografiTrial(slug, state, { label, note, count = 40 } = {}) {
  const name = [state, label].filter(Boolean).join(' ')
  return {
    id: `geografi-${slug}-2024`,
    subject: 'Geografi',
    subjectSlug: 'geografi',
    code: '2280',
    year: 2024,
    state,
    language: 'bm',
    source: `2024 ${name} Geografi K1`,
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

export const GEOGRAFI_2024_TRIALS = [
  geografiTrial('kelantan', 'Kelantan', {
    note: 'This site marks its own answer where the answer scheme is clearly wrong: Question 6 is B (a slow movement that tilts poles and trees is soil creep; the scheme says D) and Question 10 is A (cutting mangroves increases wave erosion; the scheme says B). In Question 5 the source paper prints the letter B twice; the choices are lettered A to D here.',
  }),
  geografiTrial('melaka', 'Melaka', {
    note: 'For Question 18 the answer scheme says A, but more logging (II) does not help, so this site marks B. The pictures for Question 30 (Rajah 4) are blank in the source paper, so that question is shown without them.',
  }),
  geografiTrial('negeri-sembilan', 'Negeri Sembilan'),
  geografiTrial('pahang', 'Pahang'),
  geografiTrial('selangor-set-1', 'Selangor', {
    label: 'Set 1',
    note: 'Question 4 has no choice D in the source paper; the answer (B) is one of the printed choices.',
  }),
  geografiTrial('selangor-set-2', 'Selangor', {
    label: 'Set 2',
    note: 'This site marks its own answer where the answer scheme is clearly wrong: Question 1 is A (the mantle is the thickest layer; the scheme says C), Question 2 is C (the Peru-Chile Trench and the Japanese islands come from plates colliding; the scheme says A) and Question 16 is D (cutting mangroves increases wave erosion; the scheme says C). Question 7 follows the scheme (A), though no choice gives the two biological agents (II and IV). Questions 12 and 25 follow the scheme (B), though the printed choices do not fit well.',
  }),
  geografiTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
  }),
]

export const GEOGRAFI_2024_LOADERS = {
  'geografi-kelantan-2024': { 'paper-1': () => import('./geografi-kelantan-2024.paper1.json') },
  'geografi-melaka-2024': { 'paper-1': () => import('./geografi-melaka-2024.paper1.json') },
  'geografi-negeri-sembilan-2024': { 'paper-1': () => import('./geografi-negeri-sembilan-2024.paper1.json') },
  'geografi-pahang-2024': { 'paper-1': () => import('./geografi-pahang-2024.paper1.json') },
  'geografi-selangor-set-1-2024': { 'paper-1': () => import('./geografi-selangor-set-1-2024.paper1.json') },
  'geografi-selangor-set-2-2024': { 'paper-1': () => import('./geografi-selangor-set-2-2024.paper1.json') },
  'geografi-terengganu-2024': { 'paper-1': () => import('./geografi-terengganu-2024.paper1.json') },
}
