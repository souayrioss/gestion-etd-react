import { CalendarDays, Mail, School } from 'lucide-react'
import {
  formatDate,
  getStudentFullName,
  getStudentInitials,
} from '../../utils/studentUtils'

export default function StudentDetailsCard({ student }) {
  return (
    <section className="card overflow-hidden" aria-labelledby="student-information-title">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:p-6">
        <div
          className="grid size-16 shrink-0 place-items-center rounded-2xl bg-indigo-100 text-xl font-bold text-indigo-700"
          aria-hidden="true"
        >
          {getStudentInitials(student)}
        </div>
        <div className="min-w-0">
          <h2
            id="student-information-title"
            className="break-words text-xl font-bold text-slate-900"
          >
            {getStudentFullName(student)}
          </h2>
          <p className="mt-1 text-sm font-semibold text-indigo-600">
            {student.code || '—'}
          </p>
        </div>
      </div>

      <dl className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <Mail size={15} aria-hidden="true" /> Email
          </dt>
          <dd className="mt-2 break-all text-sm font-medium text-slate-700">
            {student.email || '—'}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <CalendarDays size={15} aria-hidden="true" /> Date de naissance
          </dt>
          <dd className="mt-2 text-sm font-medium text-slate-700">
            {formatDate(student.birthDate)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <School size={15} aria-hidden="true" /> Classe
          </dt>
          <dd className="mt-2 text-sm font-medium text-slate-700">
            {student.className || '—'}
          </dd>
        </div>
      </dl>
    </section>
  )
}
