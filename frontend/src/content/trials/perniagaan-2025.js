// The 2025 Business (Perniagaan) trial Paper 1 sets. Every set is the same
// shape (40 multiple-choice questions, in Malay only), so each entry is built
// from its id slug, state and label.

function niagaTrial(slug, state, { district, label, source, note } = {}) {
  const name = [state, district, label].filter(Boolean).join(' ')
  return {
    id: `perniagaan-${slug}-2025`,
    subject: 'Perniagaan',
    subjectSlug: 'perniagaan',
    code: '3766',
    year: 2025,
    state,
    ...(district ? { district } : {}),
    language: 'bm',
    source: source || `2025 ${name} Perniagaan K1`,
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

export const PERNIAGAAN_2025_TRIALS = [
  niagaTrial('johor-muar', 'Johor', { district: 'Muar' }),
  niagaTrial('kedah', 'Kedah', { note: 'The official answer scheme gives B for Question 11 and B (Komisen) for Question 22, which are open to question; this site follows the scheme.' }),
  niagaTrial('kelantan', 'Kelantan', { note: 'Question 22 prints no question line under the box. The official answer scheme gives B for Question 15, which is open to question; this site follows the scheme.' }),
  niagaTrial('kuala-lumpur', 'Kuala Lumpur'),
  niagaTrial('melaka', 'Melaka', { note: 'The official answer scheme gives D for Question 8 and B for Question 11, which are open to question; this site follows the scheme.' }),
  niagaTrial('negeri-sembilan', 'Negeri Sembilan', { note: 'The official answer scheme gives C (1990-an) for Question 6, although import substitution is usually dated to the 1960s; this site follows the scheme.' }),
  niagaTrial('pahang', 'Pahang', { note: 'The official answer scheme gives C for Question 29, although profit per ringgit of sales is a margin ratio; this site follows the scheme.' }),
  niagaTrial('perak', 'Perak', { note: 'The official answer scheme gives C for Question 1, which is open to question; this site follows the scheme.' }),
  niagaTrial('perlis', 'Perlis'),
  niagaTrial('pulau-pinang', 'Pulau Pinang', { note: 'The official answer scheme gives C for Question 3, a small-firm advantage, although the firm described is large; this site follows the scheme.' }),
  niagaTrial('sabah', 'Sabah', { note: 'In Question 23 the paper prints option B as “I dan IB”; it is shown here as I dan IV. The official answer scheme gives B for Question 33 and A for Question 34, which are open to question; this site follows the scheme.' }),
  niagaTrial('selangor', 'Selangor', { note: 'The official answer scheme gives D for Question 12 and B for Question 35, which are open to question; this site follows the scheme.' }),
  niagaTrial('terengganu', 'Terengganu', { label: 'MPP3', note: 'Question 11 asks “Apakah X?” but the paper shows no X. The official answer scheme gives D for Question 14 and A for Question 26, which are open to question; this site follows the scheme.' }),
]

export const PERNIAGAAN_2025_LOADERS = {
  'perniagaan-johor-muar-2025': { 'paper-1': () => import('./perniagaan-johor-muar-2025.paper1.json') },
  'perniagaan-kedah-2025': { 'paper-1': () => import('./perniagaan-kedah-2025.paper1.json') },
  'perniagaan-kelantan-2025': { 'paper-1': () => import('./perniagaan-kelantan-2025.paper1.json') },
  'perniagaan-kuala-lumpur-2025': { 'paper-1': () => import('./perniagaan-kuala-lumpur-2025.paper1.json') },
  'perniagaan-melaka-2025': { 'paper-1': () => import('./perniagaan-melaka-2025.paper1.json') },
  'perniagaan-negeri-sembilan-2025': { 'paper-1': () => import('./perniagaan-negeri-sembilan-2025.paper1.json') },
  'perniagaan-pahang-2025': { 'paper-1': () => import('./perniagaan-pahang-2025.paper1.json') },
  'perniagaan-perak-2025': { 'paper-1': () => import('./perniagaan-perak-2025.paper1.json') },
  'perniagaan-perlis-2025': { 'paper-1': () => import('./perniagaan-perlis-2025.paper1.json') },
  'perniagaan-pulau-pinang-2025': { 'paper-1': () => import('./perniagaan-pulau-pinang-2025.paper1.json') },
  'perniagaan-sabah-2025': { 'paper-1': () => import('./perniagaan-sabah-2025.paper1.json') },
  'perniagaan-selangor-2025': { 'paper-1': () => import('./perniagaan-selangor-2025.paper1.json') },
  'perniagaan-terengganu-2025': { 'paper-1': () => import('./perniagaan-terengganu-2025.paper1.json') },
}
