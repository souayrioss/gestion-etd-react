import { ChartNoAxesCombined } from 'lucide-react'
import { cn } from '../../utils/cn'

const categories = [
  {
    key: 'admitted',
    label: 'Admis',
    barClassName: 'bg-emerald-500',
    dotClassName: 'bg-emerald-500',
  },
  {
    key: 'failed',
    label: 'Non admis',
    barClassName: 'bg-rose-500',
    dotClassName: 'bg-rose-500',
  },
  {
    key: 'notEvaluated',
    label: 'Non évalué',
    barClassName: 'bg-amber-400',
    dotClassName: 'bg-amber-400',
  },
]

function normalizeCount(value) {
  const count = Number(value)
  return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
}

export default function ResultsChart({
  admitted,
  failed,
  notEvaluated,
  className,
}) {
  const values = {
    admitted: normalizeCount(admitted),
    failed: normalizeCount(failed),
    notEvaluated: normalizeCount(notEvaluated),
  }
  const total = values.admitted + values.failed + values.notEvaluated
  const summary = `Répartition des résultats : ${values.admitted} admis, ${values.failed} non admis et ${values.notEvaluated} non évalué${values.notEvaluated > 1 ? 's' : ''}.`

  return (
    <section
      className={cn('card p-5 sm:p-6', className)}
      aria-labelledby="results-chart-title"
    >
      <div>
        <h2 id="results-chart-title" className="font-bold text-slate-900">
          Répartition des résultats
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Situation de l’ensemble des étudiants.
        </p>
      </div>

      {total === 0 ? (
        <div className="grid min-h-64 place-items-center text-center">
          <div>
            <span className="mx-auto grid size-12 place-items-center rounded-xl bg-slate-100 text-slate-500">
              <ChartNoAxesCombined size={23} aria-hidden="true" />
            </span>
            <p className="mt-4 font-bold text-slate-800">
              Aucun résultat disponible
            </p>
            <p className="mt-1 text-sm text-slate-500">
              La répartition apparaîtra lorsque des étudiants seront enregistrés.
            </p>
          </div>
        </div>
      ) : (
        <div
          className="mt-7 space-y-6"
          role="img"
          aria-label={summary}
        >
          {categories.map((category) => {
            const count = values[category.key]
            const percentage = Math.round((count / total) * 100)

            return (
              <div key={category.key}>
                <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                  <span className="flex min-w-0 items-center gap-2 font-semibold text-slate-700">
                    <span
                      className={cn('size-2.5 shrink-0 rounded-full', category.dotClassName)}
                      aria-hidden="true"
                    />
                    {category.label}
                  </span>
                  <span className="shrink-0 font-medium text-slate-500">
                    {count} · {percentage} %
                  </span>
                </div>
                <div
                  className="h-3 overflow-hidden rounded-full bg-slate-100"
                  aria-hidden="true"
                >
                  <div
                    className={cn('h-full rounded-full', category.barClassName)}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
