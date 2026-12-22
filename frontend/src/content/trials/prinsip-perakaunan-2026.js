// The 2026 Accounting (Prinsip Perakaunan) trial Paper 1 sets. Every set is
// the same shape (40 multiple-choice questions, in Malay only), so each entry
// is built from its id slug, state and label.

function akaunTrial(slug, state, { label, source, note } = {}) {
  const name = [state, label].filter(Boolean).join(' ')
  return {
    id: `prinsip-perakaunan-${slug}-2026`,
    subject: 'Prinsip Perakaunan',
    subjectSlug: 'prinsip-perakaunan',
    code: '3756',
    year: 2026,
    state,
    language: 'bm',
    source,
    blurb: `The full ${name} Prinsip Perakaunan trial, Paper 1: forty multiple-choice questions (in Malay only) with the paper’s own tables and accounts, marked at the end like the real paper.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '3756/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: note
          ? `Answer all questions. Answers are marked at the end, like the real paper. ${note}`
          : 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  }
}

export const PERAKAUNAN_2026_TRIALS = [
  akaunTrial('johor', 'Johor', { source: '2026 Johor Prinsip Perakaunan K1' }),
  akaunTrial('kedah', 'Kedah', { source: '2026 Kedah Prinsip Perakaunan K1' }),
  akaunTrial('kelantan', 'Kelantan', { source: '2026 Kelantan Prinsip Perakaunan K1' }),
  akaunTrial('kuala-lumpur', 'Kuala Lumpur', { source: '2026 Kuala Lumpur Prinsip Perakaunan K1', note: 'Question 23 includes the correction from the official erratum.' }),
  akaunTrial('melaka', 'Melaka', { source: '2026 Melaka Prinsip Perakaunan K1 (corrected)' }),
  akaunTrial('negeri-sembilan', 'Negeri Sembilan', { source: '2026 Negeri Sembilan Prinsip Perakaunan K1' }),
  akaunTrial('pahang', 'Pahang', { source: '2026 Pahang Prinsip Perakaunan K1', note: 'The official answer scheme gives D for Question 40, although working it out from the figures given gives C (1 000 units); this site follows the scheme.' }),
  akaunTrial('perak', 'Perak', { source: '2026 Perak Prinsip Perakaunan K1' }),
  akaunTrial('perlis', 'Perlis', { source: '2026 Perlis Prinsip Perakaunan K1' }),
  akaunTrial('pulau-pinang', 'Pulau Pinang', { source: '2026 Pulau Pinang Prinsip Perakaunan K1' }),
  akaunTrial('selangor-set-1', 'Selangor', { label: 'Set 1', source: '2026 Selangor Prinsip Perakaunan K1 (Set 1)' }),
  akaunTrial('terengganu', 'Terengganu', { label: 'MPP3', source: '2026 Terengganu Prinsip Perakaunan K1 (MPP3, corrected)' }),
]

export const PERAKAUNAN_2026_LOADERS = {
  'prinsip-perakaunan-johor-2026': { 'paper-1': () => import('./prinsip-perakaunan-johor-2026.paper1.json') },
  'prinsip-perakaunan-kedah-2026': { 'paper-1': () => import('./prinsip-perakaunan-kedah-2026.paper1.json') },
  'prinsip-perakaunan-kelantan-2026': { 'paper-1': () => import('./prinsip-perakaunan-kelantan-2026.paper1.json') },
  'prinsip-perakaunan-kuala-lumpur-2026': { 'paper-1': () => import('./prinsip-perakaunan-kuala-lumpur-2026.paper1.json') },
  'prinsip-perakaunan-melaka-2026': { 'paper-1': () => import('./prinsip-perakaunan-melaka-2026.paper1.json') },
  'prinsip-perakaunan-negeri-sembilan-2026': { 'paper-1': () => import('./prinsip-perakaunan-negeri-sembilan-2026.paper1.json') },
  'prinsip-perakaunan-pahang-2026': { 'paper-1': () => import('./prinsip-perakaunan-pahang-2026.paper1.json') },
  'prinsip-perakaunan-perak-2026': { 'paper-1': () => import('./prinsip-perakaunan-perak-2026.paper1.json') },
  'prinsip-perakaunan-perlis-2026': { 'paper-1': () => import('./prinsip-perakaunan-perlis-2026.paper1.json') },
  'prinsip-perakaunan-pulau-pinang-2026': { 'paper-1': () => import('./prinsip-perakaunan-pulau-pinang-2026.paper1.json') },
  'prinsip-perakaunan-selangor-set-1-2026': { 'paper-1': () => import('./prinsip-perakaunan-selangor-set-1-2026.paper1.json') },
  'prinsip-perakaunan-terengganu-2026': { 'paper-1': () => import('./prinsip-perakaunan-terengganu-2026.paper1.json') },
}
