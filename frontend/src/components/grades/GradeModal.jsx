import { X } from 'lucide-react'
import { useEffect, useId } from 'react'
import { getGradeFormValues } from '../../utils/gradeValidation'
import GradeForm from './GradeForm'

export default function GradeModal({
  isOpen,
  mode,
  grade,
  students,
  loading,
  serverError,
  validationErrors,
  onFieldChange,
  onSubmit,
  onClose,
  fixedStudentId,
}) {
  const titleId = useId()
  const isEditing = mode === 'edit'
  const title = isEditing ? 'Modifier la note' : 'Ajouter une note'

  useEffect(() => {
    if (!isOpen) return undefined

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) onClose()
    }

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, loading, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 id={titleId} className="text-lg font-bold text-slate-900">
              {title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {isEditing
                ? 'Mettez à jour les informations de cette note.'
                : 'Renseignez les informations de la nouvelle note.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer la modale"
            disabled={loading}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <GradeForm
            key={`${grade?.id ?? 'add'}-${fixedStudentId ?? 'selectable'}`}
            initialValues={getGradeFormValues(grade)}
            students={students}
            onSubmit={onSubmit}
            onCancel={onClose}
            submitLabel={isEditing ? 'Enregistrer les modifications' : 'Ajouter la note'}
            loading={loading}
            serverError={serverError}
            validationErrors={validationErrors}
            onFieldChange={onFieldChange}
            fixedStudentId={fixedStudentId}
          />
        </div>
      </div>
    </div>
  )
}
