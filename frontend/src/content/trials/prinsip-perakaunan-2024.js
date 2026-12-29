// The 2024 Accounting (Prinsip Perakaunan) trial Paper 1 sets. Every set is
// the same shape (40 multiple-choice questions, in Malay only), so each entry
// is built from its id slug, state (or a group such as MRSM) and label.

function akaunTrial(slug, state, { place, label, source, note } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `prinsip-perakaunan-${slug}-2024`,
    subject: 'Prinsip Perakaunan',
    subjectSlug: 'prinsip-perakaunan',
    code: '3756',
    year: 2024,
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

export const PERAKAUNAN_2024_TRIALS = [
  akaunTrial('johor-set-1', 'Johor', { label: 'Set 1', source: '2024 Johor Prinsip Perakaunan K1 (Set 1)' }),
  akaunTrial('johor-set-2', 'Johor', { label: 'Set 2', source: '2024 Johor Prinsip Perakaunan K1 (Set 2)' }),
  akaunTrial('kedah', 'Kedah', { source: '2024 Kedah Prinsip Perakaunan K1' }),
  akaunTrial('kelantan', 'Kelantan', { source: '2024 Kelantan Prinsip Perakaunan K1' }),
  akaunTrial('mrsm', null, { place: 'MRSM', source: '2024 MRSM Prinsip Perakaunan K1' }),
  akaunTrial('negeri-sembilan', 'Negeri Sembilan', { source: '2024 Negeri Sembilan Prinsip Perakaunan K1' }),
  akaunTrial('pahang-set-1', 'Pahang', { label: 'Set 1', source: '2024 Pahang Prinsip Perakaunan K1 (Set 1)' }),
  akaunTrial('pahang-set-2', 'Pahang', { label: 'Set 2', source: '2024 Pahang Prinsip Perakaunan K1 (Set 2)' }),
  akaunTrial('perak', 'Perak', { source: '2024 Perak Prinsip Perakaunan K1', note: 'In Question 10 both column headings of the answer table are printed as Akaun didebitkan; the second column is the account credited.' }),
  akaunTrial('perlis', 'Perlis', { source: '2024 Perlis Prinsip Perakaunan K1' }),
  akaunTrial('pulau-pinang', 'Pulau Pinang', { source: '2024 Pulau Pinang Prinsip Perakaunan K1' }),
  akaunTrial('sbp', null, { place: 'SBP', source: '2024 SBP Prinsip Perakaunan K1' }),
]

// Melaka 2024 was already on the site and stays registered in backlog.js.
export const PERAKAUNAN_2024_LOADERS = {
  'prinsip-perakaunan-johor-set-1-2024': { 'paper-1': () => import('./prinsip-perakaunan-johor-set-1-2024.paper1.json') },
  'prinsip-perakaunan-johor-set-2-2024': { 'paper-1': () => import('./prinsip-perakaunan-johor-set-2-2024.paper1.json') },
  'prinsip-perakaunan-kedah-2024': { 'paper-1': () => import('./prinsip-perakaunan-kedah-2024.paper1.json') },
  'prinsip-perakaunan-kelantan-2024': { 'paper-1': () => import('./prinsip-perakaunan-kelantan-2024.paper1.json') },
  'prinsip-perakaunan-mrsm-2024': { 'paper-1': () => import('./prinsip-perakaunan-mrsm-2024.paper1.json') },
  'prinsip-perakaunan-negeri-sembilan-2024': { 'paper-1': () => import('./prinsip-perakaunan-negeri-sembilan-2024.paper1.json') },
  'prinsip-perakaunan-pahang-set-1-2024': { 'paper-1': () => import('./prinsip-perakaunan-pahang-set-1-2024.paper1.json') },
  'prinsip-perakaunan-pahang-set-2-2024': { 'paper-1': () => import('./prinsip-perakaunan-pahang-set-2-2024.paper1.json') },
  'prinsip-perakaunan-perak-2024': { 'paper-1': () => import('./prinsip-perakaunan-perak-2024.paper1.json') },
  'prinsip-perakaunan-perlis-2024': { 'paper-1': () => import('./prinsip-perakaunan-perlis-2024.paper1.json') },
  'prinsip-perakaunan-pulau-pinang-2024': { 'paper-1': () => import('./prinsip-perakaunan-pulau-pinang-2024.paper1.json') },
  'prinsip-perakaunan-sbp-2024': { 'paper-1': () => import('./prinsip-perakaunan-sbp-2024.paper1.json') },
}
