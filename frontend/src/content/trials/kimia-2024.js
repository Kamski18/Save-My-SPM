// The 2024 Chemistry (Kimia) trial Paper 1 sets. Each set is built from its id
// slug and where the paper comes from.

// A place, when given, is what the paper lists show, for sets that come from a
// school network (SBP, MRSM, SMKA) rather than a state.
function kimiaTrial(slug, state, { place, label, note, count = 40 } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `kimia-${slug}-2024`,
    subject: 'Kimia',
    subjectSlug: 'chemistry',
    code: '4541',
    year: 2024,
    language: 'bm',
    source: `2024 ${name} Kimia K1`,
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

export const KIMIA_2024_TRIALS = [
  kimiaTrial('johor-batu-pahat', 'Johor', {
    place: 'Johor Batu Pahat',
    count: 39,
    note: 'Question 2 prints only three options, so it is left out.',
  }),
  kimiaTrial('johor-mpsm', 'Johor', {
    place: 'Johor MPSM',
    count: 39,
    note: 'Question 21 prints only three options, so it is left out. Question 12 is doubtful (none of the ingredient lists is clearly borosilicate glass); this site follows the scheme (A).',
  }),
  kimiaTrial('johor-muar', 'Johor', {
    place: 'Johor Muar',
    count: 38,
    note: 'Questions 8 and 34 print only three options, so they are left out.',
  }),
  kimiaTrial('johor-pasir-gudang-set-1', 'Johor', {
    place: 'Johor Pasir Gudang',
    label: 'Set 1',
    count: 39,
    note: 'Question 4 prints only three options, so it is left out. In Question 30 the English gives 80.0% where the Malay gives 20.0%, and in Question 36 the English says 20 cm³ where the Malay and diagram say 25 cm³; the Malay values are shown. Question 32 follows the scheme (D).',
  }),
  kimiaTrial('johor-pasir-gudang-set-2', 'Johor', {
    place: 'Johor Pasir Gudang',
    label: 'Set 2',
    note: 'In Question 16 ammonia delays latex coagulation, so this site marks C (the official scheme gives B). In Question 40 carbon electrodes in dilute sodium chloride give colourless gas at both electrodes, so this site marks B (the official scheme gives A). In Questions 9, 30 and 40 the English and Malay differ; the Malay is shown. Question 38 follows the scheme (B).',
  }),
  kimiaTrial('johor-pontian', 'Johor', {
    place: 'Johor Pontian',
    note: 'In Question 37 the highest temperature is 27.0 + 5.0 = 32.0 °C, so this site marks C (the official scheme gives A). In Question 4 the English says “can conduct” where the Malay says it cannot, and in Question 8 the Malay prints 14% where the English gives 74%; the correct values are shown. Question 33 follows the scheme (D).',
  }),
  kimiaTrial('kedah', 'Kedah', {
    count: 36,
    note: 'Questions 2, 5, 8 and 23 print only three options, so they are left out. In Question 40 the answer columns are relabelled to match the stem.',
  }),
  kimiaTrial('kelantan', 'Kelantan', {
    count: 34,
    note: 'Questions 3, 4, 15, 22, 28 and 38 print only three options, so they are left out. In Question 19 CO and H₂S are the reducing agents, so this site marks C (the official scheme gives A). In Question 30 the scheme’s erratum accepts A or C; this site marks A. In Question 9 the stem is corrected to match the equation (unsaturated to saturated fat). Question 40 follows the scheme (B).',
  }),
  kimiaTrial('melaka', 'Melaka', {
    note: 'Questions 4 and 35 are doubtful; this site follows the scheme. Question 35 option A is shown as printed (Zn on both sides).',
  }),
  kimiaTrial('mrsm', null, {
    place: 'MRSM',
  }),
  kimiaTrial('negeri-sembilan', 'Negeri Sembilan', {
    note: 'Question 38 is doubtful (the energy diagram is per 2 mol of AgCl); this site follows the scheme (C).',
  }),
  kimiaTrial('pahang', 'Pahang', {
    label: 'MPSM',
    count: 35,
    note: 'Questions 18, 23, 25, 28 and 39 print only three options, so they are left out. In Question 30 the paper prints C = 1; C = 12 is shown, as the scheme’s answer needs. In Question 36 the English gives 20.0 cm³ of 0.1 mol dm⁻³ silver nitrate; the Malay values (25.0 cm³, 0.8 mol dm⁻³), which match the scheme, are shown.',
  }),
  kimiaTrial('perak', 'Perak', {
    count: 37,
    note: 'Questions 1, 10 and 14 print only three options, so they are left out.',
  }),
  kimiaTrial('perlis', 'Perlis', {
    count: 39,
    note: 'Question 4 prints only three options, so it is left out. In Question 27 the temperature rises more with metal Y, so this site marks D (the official scheme gives C).',
  }),
  kimiaTrial('putrajaya', 'Putrajaya', {
    count: 38,
    note: 'Questions 2 and 23 print only three options, so they are left out.',
  }),
  kimiaTrial('sbp', null, {
    place: 'SBP',
    count: 39,
    note: 'Question 16 prints only three options, so it is left out.',
  }),
  kimiaTrial('selangor-set-2', 'Selangor', {
    label: 'Set 2',
    count: 38,
    note: 'Questions 13 and 19 print only three options, so they are left out. In Question 24 the bond between potassium atoms is metallic, not covalent, so this site marks C (the official scheme gives D). Question 32 follows the scheme (A).',
  }),
  kimiaTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
    note: 'Questions 35 and 39 work out slightly different from the printed options; this site follows the scheme (D and B).',
  }),
]

export const KIMIA_2024_LOADERS = {
  'kimia-johor-batu-pahat-2024': { 'paper-1': () => import('./kimia-johor-batu-pahat-2024.paper1.json') },
  'kimia-johor-mpsm-2024': { 'paper-1': () => import('./kimia-johor-mpsm-2024.paper1.json') },
  'kimia-johor-muar-2024': { 'paper-1': () => import('./kimia-johor-muar-2024.paper1.json') },
  'kimia-johor-pasir-gudang-set-1-2024': { 'paper-1': () => import('./kimia-johor-pasir-gudang-set-1-2024.paper1.json') },
  'kimia-johor-pasir-gudang-set-2-2024': { 'paper-1': () => import('./kimia-johor-pasir-gudang-set-2-2024.paper1.json') },
  'kimia-johor-pontian-2024': { 'paper-1': () => import('./kimia-johor-pontian-2024.paper1.json') },
  'kimia-kedah-2024': { 'paper-1': () => import('./kimia-kedah-2024.paper1.json') },
  'kimia-kelantan-2024': { 'paper-1': () => import('./kimia-kelantan-2024.paper1.json') },
  'kimia-melaka-2024': { 'paper-1': () => import('./kimia-melaka-2024.paper1.json') },
  'kimia-mrsm-2024': { 'paper-1': () => import('./kimia-mrsm-2024.paper1.json') },
  'kimia-negeri-sembilan-2024': { 'paper-1': () => import('./kimia-negeri-sembilan-2024.paper1.json') },
  'kimia-pahang-2024': { 'paper-1': () => import('./kimia-pahang-2024.paper1.json') },
  'kimia-perak-2024': { 'paper-1': () => import('./kimia-perak-2024.paper1.json') },
  'kimia-perlis-2024': { 'paper-1': () => import('./kimia-perlis-2024.paper1.json') },
  'kimia-putrajaya-2024': { 'paper-1': () => import('./kimia-putrajaya-2024.paper1.json') },
  'kimia-sbp-2024': { 'paper-1': () => import('./kimia-sbp-2024.paper1.json') },
  'kimia-selangor-set-2-2024': { 'paper-1': () => import('./kimia-selangor-set-2-2024.paper1.json') },
  'kimia-terengganu-2024': { 'paper-1': () => import('./kimia-terengganu-2024.paper1.json') },
}
