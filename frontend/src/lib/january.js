import { cleanDeadlines, examDay, spmYears, withExamDate, EXAM_ID } from './deadlines.js'
import { subjectName } from './subject-name.js'

// Eight SPM 2026 papers were moved to 11 to 18 January 2027 by Lembaga
// Peperiksaan (announced 5 December 2026). Whoever sits them counts down to
// those days, not to next December. After the last one nothing here shows.
const ID = 'january-2027-'
const PAPERS = [
  { key: 'mathematics', subject: 'Mathematics', papers: [2], date: '2027-01-11' },
  { key: 'science', subject: 'Science', papers: [1, 2], date: '2027-01-12' },
  { key: 'physics', subject: 'Physics', papers: [1], date: '2027-01-12' },
  { key: 'history', subject: 'History', papers: [1], date: '2027-01-13' },
  { key: 'business', subject: 'Business', papers: [2], date: '2027-01-13' },
  { key: 'biology', subject: 'Biology', papers: [1, 2], date: '2027-01-18' },
].map((row) => ({ ...row, id: ID + row.key }))

const byId = new Map(PAPERS.map((row) => [row.id, row]))

export const januaryPapers = (today) => PAPERS.filter((row) => row.date >= today)
export const januaryPaper = (id) => byId.get(id) ?? null
export const isJanuary = (item) => byId.has(item?.id)

// "Biology Paper 1 and 2", in the page's language.
export function januaryTitle(row, t, lang) {
  return t(row.papers.length > 1 ? 'jan_papers' : 'jan_paper', { subject: subjectName(row.subject, lang), n: row.papers[0], m: row.papers[1] })
}

// These papers' names follow the language too.
export function januaryName(item, t, lang) {
  const row = byId.get(item?.id)
  return row ? { ...item, title: januaryTitle(row, t, lang) } : item
}

// The list with exactly the picked papers in it. They stand in for the December
// date the site starts with; a date the student set is kept. With none picked
// that starting date comes back.
export function withJanuary(list, picked, { t, lang, now = new Date() }) {
  const others = list.filter((item) => !isJanuary(item))
  if (!picked.length) {
    if (others.length === list.length || others.some((item) => item.id === EXAM_ID)) return cleanDeadlines(others)
    return withExamDate(others, examDay(spmYears(now)[0]), t('deadline_spm'))
  }
  const starts = spmYears(now).map(examDay)
  return cleanDeadlines([
    ...others.filter((item) => item.id !== EXAM_ID || !starts.includes(item.date)),
    ...PAPERS.filter((row) => picked.includes(row.id)).map((row) => ({ id: row.id, title: januaryTitle(row, t, lang), date: row.date })),
  ])
}
