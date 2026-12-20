// The 2026 Chemistry (Kimia) trial Paper 1 sets. Every set is the same shape
// (40 bilingual multiple-choice questions), so each entry is built from its
// id slug, state and label.

function kimiaTrial(slug, state, { district, label, source, count = 40, gap } = {}) {
  const name = [district || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `kimia-${slug}-2026`,
    subject: 'Kimia',
    subjectSlug: 'chemistry',
    code: '4541',
    year: 2026,
    state,
    language: 'bm',
    source,
    blurb: `The full ${name} Chemistry trial, Paper 1: ${count === 40 ? 'forty' : count} bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4541/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: count,
        count,
        description: `${count} multiple-choice questions`,
        note: gap
          ? `Answer all questions. Answers are marked at the end, like the real paper. ${gap}`
          : 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  }
  if (district) trial.district = district
  return trial
}

export const KIMIA_2026_TRIALS = [
  kimiaTrial('johor-batu-pahat', 'Johor', { district: 'Batu Pahat', source: '2026 Johor Batu Pahat Kimia K1' }),
  kimiaTrial('kedah', 'Kedah', { source: '2026 Kedah Kimia K1' }),
  kimiaTrial('kelantan', 'Kelantan', { source: '2026 Kelantan Kimia K1' }),
  kimiaTrial('melaka', 'Melaka', { source: '2026 Melaka Kimia K1' }),
  kimiaTrial('negeri-sembilan', 'Negeri Sembilan', { source: '2026 Negeri Sembilan Kimia K1', count: 39, gap: 'Question 36 is missing from the source scan, so it is left out.' }),
  kimiaTrial('pahang', 'Pahang', { source: '2026 Pahang Kimia K1' }),
  kimiaTrial('perak', 'Perak', { source: '2026 Perak Kimia K1 (Set 1)' }),
  kimiaTrial('perlis', 'Perlis', { source: '2026 Perlis Kimia K1', gap: 'The official answer scheme accepts both A and C for Question 16; this site marks A as correct.' }),
  kimiaTrial('sarawak', 'Sarawak', { source: '2026 Sarawak Kimia K1' }),
  kimiaTrial('selangor-set-1', 'Selangor', { label: 'Set 1', source: '2026 Selangor Kimia K1 (Set 1)' }),
  kimiaTrial('selangor-set-2', 'Selangor', { label: 'Set 2', source: '2026 Selangor Kimia K1 (Set 2)', gap: 'Part of options C and D in Question 39 is blanked out in the source scan; their wording here is pieced together from the visible text.' }),
  kimiaTrial('terengganu-mpp3', 'Terengganu', { label: 'MPP3', source: '2026 Terengganu Kimia K1 (MPP3)' }),
]

export const KIMIA_2026_LOADERS = {
  'kimia-johor-batu-pahat-2026': { 'paper-1': () => import('./kimia-johor-batu-pahat-2026.paper1.json') },
  'kimia-kedah-2026': { 'paper-1': () => import('./kimia-kedah-2026.paper1.json') },
  'kimia-kelantan-2026': { 'paper-1': () => import('./kimia-kelantan-2026.paper1.json') },
  'kimia-melaka-2026': { 'paper-1': () => import('./kimia-melaka-2026.paper1.json') },
  'kimia-negeri-sembilan-2026': { 'paper-1': () => import('./kimia-negeri-sembilan-2026.paper1.json') },
  'kimia-pahang-2026': { 'paper-1': () => import('./kimia-pahang-2026.paper1.json') },
  'kimia-perak-2026': { 'paper-1': () => import('./kimia-perak-2026.paper1.json') },
  'kimia-perlis-2026': { 'paper-1': () => import('./kimia-perlis-2026.paper1.json') },
  'kimia-sarawak-2026': { 'paper-1': () => import('./kimia-sarawak-2026.paper1.json') },
  'kimia-selangor-set-1-2026': { 'paper-1': () => import('./kimia-selangor-set-1-2026.paper1.json') },
  'kimia-selangor-set-2-2026': { 'paper-1': () => import('./kimia-selangor-set-2-2026.paper1.json') },
  'kimia-terengganu-mpp3-2026': { 'paper-1': () => import('./kimia-terengganu-mpp3-2026.paper1.json') },
}
