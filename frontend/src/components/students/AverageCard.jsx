import { BarChart3 } from 'lucide-react'
import {
  calculateAverage,
  formatGrade,
  getStudentStatus,
} from '../../utils/gradeUtils'
import StatusBadge from '../common/StatusBadge'

export default function AverageCard({ grades }) {
  const average = calculateAverage(grades)
  const hasGrades = grades.length > 0
  const status = getStudentStatus(average, hasGrades)
  const countLabel = `${grades.length} note${grades.length > 1 ? 's' : ''}`

  return (
    <section className="card p-5 sm:p-6" aria-labelledby="average-title">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="average-title"
            className="text-sm font-semibold text-slate-500"
          >
            Moyenne générale
          </h2>
          <p className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            {average === null ? '—' : formatGrade(average)}
          </p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
          <BarChart3 size={22} aria-hidden="true" />
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <StatusBadge status={status} />
        <span className="text-sm font-medium text-slate-500">{countLabel}</span>
      </div>

      <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
        Un étudiant est admis lorsque sa moyenne est supérieure ou égale à 10/20.
        Toutes les notes ont le même poids.
      </p>
    </section>
  )
}
