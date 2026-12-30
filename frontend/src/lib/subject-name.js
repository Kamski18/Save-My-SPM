import { SUBJECTS } from '../content/subjects.js'
import { subjectKey } from './subject-looks.js'
import { localized } from './i18n.js'

// Subjects that only have past papers here, so they are not in SUBJECTS.
const PAPER_ONLY = [
  { en: 'Geography', bm: 'Geografi' },
  { en: 'Business', bm: 'Perniagaan' },
  { en: 'Accounting', bm: 'Prinsip Perakaunan' },
]
const NAMES = new Map()
for (const name of [...SUBJECTS.map((subject) => subject.name), ...PAPER_ONLY]) {
  if (!NAMES.has(name.en)) NAMES.set(name.en, name)
}

// The English name behind whatever was typed or stored, in either language.
// Anything else, such as a club or tuition, is kept as it was written.
export function subjectId(text) {
  const value = subjectKey(String(text || '').trim())
  const lower = value.toLowerCase()
  for (const name of NAMES.values()) {
    if (name.en.toLowerCase() === lower || name.bm.toLowerCase() === lower) return name.en
  }
  return value
}

export function isSubject(text) {
  return NAMES.has(subjectId(text))
}

// "Chemistry · Paper 1", as stored with a score or a challenge, in the reader's
// language. `paperWord` is "Paper" or "Kertas".
export function setLabelIn(label, lang, paperWord) {
  return String(label || '')
    .split(' · ')
    .map((part, index) => (index === 0 ? subjectName(part, lang) : part.replace(/^Paper(?= \d)/, paperWord)))
    .join(' · ')
}

export function subjectName(text, lang) {
  const name = NAMES.get(subjectId(text))
  return name ? localized(name, lang) : text
}
