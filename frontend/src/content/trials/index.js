// Trial papers are a small, curated set: one JSON file per paper, loaded only
// when a student opens that paper. The index stays tiny so the catalogue and
// landing chunks do not carry a full trial.

// Every Matematik set so far is the same paper — one 40-question Paper 1 —
// differing only in state, so build each from its id slug and place name.
function matematikTrial(slug, state) {
  return {
    id: `matematik-${slug}-2026`,
    subject: 'Matematik',
    subjectSlug: 'matematik',
    code: '1449',
    year: 2026,
    state,
    language: 'bm',
    source: `2026 ${state} Matematik K1`,
    blurb: `The full ${state} Maths trial, Paper 1: forty bilingual multiple-choice questions, marked at the end like the real paper.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1449/1',
        kind: 'mcq',
        duration: '1 hour 30 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  }
}

const MATEMATIK_2026 = [
  ['kedah', 'Kedah'],
  ['kelantan', 'Kelantan'],
  ['kl', 'Kuala Lumpur'],
  ['melaka', 'Melaka'],
  ['negeri-sembilan', 'Negeri Sembilan'],
  ['pahang', 'Pahang'],
]

import { BACKLOG_TRIALS, BACKLOG_LOADERS } from './backlog.js'
import { KIMIA_2026_TRIALS, KIMIA_2026_LOADERS } from './kimia-2026.js'
import { SAINS_2026_TRIALS, SAINS_2026_LOADERS } from './sains-2026.js'
import { SAINS_2025_TRIALS, SAINS_2025_LOADERS } from './sains-2025.js'
import { SAINS_2024_TRIALS, SAINS_2024_LOADERS } from './sains-2024.js'
import { PERAKAUNAN_2025_TRIALS, PERAKAUNAN_2025_LOADERS } from './prinsip-perakaunan-2025.js'
import { PERAKAUNAN_2024_TRIALS, PERAKAUNAN_2024_LOADERS } from './prinsip-perakaunan-2024.js'
import { PERNIAGAAN_2025_TRIALS, PERNIAGAAN_2025_LOADERS } from './perniagaan-2025.js'
import { PERNIAGAAN_2024_TRIALS, PERNIAGAAN_2024_LOADERS } from './perniagaan-2024.js'
import { MATEMATIK_2024_TRIALS, MATEMATIK_2024_LOADERS } from './matematik-2024.js'
import { MATEMATIK_2025_TRIALS, MATEMATIK_2025_LOADERS } from './matematik-2025.js'
import { PERAKAUNAN_2026_TRIALS, PERAKAUNAN_2026_LOADERS } from './prinsip-perakaunan-2026.js'
import { PERNIAGAAN_2026_TRIALS, PERNIAGAAN_2026_LOADERS } from './perniagaan-2026.js'
import { BAHASA_INGGERIS_2026_TRIALS, BAHASA_INGGERIS_2026_LOADERS } from './bahasa-inggeris-2026.js'
import { BAHASA_INGGERIS_2025_TRIALS, BAHASA_INGGERIS_2025_LOADERS } from './bahasa-inggeris-2025.js'
import { BAHASA_INGGERIS_2024_TRIALS, BAHASA_INGGERIS_2024_LOADERS } from './bahasa-inggeris-2024.js'
import { MATEMATIK_2026_TRIALS, MATEMATIK_2026_LOADERS } from './matematik-2026.js'
import { GEOGRAFI_2026_TRIALS, GEOGRAFI_2026_LOADERS } from './geografi-2026.js'
import { GEOGRAFI_2025_TRIALS, GEOGRAFI_2025_LOADERS } from './geografi-2025.js'
import { GEOGRAFI_2024_TRIALS, GEOGRAFI_2024_LOADERS } from './geografi-2024.js'
import { KIMIA_2025_TRIALS, KIMIA_2025_LOADERS } from './kimia-2025.js'
import { KIMIA_2024_TRIALS, KIMIA_2024_LOADERS } from './kimia-2024.js'
import { BAHASA_MELAYU_TRIALS, BAHASA_MELAYU_LOADERS } from './bahasa-melayu.js'

export const TRIALS = [
  ...MATEMATIK_2026.map(([slug, state]) => matematikTrial(slug, state)),
  {
    id: 'sains-batu-pahat-2022',
    subject: 'Sains',
    subjectSlug: 'sains',
    code: '1511',
    year: 2022,
    state: 'Johor',
    district: 'Batu Pahat',
    language: 'bm',
    source: '2022 Johor Batu Pahat Sains K1',
    blurb:
      'The full Batu Pahat Science trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams and picture options, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1511/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-kedah-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Kedah',
    language: 'bm',
    source: '2026 Kedah Fizik K1',
    blurb:
      'The full Kedah Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-kelantan-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Kelantan',
    language: 'bm',
    source: '2026 Kelantan Fizik K1',
    blurb:
      'The full Kelantan Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-kuala-lumpur-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Kuala Lumpur',
    language: 'bm',
    source: '2026 Kuala Lumpur Fizik K1',
    blurb:
      'The full Kuala Lumpur Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-melaka-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Melaka',
    language: 'bm',
    source: '2026 Melaka Fizik K1',
    blurb:
      'The full Melaka Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-negeri-sembilan-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Negeri Sembilan',
    language: 'bm',
    source: '2026 Negeri Sembilan Fizik K1',
    blurb:
      'The full Negeri Sembilan Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-pahang-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Pahang',
    language: 'bm',
    source: '2026 Pahang Fizik K1',
    blurb:
      'The full Pahang Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-perak-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Perak',
    language: 'bm',
    source: '2026 Perak Fizik K1',
    blurb:
      'The full Perak Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-perlis-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Perlis',
    language: 'bm',
    source: '2026 Perlis Fizik K1',
    blurb:
      'The full Perlis Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-sarawak-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Sarawak',
    language: 'bm',
    source: '2026 Sarawak Fizik K1',
    blurb:
      'The full Sarawak Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-selangor-set-1-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Selangor',
    language: 'bm',
    source: '2026 Selangor Fizik K1 (Set 1)',
    blurb:
      'The full Selangor Set 1 Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'fizik-terengganu-mpp3-2026',
    subject: 'Fizik',
    subjectSlug: 'physics',
    code: '4531',
    year: 2026,
    state: 'Terengganu',
    language: 'bm',
    source: '2026 Terengganu Fizik K1 (MPP3)',
    blurb:
      'The full Terengganu MPP3 Physics trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4531/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-johor-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Johor',
    language: 'bm',
    source: '2026 Johor Biologi K1',
    blurb:
      'The full Johor Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-kedah-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Kedah',
    language: 'bm',
    source: '2026 Kedah Biologi K1',
    blurb:
      'The full Kedah Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-kelantan-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Kelantan',
    language: 'bm',
    source: '2026 Kelantan Biologi K1',
    blurb:
      'The full Kelantan Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-kuala-lumpur-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Kuala Lumpur',
    language: 'bm',
    source: '2026 Kuala Lumpur Biologi K1',
    blurb:
      'The full Kuala Lumpur Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-melaka-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Melaka',
    language: 'bm',
    source: '2026 Melaka Biologi K1',
    blurb:
      'The full Melaka Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-negeri-sembilan-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Negeri Sembilan',
    language: 'bm',
    source: '2026 Negeri Sembilan Biologi K1',
    blurb:
      'The full Negeri Sembilan Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-pahang-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Pahang',
    language: 'bm',
    source: '2026 Pahang Biologi K1',
    blurb:
      'The full Pahang Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-perak-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Perak',
    language: 'bm',
    source: '2026 Perak Biologi K1',
    blurb:
      'The full Perak Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-perlis-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Perlis',
    language: 'bm',
    source: '2026 Perlis Biologi K1',
    blurb:
      'The full Perlis Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-sbp-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    place: 'SBP',
    language: 'bm',
    source: '2026 SBP Biologi K1',
    blurb:
      'The full SBP Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-selangor-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Selangor',
    language: 'bm',
    source: '2026 Selangor Biologi K1',
    blurb:
      'The full Selangor Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'biologi-terengganu-2026',
    subject: 'Biologi',
    subjectSlug: 'biology',
    code: '4551',
    year: 2026,
    state: 'Terengganu',
    language: 'bm',
    source: '2026 Terengganu Biologi K1',
    blurb:
      'The full Terengganu Biology trial, Paper 1: forty bilingual multiple-choice questions with the paper’s own diagrams, marked at the end.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '4551/1',
        kind: 'mcq',
        duration: '1 hour 15 minutes',
        marks: 40,
        count: 40,
        description: '40 multiple-choice questions',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
  {
    id: 'bahasa-inggeris-johor-2026',
    subject: 'Bahasa Inggeris',
    subjectSlug: 'bahasa-inggeris',
    code: '1119',
    year: 2026,
    state: 'Johor',
    language: 'en',
    source: '2026 Johor Bahasa Inggeris K1',
    blurb:
      'The full Johor English trial, Paper 1: five parts of reading and writing, with every passage kept as it was printed.',
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: '1119/1',
        kind: 'mcq',
        duration: '1 hour 30 minutes',
        marks: 40,
        count: 40,
        description: '40 questions across five parts',
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  },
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-kota-tinggi-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Johor',
    district: 'Kota Tinggi',
    language: 'bm',
    source: '2026 Johor Kota Tinggi Sejarah K1 & K2',
    blurb:
      'The full Kota Tinggi trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 26,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-johor-bahru-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Johor',
    district: 'Johor Bahru',
    language: 'bm',
    source: '2026 Johor Bahru Sejarah K1 & K2',
    blurb:
      'The full Johor Bahru trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-muar-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Johor',
    district: 'Muar',
    language: 'bm',
    source: '2026 Johor Muar Sejarah K1 & K2',
    blurb:
      'The full Muar trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-pasir-gudang-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Johor',
    district: 'Pasir Gudang',
    language: 'bm',
    source: '2026 Johor Pasir Gudang Sejarah K1 & K2',
    blurb:
      'The full Pasir Gudang trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-kelantan-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Kelantan',
    language: 'bm',
    source: '2026 Kelantan Sejarah K1 & K2',
    blurb:
      'The full Kelantan trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-kedah-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Kedah',
    language: 'bm',
    source: '2026 Kedah Sejarah K1 & K2',
    blurb:
      'The full Kedah trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-kl-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Kuala Lumpur',
    language: 'bm',
    source: '2026 KL Sejarah K1 & K2',
    blurb:
      'The full Kuala Lumpur trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-melaka-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Melaka',
    language: 'bm',
    source: '2026 Melaka Sejarah K1 & K2',
    blurb:
      'The full Melaka trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 26,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-negeri-sembilan-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Negeri Sembilan',
    language: 'bm',
    source: '2026 Negeri Sembilan Sejarah K1 & K2',
    blurb:
      'The full Negeri Sembilan trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 24,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-pahang-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Pahang',
    language: 'bm',
    source: '2026 Pahang Sejarah K1 & K2',
    blurb:
      'The full Pahang trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-perak-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Perak',
    language: 'bm',
    source: '2026 Perak Sejarah K1 & K2',
    blurb:
      'The full Perak trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-perlis-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Perlis',
    language: 'bm',
    source: '2026 Perlis Sejarah K1 & K2',
    blurb:
      'The full Perlis trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 29,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-pulau-pinang-set1-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Pulau Pinang',
    language: 'bm',
    source: '2026 Pulau Pinang Sejarah K1 & K2 (Set 1)',
    blurb:
      'The full Pulau Pinang Set 1 trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 25,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-putrajaya-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Putrajaya',
    language: 'bm',
    source: '2026 Putrajaya Sejarah K1 & K2',
    blurb:
      'The full Putrajaya trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 28,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-sabah-set1-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Sabah',
    language: 'bm',
    source: '2026 Sabah Sejarah K1 & K2 (Set 1)',
    blurb:
      'The full Sabah Set 1 trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-sabah-set2-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Sabah',
    language: 'bm',
    source: '2026 Sabah Sejarah K1 & K2 (Set 2)',
    blurb:
      'The full Sabah Set 2 trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 33,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-sarawak-set1-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Sarawak',
    language: 'bm',
    source: '2026 Sarawak Sejarah K1 & K2 (Set 1)',
    blurb:
      'The full Sarawak Set 1 trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 26,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-sbp-2026',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    place: 'SBP',
    language: 'bm',
    source: '2026 SBP Sejarah K1 & K2',
    blurb:
      'The full SBP trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 26,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-selangor-2026-set1',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Selangor',
    language: 'bm',
    source: '2026 Selangor Sejarah K1 & K2 (Set 1)',
    blurb:
      'The full Selangor Set 1 trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-sarawak-2026-set2',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Sarawak',
    language: 'bm',
    source: '2026 Sarawak Sejarah K1 & K2 (Set 2)',
    blurb:
      'The full Sarawak Set 2 trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-terengganu-2026-mpp3',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2026,
    state: 'Terengganu',
    language: 'bm',
    source: '2026 Terengganu Sejarah K1 & K2 (MPP3)',
    blurb:
      'The full Terengganu MPP3 trial: forty multiple-choice questions, then the structured paper rebuilt from the official marking scheme.',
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
        count: 25,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  {
    id: 'sejarah-sarawak-serian-2024',
    subject: 'Sejarah',
    subjectSlug: 'sejarah',
    code: '1249',
    year: 2024,
    state: 'Sarawak',
    district: 'Serian',
    language: 'bm',
    source: '2024 Sarawak Serian Sejarah K1 & K2',
    blurb:
      'The Serian trial Paper 2: nine structured questions, with every part and marking point kept from the official scheme.',
    papers: [
      {
        id: 'paper-2',
        name: 'Paper 2',
        code: '1249/2',
        kind: 'cloze',
        duration: '2 hours 30 minutes',
        marks: 100,
        count: 27,
        description: 'Structured questions and essays, rebuilt from the scheme',
        note: 'Bahagian A is compulsory. In Bahagian B, answer any three of the five questions.',
      },
    ],
  },
  ...KIMIA_2026_TRIALS,
  ...SAINS_2026_TRIALS,
  ...PERAKAUNAN_2026_TRIALS,
  ...PERNIAGAAN_2026_TRIALS,
  ...BAHASA_INGGERIS_2026_TRIALS,
  ...BAHASA_INGGERIS_2025_TRIALS,
  ...SAINS_2025_TRIALS,
  ...SAINS_2024_TRIALS,
  ...PERAKAUNAN_2025_TRIALS,
  ...PERAKAUNAN_2024_TRIALS,
  ...PERNIAGAAN_2025_TRIALS,
  ...PERNIAGAAN_2024_TRIALS,
  ...MATEMATIK_2024_TRIALS,
  ...MATEMATIK_2025_TRIALS,
  ...MATEMATIK_2026_TRIALS,
  ...GEOGRAFI_2026_TRIALS,
  ...GEOGRAFI_2025_TRIALS,
  ...GEOGRAFI_2024_TRIALS,
  ...KIMIA_2025_TRIALS,
  ...KIMIA_2024_TRIALS,
  ...BAHASA_INGGERIS_2024_TRIALS,
  ...BACKLOG_TRIALS,
  ...BAHASA_MELAYU_TRIALS,
]

// Display names for the subjects that appear in trial data. The raw subject
// values stay in the data as grouping keys; the UI shows these English labels.
const TRIAL_SUBJECT_NAMES = {
  Sejarah: 'History',
  Matematik: 'Maths',
  'Matematik Tambahan': 'Additional Maths',
  Sains: 'Science',
  'Sains Komputer': 'Computer Science',
  Fizik: 'Physics',
  Kimia: 'Chemistry',
  Biologi: 'Biology',
  'Bahasa Inggeris': 'English',
  'Bahasa Melayu': 'Malay',
  Geografi: 'Geography',
  Ekonomi: 'Economics',
  Perniagaan: 'Business',
  'Prinsip Perakaunan': 'Accounting',
  'Pendidikan Islam': 'Islamic Studies',
  'Pendidikan Moral': 'Moral Education',
}

const SUBJECT_WORDS = Object.entries(TRIAL_SUBJECT_NAMES)
  .sort(([a], [b]) => b.length - a.length)
  .map(([from, to]) => [new RegExp(`\\b${from}\\b`, 'g'), to])

export function trialSubjectName(subject) {
  return TRIAL_SUBJECT_NAMES[subject] || subject
}

function withEnglishSubjects(text = '') {
  return SUBJECT_WORDS.reduce(
    (value, [pattern, to]) => value.replace(pattern, to),
    String(text || ''),
  )
}

// Trial titles and descriptions name the subject in the data; show it in English.
export function trialSource(trial) {
  return withEnglishSubjects(trial.source)
}

export function trialBlurb(trial) {
  return withEnglishSubjects(trial.blurb)
}

// The name a trial is known by. `place` can name a group like MRSM or SBP;
// otherwise the district, then the state, is used. State-wide sets carry no
// district, so their state doubles as the place.
export function trialPlace(trial) {
  return trial.place || trial.district || trial.state || 'Other'
}

// "Set 2" or "MPP3": what tells two sets of one place and year apart. Some sets
// only carry it in their id.
export function trialSet(trial) {
  const [, number] = /\bset[\s-]?(\d+)/i.exec(trial.source) || /\bset-?(\d+)/i.exec(trial.id) || []
  if (number) return `Set ${number}`
  return /\bMPP\d+/i.exec(trial.source)?.[0] || ''
}

// State-level sets have no district, so the state appears once — a cover line
// that reads "Kedah · Kedah · 2026" is a data shape leaking into the page.
export function trialEyebrow(trial) {
  return [...new Set([trial.state, trialPlace(trial), trial.year].filter(Boolean))].join(' · ')
}

// "Perak Set 1 2026": one set, named in a line.
export const trialTitle = (trial) => [trialPlace(trial), trialSet(trial), trial.year].filter(Boolean).join(' ')

// Archive order: subject, then newest year, then place. Sets sharing a place
// (Sabah Set 1 and Set 2) stay in TRIALS order, since Array.sort is stable.
export function groupTrials(trials = TRIALS) {
  const subjects = new Map()

  for (const trial of trials) {
    const place = trialPlace(trial)
    if (!subjects.has(trial.subject)) subjects.set(trial.subject, new Map())
    const years = subjects.get(trial.subject)
    if (!years.has(trial.year)) years.set(trial.year, new Map())
    const places = years.get(trial.year)
    if (!places.has(place)) places.set(place, [])
    places.get(place).push(trial)
  }

  return [...subjects]
    .sort(([a], [b]) => trialSubjectName(a).localeCompare(trialSubjectName(b)))
    .map(([subject, years]) => ({
      subject,
      years: [...years]
        .sort(([a], [b]) => Number(b) - Number(a))
        .map(([year, places]) => ({
          year,
          places: [...places]
            .sort(([a], [b]) => String(a).localeCompare(String(b)))
            .map(([place, trials]) => ({ place, trials })),
        })),
    }))
}

// Archive order by year: newest first, then subject, then place. Year sections
// let a student see every paper for one year across all subjects at once.
export function groupTrialsByYear(trials = TRIALS) {
  const years = new Map()

  for (const trial of trials) {
    if (!years.has(trial.year)) years.set(trial.year, new Map())
    const subjects = years.get(trial.year)
    if (!subjects.has(trial.subject)) subjects.set(trial.subject, [])
    subjects.get(trial.subject).push(trial)
  }

  return [...years]
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([year, subjects]) => ({
      year,
      subjects: [...subjects]
        .sort(([a], [b]) => trialSubjectName(a).localeCompare(trialSubjectName(b)))
        .map(([subject, list]) => ({
          subject,
          trials: [...list].sort((a, b) =>
            trialPlace(a).localeCompare(trialPlace(b)),
          ),
        })),
    }))
}

// What a student can type to find a paper set: English subject name, year,
// state or place, paper name and number, and the trial set name.
export function trialSearchText(trial) {
  const papers = (trial.papers || []).flatMap((paper) => [
    paper.name,
    paper.code,
    paper.id,
    paper.description,
  ])

  return [
    trialSubjectName(trial.subject),
    trial.subject,
    trial.year,
    trial.state,
    trial.district,
    trial.place,
    trialSource(trial),
    trial.id,
    trial.code,
    ...papers,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

// Every word must appear, so "2025 johor" works in any order. A number word
// must stand alone, so "paper 2" does not match the "2" inside 2026.
function searchHasWord(text, word) {
  if (!/^\d+$/.test(word)) return text.includes(word)
  return new RegExp(`(^|\\D)${word}(\\D|$)`).test(text)
}

export function trialMatches(trial, query) {
  let rest = String(query || '').trim().toLowerCase()
  if (!rest) return true

  // "paper 2", "kertas 2" or "k2" asks for that paper, so a set name like
  // "Set 2" must not count as a Paper 2 match.
  const paperNumbers = []
  rest = rest.replace(/\b(?:paper|kertas|k)\s*(\d+)\b/g, (_, number) => {
    paperNumbers.push(number)
    return ' '
  })
  if (paperNumbers.length) {
    const papers = trial.papers || []
    const hasPapers = paperNumbers.every((number) =>
      papers.some(
        (paper) =>
          paper.id === `paper-${number}` ||
          String(paper.name || '').toLowerCase() === `paper ${number}`,
      ),
    )
    if (!hasPapers) return false
  }

  const text = trialSearchText(trial)
  return rest
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => searchHasWord(text, word))
}

export function getTrial(id) {
  return TRIALS.find((trial) => trial.id === id) || null
}

export function getTrialPaper(trialId, paperId) {
  const trial = getTrial(trialId)
  return trial?.papers.find((paper) => paper.id === paperId) || null
}

// The paper shown after this one: the next paper in the same trial, then the
// first paper of the next trial in the same subject. Null when there is none.
export function nextPaperAfter(trialId, paperId) {
  const trial = getTrial(trialId)
  const paper = getTrialPaper(trialId, paperId)
  if (!trial || !paper) return null

  const paperIndex = trial.papers.findIndex((item) => item.id === paperId)
  const nextPaper = trial.papers[paperIndex + 1]
  if (nextPaper) return { trial, paper: nextPaper }

  const sameSubject = TRIALS.filter((item) => item.subject === trial.subject)
  const trialIndex = sameSubject.indexOf(trial)
  for (let index = trialIndex + 1; index < sameSubject.length; index += 1) {
    const nextTrial = sameSubject[index]
    if (nextTrial.papers.length > 0) return { trial: nextTrial, paper: nextTrial.papers[0] }
  }
  return null
}

const LOADERS = {
  'sains-batu-pahat-2022': {
    'paper-1': () => import('./sains-batu-pahat-2022.paper1.json'),
  },
  'matematik-kedah-2026': {
    'paper-1': () => import('./matematik-kedah-2026.paper1.json'),
  },
  'matematik-kelantan-2026': {
    'paper-1': () => import('./matematik-kelantan-2026.paper1.json'),
  },
  'matematik-kl-2026': {
    'paper-1': () => import('./matematik-kl-2026.paper1.json'),
  },
  'matematik-melaka-2026': {
    'paper-1': () => import('./matematik-melaka-2026.paper1.json'),
  },
  'matematik-negeri-sembilan-2026': {
    'paper-1': () => import('./matematik-negeri-sembilan-2026.paper1.json'),
  },
  'matematik-pahang-2026': {
    'paper-1': () => import('./matematik-pahang-2026.paper1.json'),
  },
  'bahasa-inggeris-johor-2026': {
    'paper-1': () => import('./bahasa-inggeris-johor-2026.paper1.json'),
  },
  'sejarah-batu-pahat-2026': {
    'paper-1': () => import('./sejarah-batu-pahat-2026.paper1.json'),
    'paper-2': () => import('./sejarah-batu-pahat-2026.paper2.json'),
  },
  'sejarah-johor-bahru-2026': {
    'paper-1': () => import('./sejarah-johor-bahru-2026.paper1.json'),
    'paper-2': () => import('./sejarah-johor-bahru-2026.paper2.json'),
  },
  'sejarah-kota-tinggi-2026': {
    'paper-1': () => import('./sejarah-kota-tinggi-2026.paper1.json'),
    'paper-2': () => import('./sejarah-kota-tinggi-2026.paper2.json'),
  },
  'sejarah-muar-2026': {
    'paper-1': () => import('./sejarah-muar-2026.paper1.json'),
    'paper-2': () => import('./sejarah-muar-2026.paper2.json'),
  },
  'sejarah-pasir-gudang-2026': {
    'paper-1': () => import('./sejarah-pasir-gudang-2026.paper1.json'),
    'paper-2': () => import('./sejarah-pasir-gudang-2026.paper2.json'),
  },
  'fizik-kedah-2026': {
    'paper-1': () => import('./fizik-kedah-2026.paper1.json'),
  },
  'fizik-kelantan-2026': {
    'paper-1': () => import('./fizik-kelantan-2026.paper1.json'),
  },
  'fizik-kuala-lumpur-2026': {
    'paper-1': () => import('./fizik-kuala-lumpur-2026.paper1.json'),
  },
  'fizik-melaka-2026': {
    'paper-1': () => import('./fizik-melaka-2026.paper1.json'),
  },
  'fizik-negeri-sembilan-2026': {
    'paper-1': () => import('./fizik-negeri-sembilan-2026.paper1.json'),
  },
  'fizik-pahang-2026': {
    'paper-1': () => import('./fizik-pahang-2026.paper1.json'),
  },
  'fizik-perak-2026': {
    'paper-1': () => import('./fizik-perak-2026.paper1.json'),
  },
  'fizik-perlis-2026': {
    'paper-1': () => import('./fizik-perlis-2026.paper1.json'),
  },
  'fizik-sarawak-2026': {
    'paper-1': () => import('./fizik-sarawak-2026.paper1.json'),
  },
  'fizik-selangor-set-1-2026': {
    'paper-1': () => import('./fizik-selangor-set-1-2026.paper1.json'),
  },
  'fizik-terengganu-mpp3-2026': {
    'paper-1': () => import('./fizik-terengganu-mpp3-2026.paper1.json'),
  },
  'biologi-johor-2026': {
    'paper-1': () => import('./biologi-johor-2026.paper1.json'),
  },
  'biologi-kedah-2026': {
    'paper-1': () => import('./biologi-kedah-2026.paper1.json'),
  },
  'biologi-kelantan-2026': {
    'paper-1': () => import('./biologi-kelantan-2026.paper1.json'),
  },
  'biologi-kuala-lumpur-2026': {
    'paper-1': () => import('./biologi-kuala-lumpur-2026.paper1.json'),
  },
  'biologi-melaka-2026': {
    'paper-1': () => import('./biologi-melaka-2026.paper1.json'),
  },
  'biologi-negeri-sembilan-2026': {
    'paper-1': () => import('./biologi-negeri-sembilan-2026.paper1.json'),
  },
  'biologi-pahang-2026': {
    'paper-1': () => import('./biologi-pahang-2026.paper1.json'),
  },
  'biologi-perak-2026': {
    'paper-1': () => import('./biologi-perak-2026.paper1.json'),
  },
  'biologi-perlis-2026': {
    'paper-1': () => import('./biologi-perlis-2026.paper1.json'),
  },
  'biologi-sbp-2026': {
    'paper-1': () => import('./biologi-sbp-2026.paper1.json'),
  },
  'biologi-selangor-2026': {
    'paper-1': () => import('./biologi-selangor-2026.paper1.json'),
  },
  'biologi-terengganu-2026': {
    'paper-1': () => import('./biologi-terengganu-2026.paper1.json'),
  },
  'sejarah-kedah-2026': {
    'paper-1': () => import('./sejarah-kedah-2026.paper1.json'),
    'paper-2': () => import('./sejarah-kedah-2026.paper2.json'),
  },
  'sejarah-kelantan-2026': {
    'paper-1': () => import('./sejarah-kelantan-2026.paper1.json'),
    'paper-2': () => import('./sejarah-kelantan-2026.paper2.json'),
  },
  'sejarah-kl-2026': {
    'paper-1': () => import('./sejarah-kl-2026.paper1.json'),
    'paper-2': () => import('./sejarah-kl-2026.paper2.json'),
  },
  'sejarah-melaka-2026': {
    'paper-1': () => import('./sejarah-melaka-2026.paper1.json'),
    'paper-2': () => import('./sejarah-melaka-2026.paper2.json'),
  },
  'sejarah-negeri-sembilan-2026': {
    'paper-1': () => import('./sejarah-negeri-sembilan-2026.paper1.json'),
    'paper-2': () => import('./sejarah-negeri-sembilan-2026.paper2.json'),
  },
  'sejarah-pahang-2026': {
    'paper-1': () => import('./sejarah-pahang-2026.paper1.json'),
    'paper-2': () => import('./sejarah-pahang-2026.paper2.json'),
  },
  'sejarah-perak-2026': {
    'paper-1': () => import('./sejarah-perak-2026.paper1.json'),
    'paper-2': () => import('./sejarah-perak-2026.paper2.json'),
  },
  'sejarah-perlis-2026': {
    'paper-1': () => import('./sejarah-perlis-2026.paper1.json'),
    'paper-2': () => import('./sejarah-perlis-2026.paper2.json'),
  },
  'sejarah-pulau-pinang-set1-2026': {
    'paper-1': () => import('./sejarah-pulau-pinang-set1-2026.paper1.json'),
    'paper-2': () => import('./sejarah-pulau-pinang-set1-2026.paper2.json'),
  },
  'sejarah-putrajaya-2026': {
    'paper-1': () => import('./sejarah-putrajaya-2026.paper1.json'),
    'paper-2': () => import('./sejarah-putrajaya-2026.paper2.json'),
  },
  'sejarah-sabah-set1-2026': {
    'paper-1': () => import('./sejarah-sabah-set1-2026.paper1.json'),
    'paper-2': () => import('./sejarah-sabah-set1-2026.paper2.json'),
  },
  'sejarah-sabah-set2-2026': {
    'paper-1': () => import('./sejarah-sabah-set2-2026.paper1.json'),
    'paper-2': () => import('./sejarah-sabah-set2-2026.paper2.json'),
  },
  'sejarah-sarawak-set1-2026': {
    'paper-1': () => import('./sejarah-sarawak-set1-2026.paper1.json'),
    'paper-2': () => import('./sejarah-sarawak-set1-2026.paper2.json'),
  },
  'sejarah-sbp-2026': {
    'paper-1': () => import('./sejarah-sbp-2026.paper1.json'),
    'paper-2': () => import('./sejarah-sbp-2026.paper2.json'),
  },
  'sejarah-selangor-2026-set1': {
    'paper-1': () => import('./sejarah-selangor-2026-set1.paper1.json'),
    'paper-2': () => import('./sejarah-selangor-2026-set1.paper2.json'),
  },
  'sejarah-sarawak-2026-set2': {
    'paper-1': () => import('./sejarah-sarawak-2026-set2.paper1.json'),
    'paper-2': () => import('./sejarah-sarawak-2026-set2.paper2.json'),
  },
  'sejarah-terengganu-2026-mpp3': {
    'paper-1': () => import('./sejarah-terengganu-2026-mpp3.paper1.json'),
    'paper-2': () => import('./sejarah-terengganu-2026-mpp3.paper2.json'),
  },
  'sejarah-sarawak-serian-2024': {
    'paper-2': () => import('./sejarah-sarawak-serian-2024.paper2.json'),
  },
  ...KIMIA_2026_LOADERS,
  ...SAINS_2026_LOADERS,
  ...PERAKAUNAN_2026_LOADERS,
  ...PERNIAGAAN_2026_LOADERS,
  ...BAHASA_INGGERIS_2026_LOADERS,
  ...BAHASA_INGGERIS_2025_LOADERS,
  ...SAINS_2025_LOADERS,
  ...SAINS_2024_LOADERS,
  ...PERAKAUNAN_2025_LOADERS,
  ...PERAKAUNAN_2024_LOADERS,
  ...PERNIAGAAN_2025_LOADERS,
  ...PERNIAGAAN_2024_LOADERS,
  ...MATEMATIK_2024_LOADERS,
  ...MATEMATIK_2025_LOADERS,
  ...MATEMATIK_2026_LOADERS,
  ...GEOGRAFI_2026_LOADERS,
  ...GEOGRAFI_2025_LOADERS,
  ...GEOGRAFI_2024_LOADERS,
  ...KIMIA_2025_LOADERS,
  ...KIMIA_2024_LOADERS,
  ...BAHASA_INGGERIS_2024_LOADERS,
  ...BACKLOG_LOADERS,
  ...BAHASA_MELAYU_LOADERS,
}

export function loadTrialPaper(trialId, paperId) {
  const loader = LOADERS[trialId]?.[paperId]
  if (!loader) return Promise.reject(new Error('Unknown trial paper'))
  return loader().then((module) => module.default)
}
