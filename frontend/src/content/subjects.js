// Subjects registry for Save My SPM
// To add a new subject: append an entry below and (if active) create the matching content file in /src/content
// e.g. for "Bahasa Melayu", create /src/content/bahasa-melayu.json and import it in /src/lib/content.js

export const FORMS = [
  { id: 'form-1', label: 'Form 1', active: false },
  { id: 'form-2', label: 'Form 2', active: false },
  { id: 'form-3', label: 'Form 3', active: false },
  { id: 'form-4', label: 'Form 4', active: true },
  { id: 'form-5', label: 'Form 5', active: true },
]

export const SUBJECTS = [
  {
    slug: 'sejarah',
    name: { bm: 'Sejarah', en: 'History' },
    code: 'SEJ',
    icon: 'Landmark',
    form: 'form-5',
    dlp: false, // Sejarah is BM only
    active: true,
    accent: 'from-blue-700 to-blue-500',
    cover:
      'https://images.pexels.com/photos/27036752/pexels-photo-27036752.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    blurb: {
      bm: 'Nota Sejarah Tingkatan 5 berdasarkan KSSM. Bab 1–10 dengan timeline, key points, soalan latihan & flashcard.',
      en: 'Form 5 History notes (KSSM). 10 chapters with timelines, key points, practice questions & flashcards.',
    },
  },
  {
    slug: 'sejarah-t4',
    name: { bm: 'Sejarah', en: 'History' },
    code: 'SEJ',
    icon: 'Landmark',
    form: 'form-4',
    dlp: false,
    active: true,
    accent: 'from-blue-700 to-blue-500',
    cover:
      'https://images.pexels.com/photos/27036752/pexels-photo-27036752.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    blurb: {
      bm: 'Nota Sejarah Tingkatan 4 berdasarkan KSSM. Bab 1–10 dengan timeline, key points, soalan latihan & flashcard.',
      en: 'Form 4 History notes (KSSM). 10 chapters with timelines, key points, practice questions & flashcards.',
    },
  },
  {
    slug: 'bahasa-melayu',
    name: { bm: 'Bahasa Melayu', en: 'Malay Language' },
    code: 'BM',
    icon: 'BookOpenText',
    form: 'form-5',
    dlp: false,
    active: false,
  },
  {
    slug: 'english',
    name: { bm: 'Bahasa Inggeris', en: 'English' },
    code: 'ENG',
    icon: 'Languages',
    form: 'form-5',
    dlp: false,
    active: false,
  },
  {
    slug: 'mathematics',
    name: { bm: 'Matematik', en: 'Mathematics' },
    code: 'MATH',
    icon: 'Sigma',
    form: 'form-5',
    dlp: true,
    active: false,
  },
  {
    slug: 'add-math',
    name: { bm: 'Matematik Tambahan', en: 'Additional Mathematics' },
    code: 'AMATH',
    icon: 'FunctionSquare',
    form: 'form-5',
    dlp: true,
    active: false,
  },
  {
    slug: 'physics',
    name: { bm: 'Fizik', en: 'Physics' },
    code: 'PHY',
    icon: 'Atom',
    form: 'form-5',
    dlp: true,
    active: false,
  },
  {
    slug: 'chemistry',
    name: { bm: 'Kimia', en: 'Chemistry' },
    code: 'CHEM',
    icon: 'FlaskConical',
    form: 'form-5',
    dlp: true,
    active: false,
  },
  {
    slug: 'biology',
    name: { bm: 'Biologi', en: 'Biology' },
    code: 'BIO',
    icon: 'Dna',
    form: 'form-5',
    dlp: true,
    active: false,
  },
  {
    slug: 'pendidikan-islam',
    name: { bm: 'Pendidikan Islam', en: 'Islamic Studies' },
    code: 'PI',
    icon: 'Moon',
    form: 'form-5',
    dlp: false,
    active: false,
  },
  {
    slug: 'ekonomi',
    name: { bm: 'Ekonomi', en: 'Economics' },
    code: 'EKO',
    icon: 'LineChart',
    form: 'form-5',
    dlp: true,
    active: false,
  },
  {
    slug: 'pendidikan-moral',
    name: { bm: 'Pendidikan Moral', en: 'Moral Education' },
    code: 'PM',
    icon: 'HeartHandshake',
    form: 'form-5',
    dlp: false,
    active: false,
  },
]

// Human label for a form id, e.g. 'form-4' -> 'Form 4'.
// Falls back to the raw id so an unknown form never renders as blank.
export function formLabel(formId) {
  const f = FORMS.find((x) => x.id === formId)
  return f ? f.label : formId
}
