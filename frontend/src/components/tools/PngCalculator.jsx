import { GraduationCap, Minus, Plus } from 'lucide-react'
import ToolCard from './ToolCard'
import { PNG_KEY, useStoredState } from './storage'
import { useT } from '../../lib/i18n'

// SPM grade points. PNG is the plain average of these, so a lower number is a
// better result — 0.00 means every subject was an A+.
const GRADE_POINTS = [
  { grade: 'A+', point: 0 },
  { grade: 'A', point: 1 },
  { grade: 'A-', point: 2 },
  { grade: 'B+', point: 3 },
  { grade: 'B', point: 4 },
  { grade: 'C+', point: 5 },
  { grade: 'C', point: 6 },
  { grade: 'D', point: 7 },
  { grade: 'E', point: 8 },
  { grade: 'G', point: 9 },
]
const GRADES = new Set(GRADE_POINTS.map((item) => item.grade))

// Six subjects to start with, which is what most candidates sit before the
// electives are added.
const DEFAULT_GRADES = ['A+', 'A', 'A-', 'B+', 'B', 'C+']
const MAX_SUBJECTS = 12

function cleanGrades(value) {
  if (!Array.isArray(value)) return DEFAULT_GRADES
  const list = value.filter((grade) => GRADES.has(grade)).slice(0, MAX_SUBJECTS)
  return list.length ? list : DEFAULT_GRADES
}

export default function PngCalculator() {
  const { t } = useT()
  const [grades, setGrades] = useStoredState(PNG_KEY, DEFAULT_GRADES, cleanGrades)

  const points = grades.map((grade) => GRADE_POINTS.find((item) => item.grade === grade)?.point ?? 0)
  const png = points.reduce((sum, point) => sum + point, 0) / points.length

  function setGrade(index, value) {
    setGrades((list) => list.map((grade, position) => (position === index ? value : grade)))
  }

  return (
    <ToolCard
      id="png"
      icon={GraduationCap}
      tint="bg-highlight-orange"
      title={t('dash_png')}
    >
      <p className="mt-4 flex items-end gap-4">
        <span className="shrink-0 pr-1 font-hand text-[3.8rem] font-bold leading-[0.8] tabular-nums text-graphite dark:text-paper sm:text-[4.5rem]">
          {png.toFixed(2)}
        </span>
        <span className="small-print">
          {t(grades.length === 1 ? 'tools_pngOverOne' : 'tools_pngOver', { n: grades.length })}
          <span className="block">{t('tools_pngNote')}</span>
        </span>
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2">
        {grades.map((grade, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <select
              value={grade}
              onChange={(event) => setGrade(index, event.target.value)}
              aria-label={t('tools_subjectGrade', { n: index + 1 })}
              className="field"
            >
              {GRADE_POINTS.map((item) => (
                <option key={item.grade} value={item.grade}>
                  {item.grade} · {item.point}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setGrades((list) => list.filter((_, position) => position !== index))}
              disabled={grades.length === 1}
              aria-label={t('tools_removeSubject', { n: index + 1 })}
              className="tap btn btn-quiet btn-danger w-11 !px-0"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setGrades((list) => [...list, 'A-'])}
        disabled={grades.length >= MAX_SUBJECTS}
        className="tap mt-3 btn btn-quiet"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        {t('tools_addSubject')}
      </button>
    </ToolCard>
  )
}
