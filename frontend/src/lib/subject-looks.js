// One look per subject, shared by the bookshelf, the covers, the page bands and
// the progress charts, so a subject is the same colour everywhere. Keyed by the
// English name; past papers use a few names the notes do not have.
const CREAM = '#FFF8E6'
const INK = '#1F2A40'

export const SUBJECT_LOOKS = {
  History: { color: '#B5533C', trim: '#8C3B28', text: CREAM },
  Mathematics: { color: '#5A6E94', trim: '#34486E', text: CREAM },
  Physics: { color: '#35B3D1', trim: '#C9F0F5', text: INK },
  Chemistry: { color: '#7DB13C', trim: '#4C7A1E', text: INK },
  Biology: { color: '#3B7A44', trim: '#F2C14B', text: CREAM },
  'Additional Mathematics': { color: '#F08D4B', trim: '#B5533C', text: INK },
  'Islamic Studies': { color: '#1F7A76', trim: '#F2C14B', text: CREAM },
  'Moral Education': { color: '#7A5286', trim: '#D9B8E0', text: CREAM },
  Science: { color: '#F7C02F', trim: '#B5533C', text: INK },
  Economics: { color: '#7A6350', trim: '#D8B877', text: CREAM },
  'Malay Language': { color: '#4F4A92', trim: '#BDB2FF', text: CREAM },
  English: { color: '#C4486B', trim: '#F6C6D3', text: CREAM },
  Geography: { color: '#2F6F9F', trim: '#A9D8B8', text: CREAM },
  Business: { color: '#3F5873', trim: '#F08D4B', text: CREAM },
  Accounting: { color: '#4E7F6B', trim: '#CFE8DC', text: CREAM },
}

const FALLBACK = { color: '#5A6E94', trim: '#34486E', text: CREAM }
const ALIASES = { Maths: 'Mathematics', Malay: 'Malay Language' }

export function subjectKey(name) {
  return ALIASES[name] || name
}

export function subjectLook(name) {
  return SUBJECT_LOOKS[subjectKey(name)] || FALLBACK
}

// The same colours as CSS variables, for anything drawn with .cover or .band.
export function subjectVars(name) {
  const look = subjectLook(name)
  return { '--cover': look.color, '--trim': look.trim, '--ink': look.text }
}
