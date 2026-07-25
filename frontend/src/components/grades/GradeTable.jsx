import { Pencil, Trash2 } from 'lucide-react'
import { formatExamDate, formatGrade } from '../../utils/gradeUtils'
import {
  getStudentFullName,
  getStudentInitials,
} from '../../utils/studentUtils'
import Button from '../common/Button'

export default function GradeTable({
  grades,
  onEdit,
  onDelete,
  deletingGradeId,
  showStudentColumn = true,
}) {
  return (
    <div className="overflow-x-auto">
      <table
        className={`w-full text-left text-sm ${
          showStudentColumn ? 'min-w-[950px]' : 'min-w-[650px]'
        }`}
      >
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {showStudentColumn && (
              <>
                <th className="table-cell">Étudiant</th>
                <th className="table-cell">Code</th>
              </>
            )}
            <th className="table-cell">Matière</th>
            <th className="table-cell">Note</th>
            <th className="table-cell">Type</th>
            <th className="table-cell">Date</th>
            <th className="table-cell text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {grades.map((grade) => {
            const fullName = getStudentFullName(grade.student)
            const isDeleting = deletingGradeId === grade.id

            return (
              <tr
                key={grade.id}
                className={`border-t border-slate-100 transition-colors hover:bg-slate-50/70 ${
                  isDeleting ? 'opacity-50' : ''
                }`}
              >
                {showStudentColumn && (
                  <>
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                          {getStudentInitials(grade.student)}
                        </span>
                        <span className="font-semibold text-slate-800">{fullName}</span>
                      </div>
                    </td>
                    <td className="table-cell font-semibold text-indigo-600">
                      {grade.student?.code || '—'}
                    </td>
                  </>
                )}
                <td className="table-cell text-slate-600">
                  {grade.subjectName || '—'}
                </td>
                <td className="table-cell font-bold text-slate-800">
                  {formatGrade(grade.value)}
                </td>
                <td className="table-cell text-slate-600">
                  {grade.examType || '—'}
                </td>
                <td className="table-cell text-slate-600">
                  {formatExamDate(grade.examDate)}
                </td>
                <td className="table-cell">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isDeleting}
                      className="size-9 px-0"
                      aria-label={`Modifier la note de ${grade.subjectName} de ${fullName}`}
                      title="Modifier"
                      onClick={() => onEdit(grade)}
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      loading={isDeleting}
                      className="size-9 px-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      aria-label={`Supprimer la note de ${grade.subjectName} de ${fullName}`}
                      title="Supprimer"
                      onClick={() => onDelete(grade)}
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
