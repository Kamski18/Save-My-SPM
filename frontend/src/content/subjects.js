// Subjects registry for Save My SPM
// To add a new subject: append an entry below and (if active) create the
// matching content file in /src/content, then add it to SUBJECT_FILES in
// /src/content/files.js.

export const FORMS = [
  { id: 'form-1', label: 'Form 1', bmLabel: 'Tingkatan 1', bmTabLabel: 'Ting. 1', active: false },
  { id: 'form-2', label: 'Form 2', bmLabel: 'Tingkatan 2', bmTabLabel: 'Ting. 2', active: false },
  { id: 'form-3', label: 'Form 3', bmLabel: 'Tingkatan 3', bmTabLabel: 'Ting. 3', active: false },
  { id: 'form-4', label: 'Form 4', bmLabel: 'Tingkatan 4', bmTabLabel: 'Ting. 4', active: true },
  { id: 'form-5', label: 'Form 5', bmLabel: 'Tingkatan 5', bmTabLabel: 'Ting. 5', active: true },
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
      bm: 'Nota Sejarah Tingkatan 5 ikut KSSM. 10 bab, dengan soalan latihan dan flashcard.',
      en: 'Form 5 History notes for KSSM. Ten chapters, with practice questions and flashcards.',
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
      bm: 'Nota Sejarah Tingkatan 4 ikut KSSM. 10 bab, dengan soalan latihan dan flashcard.',
      en: 'Form 4 History notes for KSSM. Ten chapters, with practice questions and flashcards.',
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
    slug: 'mathematics-t4',
    name: { bm: 'Matematik', en: 'Mathematics' },
    code: 'MATH',
    icon: 'Sigma',
    form: 'form-4',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Matematik Tingkatan 4 ikut KSSM, 10 bab, dengan soalan latihan dan flashcard.',
      en: 'Form 4 Mathematics notes for KSSM. Ten chapters, with practice questions and flashcards.',
    },
  },
  {
    slug: 'mathematics',
    name: { bm: 'Matematik', en: 'Mathematics' },
    code: 'MATH',
    icon: 'Sigma',
    form: 'form-5',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Matematik Tingkatan 5 ikut KSSM, 8 bab, dengan soalan latihan dan flashcard.',
      en: 'Form 5 Mathematics notes for KSSM. Eight chapters, with practice questions and flashcards.',
    },
  },
  {
    slug: 'add-math-t4',
    name: { bm: 'Matematik Tambahan', en: 'Additional Mathematics' },
    code: 'AMATH',
    icon: 'FunctionSquare',
    form: 'form-4',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Panduan ringkas Matematik Tambahan Tingkatan 4 ikut KSSM: fungsi, persamaan serentak dan logaritma, geometri koordinat, serta pengenalan pembezaan dan pengamiran.',
      en: 'A condensed KSSM Form 4 Additional Mathematics guide: functions, simultaneous equations and logarithms, coordinate geometry, and an early look at differentiation and integration.',
    },
  },
  {
    slug: 'add-math',
    name: { bm: 'Matematik Tambahan', en: 'Additional Mathematics' },
    code: 'AMATH',
    icon: 'FunctionSquare',
    form: 'form-5',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Matematik Tambahan Tingkatan 5 ikut KSSM: sukatan membulat, pembezaan dan pengamiran, pilih atur dan gabungan, taburan kebarangkalian, fungsi trigonometri, pengaturcaraan linear dan kinematik.',
      en: 'KSSM Form 5 Additional Mathematics notes: circular measure, differentiation and integration, permutations and combinations, probability distributions, trigonometric functions, linear programming and kinematics.',
    },
  },
  {
    slug: 'physics',
    name: { bm: 'Fizik', en: 'Physics' },
    code: 'PHY',
    icon: 'Atom',
    form: 'form-5',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Fizik Tingkatan 5 ikut KSSM, bermula dengan daya dan gerakan. Ada soalan latihan dan flashcard.',
      en: 'Form 5 Physics notes for KSSM, starting with force and motion. Includes practice questions and flashcards.',
    },
  },
  {
    slug: 'physics-t4',
    name: { bm: 'Fizik', en: 'Physics' },
    code: 'PHY',
    icon: 'Atom',
    form: 'form-4',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Fizik Tingkatan 4 ikut KSSM, dari pengukuran hingga cahaya dan optik. Ada soalan latihan dan flashcard.',
      en: 'Form 4 Physics notes for KSSM, from measurement to light and optics. Includes practice questions and flashcards.',
    },
  },
  {
    slug: 'chemistry',
    name: { bm: 'Kimia', en: 'Chemistry' },
    code: 'CHEM',
    icon: 'FlaskConical',
    form: 'form-5',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Kimia Tingkatan 5 ikut KSSM (DLP), dengan bahan tambahan daripada modul Alchemy Booster. Setiap bab ada nota, soalan latihan dan flashcard.',
      en: 'Form 5 Chemistry notes for KSSM (DLP), with extra material from the Alchemy Booster module. Each chapter has notes, practice questions and flashcards.',
    },
  },
  {
  slug: 'chemistry-t4',
  name: { bm: 'Kimia', en: 'Chemistry' },
  code: 'CHEM',
  icon: 'FlaskConical',
  form: 'form-4',
  dlp: true,
  active: true,
  blurb: {
    bm: 'Nota Kimia Tingkatan 4 ikut KSSM (DLP), dengan bahan tambahan daripada modul Alchemy Booster. Setiap bab ada nota, soalan latihan dan flashcard.',
    en: 'Form 4 Chemistry notes for KSSM (DLP), with extra material from the Alchemy Booster module. Each chapter has notes, practice questions and flashcards.',
  },
  },
  {
    slug: 'sains-t4',
    name: { bm: 'Sains', en: 'Science' },
    code: 'SAI',
    icon: 'Atom',
    form: 'form-4',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Sains Tingkatan 4 ikut KSSM (DLP): keselamatan makmal, bantuan kecemasan, parameter kesihatan, teknologi hijau, genetik, sokongan dan pergerakan, koordinasi badan, unsur dan bahan, kimia industri, kimia dalam perubatan, daya dan gerakan, serta tenaga nuklear. Setiap bab ada nota, gambar rajah buku teks, soalan latihan dan flashcard.',
      en: 'Form 4 Science notes for KSSM (DLP): laboratory safety, emergency help, body health parameters, green technology, genetics, support and movement, body coordination, elements and substances, industrial chemistry, chemistry in medicine, force and motion, and nuclear energy. Each chapter has notes, textbook figures, practice questions and flashcards.',
    },
  },
  {
    slug: 'biology-t4',
    name: { bm: 'Biologi', en: 'Biology' },
    code: 'BIO',
    icon: 'Dna',
    form: 'form-4',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Biologi Tingkatan 4 ikut KSSM (DLP): bidang biologi, sel dan organisasi, membran plasma, komposisi kimia sel, metabolisme dan enzim, pembahagian sel, respirasi sel, serta sistem tubuh manusia dan haiwan. Ada soalan latihan dan flashcard.',
      en: 'Form 4 Biology notes for KSSM (DLP): biology as a field, cells and organisation, the plasma membrane, chemical composition of the cell, metabolism and enzymes, cell division, cellular respiration, and the body systems of humans and animals. Includes practice questions and flashcards.',
    },
  },
  {
    slug: 'biology',
    name: { bm: 'Biologi', en: 'Biology' },
    code: 'BIO',
    icon: 'Dna',
    form: 'form-5',
    dlp: true,
    active: true,
    blurb: {
      bm: 'Nota Biologi Tingkatan 5 ikut KSSM (DLP): organisasi tisu tumbuhan dan pertumbuhan, struktur dan fungsi daun, pemakanan tumbuhan, pengangkutan, gerak balas, pembiakan seks tumbuhan berbunga, penyesuaian tumbuhan, biodiversiti, ekosistem, kelestarian alam sekitar, pewarisan, variasi dan teknologi genetik. Setiap bab ada nota, gambar rajah, soalan latihan dan flashcard.',
      en: 'Form 5 Biology notes for KSSM (DLP): plant tissues and growth, leaf structure and function, plant nutrition, transport, response, sexual reproduction in flowering plants, plant adaptations, biodiversity, ecosystems, environmental sustainability, inheritance, variation and genetic technology. Each chapter has notes, diagrams, practice questions and flashcards.',
    },
  },
  {
    slug: 'science',
    name: { bm: 'Sains', en: 'Science' },
    code: 'SCI',
    icon: 'Microscope',
    form: 'form-5',
    dlp: true,
    active: true,
    accent: 'from-teal-700 to-teal-500',
    blurb: {
      bm: 'Nota Sains Tingkatan 5 ikut KSSM (DLP): mikroorganisma, nutrisi dan teknologi makanan, kelestarian alam sekitar, kadar tindak balas, sebatian karbon, elektrokimia, cahaya dan optik, daya dan tekanan, serta teknologi angkasa lepas. Setiap bab ada nota dwibahasa, gambar rajah, soalan latihan dan flashcard.',
      en: 'Form 5 Science notes for KSSM (DLP): microorganisms, nutrition and food technology, environmental sustainability, rate of reaction, carbon compounds, electrochemistry, light and optics, force and pressure, and space technology. Every chapter has bilingual notes, diagrams, practice questions and flashcards.',
    },
  },
  {
    slug: 'pendidikan-islam',
    name: { bm: 'Pendidikan Islam', en: 'Islamic Studies' },
    code: 'PI',
    icon: 'Moon',
    form: 'form-5',
    dlp: false,
    active: true,
    blurb: {
      bm: 'Nota Pendidikan Islam Tingkatan 5 ikut KSSM: bacaan dan hafazan surah at-Taubah serta al-Hasyr, hukum tajwid, hadis, akidah Ahl al-Sunnah wa al-Jamaah, solat sunat, perkahwinan, faraid, jenayah, Kerajaan Uthmaniyah dan akhlak. Ayat al-Quran dan hadis ditulis dalam tulisan Arab, dengan maksud, inti sari dan tip hafazan.',
      en: 'Form 5 Islamic Studies notes for KSSM: recitation and memorisation of Surah at-Taubah and al-Hasyr, tajwid, hadith, Ahl al-Sunnah wa al-Jamaah creed, sunnah prayers, marriage, faraid, offences, the Ottoman Empire and akhlaq. Quranic verses and hadith are set in Arabic with translation, key points and memorisation tips.',
    },
  },
  {
    slug: 'ekonomi',
    name: { bm: 'Ekonomi', en: 'Economics' },
    code: 'EKO',
    icon: 'LineChart',
    form: 'form-5',
    dlp: false,
    active: true,
    blurb: {
      bm: 'Nota Ekonomi Tingkatan 5 ikut KSSM: ekonomi dan kerajaan, penunjuk ekonomi, dasar ekonomi, globalisasi, perdagangan antarabangsa dan kadar pertukaran asing. Ada soalan latihan dan flashcard.',
      en: 'Form 5 Economics notes for KSSM: the role of government, economic indicators, policy, globalisation, international trade and exchange rates. Includes practice questions and flashcards.',
    },
  },
  {
    slug: 'ekonomi-t4',
    name: { bm: 'Ekonomi', en: 'Economics' },
    code: 'EKO',
    icon: 'LineChart',
    form: 'form-4',
    dlp: false,
    active: true,
    blurb: {
      bm: 'Nota Ekonomi Tingkatan 4 ikut KSSM: pengenalan kepada ekonomi, pasaran, wang dan bank, serta pengeluaran. Ada soalan latihan dan flashcard.',
      en: 'Form 4 Economics notes for KSSM: introduction to economics, markets, money and banking, and production. Includes practice questions and flashcards.',
    },
  },
  {
    slug: 'pendidikan-moral-t4',
    name: { bm: 'Pendidikan Moral', en: 'Moral Education' },
    code: 'PM',
    icon: 'HeartHandshake',
    form: 'form-4',
    dlp: false,
    active: true,
    accent: 'from-rose-700 to-rose-500',
    blurb: {
      bm: 'Nota Pendidikan Moral Tingkatan 4 ikut KSSM, daripada norma masyarakat hingga kedaulatan negara tanggungjawab bersama, dengan ringkasan dan soalan lazim peperiksaan.',
      en: 'Form 4 Moral Education notes for KSSM, from social norms to shared responsibility for national sovereignty, with summaries and exam-style questions.',
    },
  },
  {
    slug: 'pendidikan-moral',
    name: { bm: 'Pendidikan Moral', en: 'Moral Education' },
    code: 'PM',
    icon: 'HeartHandshake',
    form: 'form-5',
    dlp: false,
    active: true,
    accent: 'from-rose-700 to-rose-500',
    blurb: {
      bm: 'Nota Pendidikan Moral Tingkatan 5 ikut KSSM, daripada norma masyarakat global hingga Malaysia dalam hubungan antarabangsa, dengan ringkasan dan soalan lazim peperiksaan.',
      en: 'Form 5 Moral Education notes for KSSM, from global social norms to Malaysia in international relations, with summaries and exam-style questions.',
    },
  },
]

// Human label for a form id, e.g. 'form-4' -> 'Form 4'.
// Falls back to the raw id so an unknown form never renders as blank.
export function formLabel(formId, lang = 'en') {
  const f = FORMS.find((x) => x.id === formId)
  if (!f) return formId
  return lang === 'bm' || lang === 'ms' ? f.bmLabel : f.label
}
