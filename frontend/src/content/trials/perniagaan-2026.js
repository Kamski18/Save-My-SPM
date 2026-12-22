// The 2026 Business (Perniagaan) trial Paper 1 sets. Every set is the same
// shape (40 multiple-choice questions, in Malay only), so each entry is built
// from its id slug, state and label.

function niagaTrial(slug, state, { district, label, source, note } = {}) {
  const name = [state, district, label].filter(Boolean).join(' ')
  return {
    id: `perniagaan-${slug}-2026`,
    subject: 'Perniagaan',
    subjectSlug: 'perniagaan',
    code: '3766',
    year: 2026,
    state,
    ...(district ? { district } : {}),
    language: 'bm',
    source: source || `2026 ${name} Perniagaan K1`,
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

export const PERNIAGAAN_2026_TRIALS = [
  niagaTrial('johor', 'Johor'),
  niagaTrial('kedah', 'Kedah'),
  niagaTrial('kelantan', 'Kelantan'),
  niagaTrial('kuala-lumpur', 'Kuala Lumpur'),
  niagaTrial('melaka', 'Melaka', { note: 'The official answer scheme gives C (Borang B) for Question 38; this site follows the scheme.' }),
  niagaTrial('negeri-sembilan', 'Negeri Sembilan'),
  niagaTrial('pahang', 'Pahang'),
  niagaTrial('perak', 'Perak', { note: 'In Question 24 the paper prints item III twice; the second one is shown here as IV.' }),
  niagaTrial('perlis', 'Perlis'),
  niagaTrial('pulau-pinang', 'Pulau Pinang'),
  niagaTrial('sabah-tuaran', 'Sabah', { district: 'Tuaran', note: 'Question 12 prints the price as RM20, but the official answer (B, 125 units) only works with RM200; this site follows the scheme.' }),
  niagaTrial('sarawak-betong', 'Sarawak', { district: 'Betong' }),
  niagaTrial('selangor-set-1', 'Selangor', { label: 'Set 1', note: 'The official answer scheme gives C (6 : 1) for Question 30, although the figures given work out to about 9.5 : 1; this site follows the scheme.' }),
  niagaTrial('terengganu', 'Terengganu', { label: 'MPP3' }),
]

export const PERNIAGAAN_2026_LOADERS = {
  'perniagaan-johor-2026': { 'paper-1': () => import('./perniagaan-johor-2026.paper1.json') },
  'perniagaan-kedah-2026': { 'paper-1': () => import('./perniagaan-kedah-2026.paper1.json') },
  'perniagaan-kelantan-2026': { 'paper-1': () => import('./perniagaan-kelantan-2026.paper1.json') },
  'perniagaan-kuala-lumpur-2026': { 'paper-1': () => import('./perniagaan-kuala-lumpur-2026.paper1.json') },
  'perniagaan-melaka-2026': { 'paper-1': () => import('./perniagaan-melaka-2026.paper1.json') },
  'perniagaan-negeri-sembilan-2026': { 'paper-1': () => import('./perniagaan-negeri-sembilan-2026.paper1.json') },
  'perniagaan-pahang-2026': { 'paper-1': () => import('./perniagaan-pahang-2026.paper1.json') },
  'perniagaan-perak-2026': { 'paper-1': () => import('./perniagaan-perak-2026.paper1.json') },
  'perniagaan-perlis-2026': { 'paper-1': () => import('./perniagaan-perlis-2026.paper1.json') },
  'perniagaan-pulau-pinang-2026': { 'paper-1': () => import('./perniagaan-pulau-pinang-2026.paper1.json') },
  'perniagaan-sabah-tuaran-2026': { 'paper-1': () => import('./perniagaan-sabah-tuaran-2026.paper1.json') },
  'perniagaan-sarawak-betong-2026': { 'paper-1': () => import('./perniagaan-sarawak-betong-2026.paper1.json') },
  'perniagaan-selangor-set-1-2026': { 'paper-1': () => import('./perniagaan-selangor-set-1-2026.paper1.json') },
  'perniagaan-terengganu-2026': { 'paper-1': () => import('./perniagaan-terengganu-2026.paper1.json') },
}
