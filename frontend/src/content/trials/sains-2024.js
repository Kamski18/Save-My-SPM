// The 2024 Science (Sains) trial Paper 1 sets. Every set is the same shape
// (40 multiple-choice questions), so each entry is built from its id slug,
// state and label.

function sainsTrial(slug, state, { district, place, label, source, count = 40, bilingual = true, gap } = {}) {
  const name = [place || district || state, label].filter(Boolean).join(' ')
  const kind = bilingual ? 'bilingual multiple-choice questions' : 'multiple-choice questions (in Malay only)'
  const trial = {
    id: `sains-${slug}-2024`,
    subject: 'Sains',
    subjectSlug: 'sains',
    code: '1511',
    year: 2024,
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

export const SAINS_2024_TRIALS = [
  sainsTrial('kedah', 'Kedah', { source: '2024 Kedah Sains K1' }),
  sainsTrial('kelantan', 'Kelantan', { source: '2024 Kelantan Sains K1' }),
  sainsTrial('kelantan-yik', 'Kelantan', { label: 'YIK', source: '2024 YIK Sains K1', gap: 'The official answer scheme gives B (8) for Question 17, but carbon-X has 6 protons and 6 neutrons, so its nucleon number is 12; this site marks D.' }),
  sainsTrial('melaka', 'Melaka', { source: '2024 Melaka Sains K1', gap: 'Question 13 is the corrected question from the paper’s official erratum.' }),
  sainsTrial('negeri-sembilan', 'Negeri Sembilan', { source: '2024 Negeri Sembilan Sains K1' }),
  sainsTrial('pahang', 'Pahang', { source: '2024 Pahang Sains K1' }),
  sainsTrial('perak', 'Perak', { source: '2024 Perak Sains K1', gap: 'In Question 33 the paper misprints the general formula as CnH2n+n; it is shown here as CₙH₂ₙ₊₂.' }),
  sainsTrial('perlis', 'Perlis', { source: '2024 Perlis Sains K1', gap: 'In Question 35 the paper prints choices B and C identically.' }),
  sainsTrial('pulau-pinang-set-1', 'Pulau Pinang', { label: 'Set 1', source: '2024 Pulau Pinang Sains K1 Set 1' }),
  sainsTrial('pulau-pinang-set-2', 'Pulau Pinang', { label: 'Set 2', source: '2024 Pulau Pinang Sains K1 Set 2', gap: 'In Question 11 the paper prints choices A and B identically.' }),
  sainsTrial('sbp', null, { place: 'SBP', source: '2024 SBP Sains K1' }),
  sainsTrial('selangor', 'Selangor', { source: '2024 Selangor Sains K1' }),
  sainsTrial('smka', null, { place: 'SMKA', source: '2024 SMKA Sains K1', gap: 'In Question 13 the paper prints choices B and D identically.' }),
]

export const SAINS_2024_LOADERS = {
  'sains-kedah-2024': { 'paper-1': () => import('./sains-kedah-2024.paper1.json') },
  'sains-kelantan-2024': { 'paper-1': () => import('./sains-kelantan-2024.paper1.json') },
  'sains-kelantan-yik-2024': { 'paper-1': () => import('./sains-kelantan-yik-2024.paper1.json') },
  'sains-melaka-2024': { 'paper-1': () => import('./sains-melaka-2024.paper1.json') },
  'sains-negeri-sembilan-2024': { 'paper-1': () => import('./sains-negeri-sembilan-2024.paper1.json') },
  'sains-pahang-2024': { 'paper-1': () => import('./sains-pahang-2024.paper1.json') },
  'sains-perak-2024': { 'paper-1': () => import('./sains-perak-2024.paper1.json') },
  'sains-perlis-2024': { 'paper-1': () => import('./sains-perlis-2024.paper1.json') },
  'sains-pulau-pinang-set-1-2024': { 'paper-1': () => import('./sains-pulau-pinang-set-1-2024.paper1.json') },
  'sains-pulau-pinang-set-2-2024': { 'paper-1': () => import('./sains-pulau-pinang-set-2-2024.paper1.json') },
  'sains-sbp-2024': { 'paper-1': () => import('./sains-sbp-2024.paper1.json') },
  'sains-selangor-2024': { 'paper-1': () => import('./sains-selangor-2024.paper1.json') },
  'sains-smka-2024': { 'paper-1': () => import('./sains-smka-2024.paper1.json') },
}
