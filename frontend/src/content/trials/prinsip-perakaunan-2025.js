// The 2025 Accounting (Prinsip Perakaunan) trial Paper 1 sets. Every set is
// the same shape (40 multiple-choice questions, in Malay only), so each entry
// is built from its id slug, state (or a group such as MRSM) and label.

function akaunTrial(slug, state, { place, label, source, note } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `prinsip-perakaunan-${slug}-2025`,
    subject: 'Prinsip Perakaunan',
    subjectSlug: 'prinsip-perakaunan',
    code: '3756',
    year: 2025,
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
  if (state) trial.state = state
  if (place) trial.place = place
  return trial
}

export const PERAKAUNAN_2025_TRIALS = [
  akaunTrial('johor-set-1', 'Johor', {
    label: 'Set 1',
    source: '2025 Johor Prinsip Perakaunan K1 (Set 1)',
    note: 'In Question 10 the table rows are not numbered on the paper; read them as I to IV from the top. In Question 14 options A and B are printed the same; the scheme gives C.',
  }),
  akaunTrial('johor-set-2', 'Johor', { label: 'Set 2', source: '2025 Johor Prinsip Perakaunan K1 (Set 2)' }),
  akaunTrial('kedah', 'Kedah', { source: '2025 Kedah Prinsip Perakaunan K1' }),
  akaunTrial('kelantan', 'Kelantan', { source: '2025 Kelantan Prinsip Perakaunan K1' }),
  akaunTrial('kelantan-yik', 'Kelantan', {
    label: 'YIK',
    source: '2025 YIK Prinsip Perakaunan K1',
    note: 'The official answer scheme gives D (III dan IV) for Question 36, although statement I also looks true; this site follows the scheme.',
  }),
  akaunTrial('kuala-lumpur', 'Kuala Lumpur', {
    source: '2025 Kuala Lumpur Prinsip Perakaunan K1',
    note: 'The official answer scheme gives B for Question 40, which leaves out the salesman’s salary; including it gives A. This site follows the scheme.',
  }),
  akaunTrial('melaka', 'Melaka', {
    source: '2025 Melaka Prinsip Perakaunan K1',
    note: 'The official answer scheme gives D (RM4 880) for Question 36, although working it out from the figures given does not reach that amount; this site follows the scheme.',
  }),
  akaunTrial('mrsm', null, { place: 'MRSM', source: '2025 MRSM Prinsip Perakaunan K1' }),
  akaunTrial('negeri-sembilan', 'Negeri Sembilan', {
    source: '2025 Negeri Sembilan Prinsip Perakaunan K1',
    note: 'Question 34 does not give the interim dividend; the official answer scheme gives A, which spreads it over the months held. This site follows the scheme.',
  }),
  akaunTrial('pahang', 'Pahang', { source: '2025 Pahang Prinsip Perakaunan K1' }),
  akaunTrial('perak', 'Perak', { source: '2025 Perak Prinsip Perakaunan K1' }),
  akaunTrial('perlis', 'Perlis', {
    source: '2025 Perlis Prinsip Perakaunan K1',
    note: 'The paper is printed as 3756/2, but it is Paper 1.',
  }),
  akaunTrial('pulau-pinang', 'Pulau Pinang', { source: '2025 Pulau Pinang Prinsip Perakaunan K1' }),
  akaunTrial('selangor-set-1', 'Selangor', {
    label: 'Set 1',
    source: '2025 Selangor Prinsip Perakaunan K1 (Set 1)',
    note: 'For Question 36 the official answer scheme gives B, although Y on the debit side reads as fees received in advance (A). For Question 38 the scheme gives C (RM18 840), although working it out gives D (RM18 460). In both, this site follows the scheme.',
  }),
  akaunTrial('smka', null, {
    place: 'SMKA',
    source: '2025 SMKA Prinsip Perakaunan K1',
    note: 'The official answer scheme gives A for Question 19, although correcting an understatement of RM18 needs debit Pembekal Danish and credit Pulangan Belian (B); this site follows the scheme.',
  }),
  akaunTrial('terengganu', 'Terengganu', { label: 'MPP3', source: '2025 Terengganu Prinsip Perakaunan K1 (MPP3)' }),
]

export const PERAKAUNAN_2025_LOADERS = {
  'prinsip-perakaunan-johor-set-1-2025': { 'paper-1': () => import('./prinsip-perakaunan-johor-set-1-2025.paper1.json') },
  'prinsip-perakaunan-johor-set-2-2025': { 'paper-1': () => import('./prinsip-perakaunan-johor-set-2-2025.paper1.json') },
  'prinsip-perakaunan-kedah-2025': { 'paper-1': () => import('./prinsip-perakaunan-kedah-2025.paper1.json') },
  'prinsip-perakaunan-kelantan-2025': { 'paper-1': () => import('./prinsip-perakaunan-kelantan-2025.paper1.json') },
  'prinsip-perakaunan-kelantan-yik-2025': { 'paper-1': () => import('./prinsip-perakaunan-kelantan-yik-2025.paper1.json') },
  'prinsip-perakaunan-kuala-lumpur-2025': { 'paper-1': () => import('./prinsip-perakaunan-kuala-lumpur-2025.paper1.json') },
  'prinsip-perakaunan-melaka-2025': { 'paper-1': () => import('./prinsip-perakaunan-melaka-2025.paper1.json') },
  'prinsip-perakaunan-mrsm-2025': { 'paper-1': () => import('./prinsip-perakaunan-mrsm-2025.paper1.json') },
  'prinsip-perakaunan-negeri-sembilan-2025': { 'paper-1': () => import('./prinsip-perakaunan-negeri-sembilan-2025.paper1.json') },
  'prinsip-perakaunan-pahang-2025': { 'paper-1': () => import('./prinsip-perakaunan-pahang-2025.paper1.json') },
  'prinsip-perakaunan-perak-2025': { 'paper-1': () => import('./prinsip-perakaunan-perak-2025.paper1.json') },
  'prinsip-perakaunan-perlis-2025': { 'paper-1': () => import('./prinsip-perakaunan-perlis-2025.paper1.json') },
  'prinsip-perakaunan-pulau-pinang-2025': { 'paper-1': () => import('./prinsip-perakaunan-pulau-pinang-2025.paper1.json') },
  'prinsip-perakaunan-selangor-set-1-2025': { 'paper-1': () => import('./prinsip-perakaunan-selangor-set-1-2025.paper1.json') },
  'prinsip-perakaunan-smka-2025': { 'paper-1': () => import('./prinsip-perakaunan-smka-2025.paper1.json') },
  'prinsip-perakaunan-terengganu-2025': { 'paper-1': () => import('./prinsip-perakaunan-terengganu-2025.paper1.json') },
}
