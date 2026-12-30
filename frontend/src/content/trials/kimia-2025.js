// The 2025 Chemistry (Kimia) trial Paper 1 sets. Each set is built from its id
// slug and where the paper comes from.

// A place, when given, is what the paper lists show, for sets that come from a
// school network (SBP, MRSM, SMKA) rather than a state.
function kimiaTrial(slug, state, { place, label, note, count = 40 } = {}) {
  const name = [place || state, label].filter(Boolean).join(' ')
  const trial = {
    id: `kimia-${slug}-2025`,
    subject: 'Kimia',
    subjectSlug: 'chemistry',
    code: '4541',
    year: 2025,
    language: 'bm',
    source: `2025 ${name} Kimia K1`,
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

export const KIMIA_2025_TRIALS = [
  kimiaTrial('johor-set-2', 'Johor', {
    place: 'Johor Set 2',
    note: 'In Question 9 hydrogen goes from +1 to 0, so this site marks C (the official scheme gives D). In Question 33 statements I, III and IV are all true; this site follows the scheme (B). In Question 29 silicone rubber could also fit the picture; this site follows the scheme (A).',
  }),
  kimiaTrial('kedah', 'Kedah', {
    count: 37,
    note: 'Questions 10, 15 and 21 print only three options in the source, so they are left out.',
  }),
  kimiaTrial('kelantan', 'Kelantan', {
    note: 'In Question 14 the scheme’s answer (A) has the opposite sign to the energy profile, and in Question 27 zinc with nitric acid does not normally give hydrogen; this site follows the scheme in both. In Question 35 option C’s Malay says silver chloride but the English says silver nitrate; silver nitrate is shown.',
  }),
  kimiaTrial('kuala-lumpur', 'Kuala Lumpur', {
    count: 39,
    note: 'Question 13 prints only three options, so it is left out. In Question 32 the diagram labels both electrodes Gas X; this site follows the scheme (A: X is chlorine).',
  }),
  kimiaTrial('melaka', 'Melaka', {
    note: 'In Question 36 a precipitate that dissolves in excess ammonia points to zinc sulphate, so this site marks C (the official scheme gives A).',
  }),
  kimiaTrial('mrsm', null, {
    place: 'MRSM',
    count: 39,
    note: 'Question 24 prints only three options, so it is left out. Questions 18 and 28 are doubtful (atomic size of P and T, and the energy of MgCO₃ precipitation); this site follows the scheme.',
  }),
  kimiaTrial('negeri-sembilan', 'Negeri Sembilan', {
    count: 39,
    note: 'Question 11 prints only three options, so it is left out.',
  }),
  kimiaTrial('pahang-set-1', 'Pahang', {
    place: 'Pahang Set 1',
    count: 36,
    note: 'Questions 3, 17, 19 and 29 print only three options, so they are left out. In Question 5 a strong alkali shows yellow in methyl orange, so this site marks D (the scheme’s A describes an acid). In Question 33 the text says magnesium but the equation uses zinc; the answer only needs ΔH, so it follows the scheme (C). Question 12 follows the scheme (A).',
  }),
  kimiaTrial('pahang-set-2', 'Pahang', {
    place: 'Pahang Set 2',
    count: 38,
    note: 'Questions 5 and 17 print only three options, so they are left out. In Question 33 the fourth option is printed as a second B; 50 cm³ in 20 s is 2.50 cm³ s⁻¹, so this site marks it (D) where the scheme gives 0.80. In Question 35 32 g of CuSO₄ makes 0.4 mol dm⁻³ in 500 cm³, so this site marks C (the scheme gives D). In Question 40 the stem and graph disagree; this site follows the scheme (D).',
  }),
  kimiaTrial('perak', 'Perak', {
    count: 39,
    note: 'Question 16 prints only three options, so it is left out. Question 10 is doubtful (option A swaps glass fibre and fibre glass); this site follows the scheme (B).',
  }),
  kimiaTrial('perlis', 'Perlis', {
    note: 'Question 4 follows the scheme (A). In Question 38 the scheme’s answer (D) uses 482 kJ per mole of hydrogen, but the equation gives 482 kJ per 2 mol; this site follows the scheme.',
  }),
  kimiaTrial('sbp', null, {
    place: 'SBP',
    note: 'Questions 4, 14 and 28 are doubtful (more than one option can fit); this site follows the scheme. In Question 30 option D’s English and Malay differ; the Malay meaning is shown.',
  }),
  kimiaTrial('selangor', 'Selangor', {
    note: 'In Question 16 the printed “completely” is corrected by hand to “partially”, which is shown. In Question 20 a water molecule can form up to four hydrogen bonds (D), in Question 21 X (neon) has the noble gas arrangement (B), and in Question 32 the rate works out to 1.17 cm³ s⁻¹ (C); this site marks those where the scheme gives B, C and A. Question 29 follows the scheme (A).',
  }),
  kimiaTrial('smka', null, {
    place: 'SMKA',
    count: 39,
    note: 'Question 27 prints only three options, so it is left out. In Question 4 the English stem asks the opposite of the Malay; the Malay wording is shown.',
  }),
  kimiaTrial('terengganu', 'Terengganu', {
    label: 'MPP3',
    count: 39,
    note: 'Question 24 prints only three options, so it is left out. In Question 19 option B is also true; this site follows the scheme (C).',
  }),
]

export const KIMIA_2025_LOADERS = {
  'kimia-johor-set-2-2025': { 'paper-1': () => import('./kimia-johor-set-2-2025.paper1.json') },
  'kimia-kedah-2025': { 'paper-1': () => import('./kimia-kedah-2025.paper1.json') },
  'kimia-kelantan-2025': { 'paper-1': () => import('./kimia-kelantan-2025.paper1.json') },
  'kimia-kuala-lumpur-2025': { 'paper-1': () => import('./kimia-kuala-lumpur-2025.paper1.json') },
  'kimia-melaka-2025': { 'paper-1': () => import('./kimia-melaka-2025.paper1.json') },
  'kimia-mrsm-2025': { 'paper-1': () => import('./kimia-mrsm-2025.paper1.json') },
  'kimia-negeri-sembilan-2025': { 'paper-1': () => import('./kimia-negeri-sembilan-2025.paper1.json') },
  'kimia-pahang-set-1-2025': { 'paper-1': () => import('./kimia-pahang-set-1-2025.paper1.json') },
  'kimia-pahang-set-2-2025': { 'paper-1': () => import('./kimia-pahang-set-2-2025.paper1.json') },
  'kimia-perak-2025': { 'paper-1': () => import('./kimia-perak-2025.paper1.json') },
  'kimia-perlis-2025': { 'paper-1': () => import('./kimia-perlis-2025.paper1.json') },
  'kimia-sbp-2025': { 'paper-1': () => import('./kimia-sbp-2025.paper1.json') },
  'kimia-selangor-2025': { 'paper-1': () => import('./kimia-selangor-2025.paper1.json') },
  'kimia-smka-2025': { 'paper-1': () => import('./kimia-smka-2025.paper1.json') },
  'kimia-terengganu-2025': { 'paper-1': () => import('./kimia-terengganu-2025.paper1.json') },
}
