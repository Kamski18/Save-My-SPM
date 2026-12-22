// The 2026 Science (Sains) trial Paper 1 sets. Every set is the same shape
// (40 multiple-choice questions), so each entry is built from its id slug,
// state and label.

function sainsTrial(slug, state, { district, place, label, source, count = 40, bilingual = true, gap } = {}) {
  const name = [place || district || state, label].filter(Boolean).join(' ')
  const kind = bilingual ? 'bilingual multiple-choice questions' : 'multiple-choice questions (in Malay only)'
  const trial = {
    id: `sains-${slug}-2026`,
    subject: 'Sains',
    subjectSlug: 'sains',
    code: '1511',
    year: 2026,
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

export const SAINS_2026_TRIALS = [
  sainsTrial('kedah', 'Kedah', { source: '2026 Kedah Sains K1' }),
  sainsTrial('kelantan', 'Kelantan', { source: '2026 Kelantan Sains K1' }),
  sainsTrial('melaka', 'Melaka', { source: '2026 Melaka Sains K1' }),
  sainsTrial('negeri-sembilan', 'Negeri Sembilan', { source: '2026 Negeri Sembilan Sains K1' }),
  sainsTrial('pahang', 'Pahang', { source: '2026 Pahang Sains K1' }),
  sainsTrial('perak-set-1', 'Perak', { label: 'Set 1', source: '2026 Perak Sains K1 (Set 1)', gap: 'The official answer scheme accepts both A and D for Question 40; this site marks A as correct.' }),
  sainsTrial('pulau-pinang', 'Pulau Pinang', { source: '2026 Pulau Pinang Sains K1', gap: 'The official answer scheme accepts both A and D for Question 32; this site marks A as correct.' }),
  sainsTrial('putrajaya', 'Putrajaya', { source: '2026 Putrajaya Sains K1' }),
  sainsTrial('sarawak', 'Sarawak', { source: '2026 Sarawak Sains K1' }),
  sainsTrial('sbp', null, { place: 'SBP', source: '2026 SBP Sains K1' }),
  sainsTrial('selangor-set-1', 'Selangor', { label: 'Set 1', source: '2026 Selangor Sains K1 (Set 1)', count: 39, gap: 'Question 8 is missing from the source scan (a page was skipped), so it is left out.' }),
  sainsTrial('terengganu', 'Terengganu', { label: 'MPP3', source: '2026 Terengganu Sains K1 (MPP3)', bilingual: false, gap: 'The official answer scheme accepts both B and D for Question 17 and lists Question 36 as a bonus; this site marks B and D respectively.' }),
]

export const SAINS_2026_LOADERS = {
  'sains-kedah-2026': { 'paper-1': () => import('./sains-kedah-2026.paper1.json') },
  'sains-kelantan-2026': { 'paper-1': () => import('./sains-kelantan-2026.paper1.json') },
  'sains-melaka-2026': { 'paper-1': () => import('./sains-melaka-2026.paper1.json') },
  'sains-negeri-sembilan-2026': { 'paper-1': () => import('./sains-negeri-sembilan-2026.paper1.json') },
  'sains-pahang-2026': { 'paper-1': () => import('./sains-pahang-2026.paper1.json') },
  'sains-perak-set-1-2026': { 'paper-1': () => import('./sains-perak-set-1-2026.paper1.json') },
  'sains-pulau-pinang-2026': { 'paper-1': () => import('./sains-pulau-pinang-2026.paper1.json') },
  'sains-putrajaya-2026': { 'paper-1': () => import('./sains-putrajaya-2026.paper1.json') },
  'sains-sarawak-2026': { 'paper-1': () => import('./sains-sarawak-2026.paper1.json') },
  'sains-sbp-2026': { 'paper-1': () => import('./sains-sbp-2026.paper1.json') },
  'sains-selangor-set-1-2026': { 'paper-1': () => import('./sains-selangor-set-1-2026.paper1.json') },
  'sains-terengganu-2026': { 'paper-1': () => import('./sains-terengganu-2026.paper1.json') },
}
