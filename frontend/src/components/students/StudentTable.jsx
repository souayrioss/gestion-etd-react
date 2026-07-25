import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDate, getStudentFullName, getStudentInitials } from '../../utils/studentUtils'
import Button from '../common/Button'

export default function StudentTable({ students, onDelete, deletingStudentId }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="table-cell">Code</th>
            <th className="table-cell">Étudiant</th>
            <th className="table-cell">Email</th>
            <th className="table-cell">Date de naissance</th>
            <th className="table-cell">Classe</th>
            <th className="table-cell text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const fullName = getStudentFullName(student)
            const isDeleting = deletingStudentId === student.id

            return (
              <tr
                key={student.id}
                className={`border-t border-slate-100 transition-colors hover:bg-slate-50/70 ${
                  isDeleting ? 'opacity-50' : ''
                }`}
              >
                <td className="table-cell font-semibold text-indigo-600">{student.code || '—'}</td>
                <td className="table-cell">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                      {getStudentInitials(student)}
                    </span>
                    <span className="font-semibold text-slate-800">{fullName}</span>
                  </div>
                </td>
                <td className="table-cell text-slate-600">{student.email || '—'}</td>
                <td className="table-cell text-slate-600">{formatDate(student.birthDate)}</td>
                <td className="table-cell text-slate-600">{student.className || '—'}</td>
                <td className="table-cell">
                  <div className="flex justify-end gap-1">
                    <Link
                      aria-label={`Consulter ${fullName}`}
                      title="Consulter"
                      className="icon-button"
                      to={`/students/${student.id}`}
                    >
                      <Eye size={17} aria-hidden="true" />
                    </Link>
                    <Link
                      aria-label={`Modifier ${fullName}`}
                      title="Modifier"
                      className="icon-button"
                      to={`/students/${student.id}/edit`}
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      loading={isDeleting}
                      className="size-9 px-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      aria-label={`Supprimer ${fullName}`}
                      title="Supprimer"
                      onClick={() => onDelete(student)}
                    >
                      {!isDeleting && <Trash2 size={17} aria-hidden="true" />}
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
