// The 2025 Science (Sains) trial Paper 1 sets. Every set is the same shape
// (40 multiple-choice questions), so each entry is built from its id slug,
// state and label.

function sainsTrial(slug, state, { district, place, label, source, count = 40, bilingual = true, gap } = {}) {
  const name = [place || district || state, label].filter(Boolean).join(' ')
  const kind = bilingual ? 'bilingual multiple-choice questions' : 'multiple-choice questions (in Malay only)'
  const trial = {
    id: `sains-${slug}-2025`,
    subject: 'Sains',
    subjectSlug: 'sains',
    code: '1511',
    year: 2025,
    language: 'bm',
    source,
    blurb: `The full ${name} Science trial, Paper 1: ${count === 40 ? 'forty' : count} ${kind} with the paper’s own diagrams, marked at the end.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1511/1',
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
  if (state) trial.state = state
  if (place) trial.place = place
  if (district) trial.district = district
  return trial
}

export const SAINS_2025_TRIALS = [
  sainsTrial('johor', 'Johor', { source: '2025 Johor Sains K1' }),
  sainsTrial('kedah', 'Kedah', { source: '2025 Kedah Sains K1' }),
  sainsTrial('kelantan', 'Kelantan', { source: '2025 Kelantan Sains K1' }),
  sainsTrial('kelantan-yik', 'Kelantan', { label: 'YIK', source: '2025 YIK Sains K1' }),
  sainsTrial('kuala-lumpur', 'Kuala Lumpur', { source: '2025 Kuala Lumpur Sains K1', count: 39, gap: 'The official answer scheme lists Question 9 as a bonus (none of its choices is a recessive trait), so it is left out.' }),
  sainsTrial('melaka', 'Melaka', { source: '2025 Melaka Sains K1' }),
  sainsTrial('negeri-sembilan', 'Negeri Sembilan', { source: '2025 Negeri Sembilan Sains K1' }),
  sainsTrial('pahang', 'Pahang', { source: '2025 Pahang Sains K1' }),
  sainsTrial('perak', 'Perak', { source: '2025 Perak Sains K1' }),
  sainsTrial('pulau-pinang', 'Pulau Pinang', { source: '2025 Pulau Pinang Sains K1', gap: 'In Question 18 the source prints the letter D on two of the four pictures, so the choices are written out as words here.' }),
  sainsTrial('putrajaya', 'Putrajaya', { source: '2025 Putrajaya Sains K1' }),
  sainsTrial('selangor', 'Selangor', { source: '2025 Selangor Sains K1' }),
  sainsTrial('smka', null, { place: 'SMKA', source: '2025 SMKA Sains K1', gap: 'In Question 32 the more concentrated acid with marble powder (R and T) reacts fastest, so this site marks A (the official scheme gives D). In Question 29 the option table heads its columns P then Q; they are shown here as Q then P, which matches the diagram and the scheme (C).' }),
  sainsTrial('terengganu', 'Terengganu', { label: 'MPP3', source: '2025 Terengganu Sains K1 (MPP3)', bilingual: false, gap: 'The official answer scheme gives A for Question 37, but tube Q sits over the narrow part of the pipe, so its water level is the lowest; this site marks B.' }),
]

export const SAINS_2025_LOADERS = {
  'sains-johor-2025': { 'paper-1': () => import('./sains-johor-2025.paper1.json') },
  'sains-kedah-2025': { 'paper-1': () => import('./sains-kedah-2025.paper1.json') },
  'sains-kelantan-2025': { 'paper-1': () => import('./sains-kelantan-2025.paper1.json') },
  'sains-kelantan-yik-2025': { 'paper-1': () => import('./sains-kelantan-yik-2025.paper1.json') },
  'sains-kuala-lumpur-2025': { 'paper-1': () => import('./sains-kuala-lumpur-2025.paper1.json') },
  'sains-melaka-2025': { 'paper-1': () => import('./sains-melaka-2025.paper1.json') },
  'sains-negeri-sembilan-2025': { 'paper-1': () => import('./sains-negeri-sembilan-2025.paper1.json') },
  'sains-pahang-2025': { 'paper-1': () => import('./sains-pahang-2025.paper1.json') },
  'sains-perak-2025': { 'paper-1': () => import('./sains-perak-2025.paper1.json') },
  'sains-pulau-pinang-2025': { 'paper-1': () => import('./sains-pulau-pinang-2025.paper1.json') },
  'sains-putrajaya-2025': { 'paper-1': () => import('./sains-putrajaya-2025.paper1.json') },
  'sains-smka-2025': { 'paper-1': () => import('./sains-smka-2025.paper1.json') },
  'sains-selangor-2025': { 'paper-1': () => import('./sains-selangor-2025.paper1.json') },
  'sains-terengganu-2025': { 'paper-1': () => import('./sains-terengganu-2025.paper1.json') },
}
