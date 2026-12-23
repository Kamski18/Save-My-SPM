// The 2026 Geography (Geografi) trial Paper 1 sets. Every set is the same
// paper — one 40-question Paper 1 in Malay — differing only in where it comes
// from, so each is built from its id slug and state.

// A label, when given, is shown after the state name, so a state's set can be
// told apart from its other papers (for example Terengganu's MPP3 module).
function geografiTrial(slug, state, { label, note, count = 40 } = {}) {
  const name = [state, label].filter(Boolean).join(' ')
  return {
    id: `geografi-${slug}-2026`,
    subject: 'Geografi',
    subjectSlug: 'geografi',
    code: '2280',
    year: 2026,
    state,
    language: 'bm',
    source: `2026 ${name} Geografi K1`,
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

export const GEOGRAFI_2026_TRIALS = [
  geografiTrial('johor', 'Johor'),
  geografiTrial('kelantan', 'Kelantan'),
  geografiTrial('kuala-lumpur', 'Kuala Lumpur', {
    count: 38,
    note: 'The paper has no Question 23 (its numbering skips from 22 to 24), and Question 26 is left out because the paper printed the options of Question 27 under it.',
  }),
  geografiTrial('melaka', 'Melaka', {
    note: 'For Question 9 the official answer scheme says C (gloup), but a lagoon (A) is the only depositional landform listed, so this site marks A.',
  }),
  geografiTrial('negeri-sembilan', 'Negeri Sembilan'),
  geografiTrial('pahang', 'Pahang'),
  geografiTrial('perak', 'Perak'),
  geografiTrial('perlis', 'Perlis'),
  geografiTrial('sabah', 'Sabah'),
  geografiTrial('sarawak', 'Sarawak', {
    label: 'Set 4',
    note: 'For Questions 25 and 33 this site uses the answers printed on the paper itself (B and D), which differ from the answer scheme (C and B).',
  }),
  geografiTrial('selangor', 'Selangor', { label: 'Set 1' }),
  geografiTrial('terengganu', 'Terengganu', { label: 'MPP3' }),
]

export const GEOGRAFI_2026_LOADERS = {
  'geografi-johor-2026': { 'paper-1': () => import('./geografi-johor-2026.paper1.json') },
  'geografi-kelantan-2026': { 'paper-1': () => import('./geografi-kelantan-2026.paper1.json') },
  'geografi-kuala-lumpur-2026': { 'paper-1': () => import('./geografi-kuala-lumpur-2026.paper1.json') },
  'geografi-melaka-2026': { 'paper-1': () => import('./geografi-melaka-2026.paper1.json') },
  'geografi-negeri-sembilan-2026': { 'paper-1': () => import('./geografi-negeri-sembilan-2026.paper1.json') },
  'geografi-pahang-2026': { 'paper-1': () => import('./geografi-pahang-2026.paper1.json') },
  'geografi-perak-2026': { 'paper-1': () => import('./geografi-perak-2026.paper1.json') },
  'geografi-perlis-2026': { 'paper-1': () => import('./geografi-perlis-2026.paper1.json') },
  'geografi-sabah-2026': { 'paper-1': () => import('./geografi-sabah-2026.paper1.json') },
  'geografi-sarawak-2026': { 'paper-1': () => import('./geografi-sarawak-2026.paper1.json') },
  'geografi-selangor-2026': { 'paper-1': () => import('./geografi-selangor-2026.paper1.json') },
  'geografi-terengganu-2026': { 'paper-1': () => import('./geografi-terengganu-2026.paper1.json') },
}
