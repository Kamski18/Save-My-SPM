// The 2024 Business (Perniagaan) trial Paper 1 sets. Every set is the same
// shape (40 multiple-choice questions, in Malay only), so each entry is built
// from its id slug, state and label.

function niagaTrial(slug, state, { district, label, source, note } = {}) {
  const name = [state, district, label].filter(Boolean).join(' ')
  return {
    id: `perniagaan-${slug}-2024`,
    subject: 'Perniagaan',
    subjectSlug: 'perniagaan',
    code: '3766',
    year: 2024,
    state,
    ...(district ? { district } : {}),
    language: 'bm',
    source: source || `2024 ${name} Perniagaan K1`,
    blurb: `The full ${name} Perniagaan trial, Paper 1: forty multiple-choice questions (in Malay only) with the paper’s own diagrams and tables, marked at the end like the real paper.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '3766/1',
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

export const PERNIAGAAN_2024_TRIALS = [
  niagaTrial('johor', 'Johor'),
  niagaTrial('kedah', 'Kedah'),
  niagaTrial('kelantan', 'Kelantan'),
  niagaTrial('kelantan-yik', 'Kelantan', { district: 'YIK' }),
  niagaTrial('kuala-lumpur', 'Kuala Lumpur', { note: 'In Question 21 the paper prints option D as “III dan I”; it is shown as printed.' }),
  niagaTrial('melaka', 'Melaka', { note: 'In Question 7 the paper labels two options B and none C; the second B is shown here as C.' }),
  niagaTrial('negeri-sembilan', 'Negeri Sembilan'),
  niagaTrial('pahang', 'Pahang'),
  niagaTrial('perak', 'Perak'),
  niagaTrial('perlis', 'Perlis'),
  niagaTrial('pulau-pinang', 'Pulau Pinang'),
  niagaTrial('sabah', 'Sabah'),
  niagaTrial('sarawak', 'Sarawak', { note: 'Question 3 prints no question line under the box.' }),
  niagaTrial('selangor-set-1', 'Selangor', { label: 'Set 1' }),
  niagaTrial('selangor-set-2', 'Selangor', { label: 'Set 2' }),
  niagaTrial('terengganu', 'Terengganu'),
]

export const PERNIAGAAN_2024_LOADERS = {
  'perniagaan-johor-2024': { 'paper-1': () => import('./perniagaan-johor-2024.paper1.json') },
  'perniagaan-kedah-2024': { 'paper-1': () => import('./perniagaan-kedah-2024.paper1.json') },
  'perniagaan-kelantan-2024': { 'paper-1': () => import('./perniagaan-kelantan-2024.paper1.json') },
  'perniagaan-kelantan-yik-2024': { 'paper-1': () => import('./perniagaan-kelantan-yik-2024.paper1.json') },
  'perniagaan-kuala-lumpur-2024': { 'paper-1': () => import('./perniagaan-kuala-lumpur-2024.paper1.json') },
  'perniagaan-melaka-2024': { 'paper-1': () => import('./perniagaan-melaka-2024.paper1.json') },
  'perniagaan-negeri-sembilan-2024': { 'paper-1': () => import('./perniagaan-negeri-sembilan-2024.paper1.json') },
  'perniagaan-pahang-2024': { 'paper-1': () => import('./perniagaan-pahang-2024.paper1.json') },
  'perniagaan-perak-2024': { 'paper-1': () => import('./perniagaan-perak-2024.paper1.json') },
  'perniagaan-perlis-2024': { 'paper-1': () => import('./perniagaan-perlis-2024.paper1.json') },
  'perniagaan-pulau-pinang-2024': { 'paper-1': () => import('./perniagaan-pulau-pinang-2024.paper1.json') },
  'perniagaan-sabah-2024': { 'paper-1': () => import('./perniagaan-sabah-2024.paper1.json') },
  'perniagaan-sarawak-2024': { 'paper-1': () => import('./perniagaan-sarawak-2024.paper1.json') },
  'perniagaan-selangor-set-1-2024': { 'paper-1': () => import('./perniagaan-selangor-set-1-2024.paper1.json') },
  'perniagaan-selangor-set-2-2024': { 'paper-1': () => import('./perniagaan-selangor-set-2-2024.paper1.json') },
  'perniagaan-terengganu-2024': { 'paper-1': () => import('./perniagaan-terengganu-2024.paper1.json') },
}
