import { ArrowRight, Plus, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'
import {
  getStudentFullName,
  getStudentInitials,
} from '../../utils/studentUtils'
import EmptyState from '../common/EmptyState'
import StatusBadge from '../common/StatusBadge'

export default function RecentStudents({ studentResults, className }) {
  return (
    <section
      className={cn('card overflow-hidden', className)}
      aria-labelledby="recent-students-title"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">
        <div>
          <h2 id="recent-students-title" className="font-bold text-slate-900">
            Derniers étudiants
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Les cinq identifiants les plus récents.
          </p>
        </div>
        {studentResults.length > 0 && (
          <Link
            to="/students"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            Voir tous les étudiants <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>

      {studentResults.length === 0 ? (
        <EmptyState
          icon={UserRound}
          title="Aucun étudiant enregistré"
          description="Ajoutez un étudiant pour le retrouver dans cette liste."
          action={
            <Link to="/students/add" className="btn-primary">
              <Plus size={18} aria-hidden="true" /> Ajouter un étudiant
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {studentResults.map((result) => {
            const { student, status } = result
            const fullName = getStudentFullName(student)

            return (
              <li key={student.id}>
                <Link
                  to={`/students/${student.id}`}
                  aria-label={`Consulter la fiche de ${fullName}`}
                  className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:px-6"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700">
                    {getStudentInitials(student)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-800">
                      {fullName}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">
                      {student.code || 'Sans code'} · {student.className || 'Classe non renseignée'}
                    </span>
                  </span>
                  <StatusBadge status={status} className="shrink-0" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
