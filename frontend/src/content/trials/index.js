// Trial papers are a small, curated set: one JSON file per paper, loaded only
// when a student opens that paper. The index stays tiny so the catalogue and
// landing chunks do not carry a full trial.
export const TRIALS = [
  {
    id: 'sejarah-batu-pahat-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Johor',
    district: 'Batu Pahat',
    language: 'bm',
    source: '2026 Johor Batu Pahat Sejarah K1 & K2',
    blurb:
      'The full Batu Pahat trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1249/1',
        kind: 'mcq',
        duration: '1 hour',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
      {
        id: 'paper-2',
        name: 'Paper 2',
        code: '1249/2',
        kind: 'cloze',
        duration: '2 hours 30 minutes',
        marks: 100,
        count: 15,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
]

export function getTrial(id) {
  return TRIALS.find((trial) => trial.id === id) || null
}

export function getTrialPaper(trialId, paperId) {
  const trial = getTrial(trialId)
  return trial?.papers.find((paper) => paper.id === paperId) || null
}

const LOADERS = {
  'sejarah-batu-pahat-2026': {
    'paper-1': () => import('./sejarah-batu-pahat-2026.paper1.json'),
    'paper-2': () => import('./sejarah-batu-pahat-2026.paper2.json'),
  },
}

export function loadTrialPaper(trialId, paperId) {
  const loader = LOADERS[trialId]?.[paperId]
  if (!loader) return Promise.reject(new Error('Unknown trial paper'))
  return loader().then((module) => module.default)
}
