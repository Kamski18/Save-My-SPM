// Marks from exams sat at school, typed in by the student from a results slip.
// One entry per exam, because that is how the slip comes: a date, and a mark for
// each subject. Kept in this browser:
// { exams: [{ id, kind, name, date, total, marks: { Physics: 72 } }], targets: { Physics: 'A' } }
// Subjects are stored by their English name; anything else as it was typed.

export const EXAM_MARKS_KEY = 'sms-exam-marks'
export const EXAM_KINDS = ['mid', 'final', 'trial', 'test', 'other']
export const NO_MARKS = { exams: [], targets: {} }

const DAY = /^\d{4}-\d{2}-\d{2}$/
const MAX_TOTAL = 1000
const NAME_LENGTH = 40

// The scale schools print on their slips. SPM itself sets its cut-offs again
// every year and does not publish them, so this is a guide, and the page says so.
export const GRADES = [
  { grade: 'A+', from: 90 },
  { grade: 'A', from: 80 },
  { grade: 'A-', from: 70 },
  { grade: 'B+', from: 65 },
  { grade: 'B', from: 60 },
  { grade: 'C+', from: 55 },
  { grade: 'C', from: 50 },
  { grade: 'D', from: 45 },
  { grade: 'E', from: 40 },
  { grade: 'G', from: 0 },
]
export const TARGETS = GRADES.filter((row) => row.grade !== 'G').map((row) => row.grade)

export const percentOf = (mark, total) => Math.round((mark / total) * 100)
export const gradeOf = (percent) => GRADES.find((row) => percent >= row.from).grade
export const gradeFrom = (grade) => GRADES.find((row) => row.grade === grade)?.from ?? null

// What was typed in a mark box: null when it is empty, NaN when it cannot be a
// mark out of `total`. Half marks may use a point or a comma.
export function readMark(text, total) {
  const value = String(text ?? '').trim().replace(',', '.')
  if (!value) return null
  if (!/^\d+(\.\d+)?$/.test(value)) return NaN
  const mark = Number(value)
  return mark <= total ? mark : NaN
}

export function readTotal(text) {
  const total = readMark(text, MAX_TOTAL)
  return total > 0 ? total : NaN
}

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

function cleanExam(row, index) {
  if (!isObject(row) || !DAY.test(row.date) || Number.isNaN(Date.parse(row.date))) return null
  const total = Number(row.total)
  if (!(total > 0 && total <= MAX_TOTAL)) return null
  const marks = Object.fromEntries(
    Object.entries(isObject(row.marks) ? row.marks : {}).filter(
      ([subject, mark]) => subject.trim() && typeof mark === 'number' && mark >= 0 && mark <= total,
    ),
  )
  if (!Object.keys(marks).length) return null
  return {
    id: typeof row.id === 'string' && row.id ? row.id : `exam-${index}`,
    kind: EXAM_KINDS.includes(row.kind) ? row.kind : 'other',
    name: typeof row.name === 'string' ? row.name.trim().slice(0, NAME_LENGTH) : '',
    date: row.date,
    total,
    marks,
  }
}

// Whatever is stored, as something the page can trust: oldest exam first.
export function cleanMarks(value) {
  if (!isObject(value)) return NO_MARKS
  const exams = (Array.isArray(value.exams) ? value.exams : []).map(cleanExam).filter(Boolean)
  const targets = Object.fromEntries(
    Object.entries(isObject(value.targets) ? value.targets : {}).filter(([, grade]) => TARGETS.includes(grade)),
  )
  return { exams: exams.sort((a, b) => a.date.localeCompare(b.date)), targets }
}

export const newExamId = (now = Date.now()) => `exam-${now}-${Math.random().toString(36).slice(2, 6)}`

// Adds an exam, or replaces the one with the same id.
export function withExam(state, exam) {
  return cleanMarks({ ...state, exams: [...state.exams.filter((row) => row.id !== exam.id), exam] })
}

export const withoutExam = (state, id) => ({ ...state, exams: state.exams.filter((row) => row.id !== id) })

export function withTarget(state, subject, grade) {
  const targets = { ...state.targets }
  if (TARGETS.includes(grade)) targets[subject] = grade
  else delete targets[subject]
  return { ...state, targets }
}

// One line per subject: every mark so far as a percentage, how the newest one
// compares with the one before, and how far the target is. Weakest first, as on
// the rest of the page.
export function subjectTrends({ exams, targets }) {
  const subjects = new Map()
  for (const exam of exams) {
    for (const [subject, mark] of Object.entries(exam.marks)) {
      if (!subjects.has(subject)) subjects.set(subject, [])
      subjects.get(subject).push({ exam, mark, percent: percentOf(mark, exam.total) })
    }
  }
  return [...subjects]
    .map(([subject, points]) => {
      const last = points.at(-1).percent
      const target = targets[subject] || null
      return {
        subject,
        points,
        last,
        change: points.length > 1 ? last - points.at(-2).percent : null,
        overall: points.length > 1 ? last - points[0].percent : null,
        target,
        toGo: target ? Math.max(0, gradeFrom(target) - last) : null,
      }
    })
    .sort((a, b) => a.last - b.last || a.subject.localeCompare(b.subject))
}

// How many subjects of the newest exam went up, down or stayed, each against its
// own mark before. Null until something can be compared. Averages are left out on
// purpose: two exams rarely cover the same subjects.
export function newestChange(state) {
  const newest = state.exams.at(-1)
  if (!newest) return null
  const changes = subjectTrends(state)
    .filter((row) => row.change != null && row.points.at(-1).exam.id === newest.id)
    .map((row) => row.change)
  if (!changes.length) return null
  return {
    up: changes.filter((change) => change > 0).length,
    down: changes.filter((change) => change < 0).length,
    same: changes.filter((change) => change === 0).length,
  }
}
