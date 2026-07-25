import { useRef, useState } from 'react'
import { EXAM_TYPES } from '../../constants/examTypes'
import { SUBJECTS } from '../../constants/subjects'
import {
  EMPTY_GRADE_FORM,
  getTodayInputValue,
  normalizeGradePayload,
  validateGradeForm,
} from '../../utils/gradeValidation'
import { getStudentFullName } from '../../utils/studentUtils'
import AlertMessage from '../common/AlertMessage'
import Button from '../common/Button'
import FormField from '../common/FormField'

export default function GradeForm({
  initialValues = EMPTY_GRADE_FORM,
  students,
  onSubmit,
  onCancel,
  submitLabel,
  loading = false,
  serverError = '',
  validationErrors = {},
  onFieldChange,
  fixedStudentId,
}) {
  const hasFixedStudent = fixedStudentId !== undefined
    && fixedStudentId !== null
  const fixedStudent = hasFixedStudent
    ? students.find((student) => Number(student.id) === Number(fixedStudentId))
    : null
  const submissionLock = useRef(false)
  const [formData, setFormData] = useState(() => ({
    ...EMPTY_GRADE_FORM,
    ...initialValues,
    ...(hasFixedStudent ? { studentId: String(fixedStudentId) } : {}),
  }))
  const [errors, setErrors] = useState({})

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
    setErrors((current) => {
      if (!current[name]) return current
      const nextErrors = { ...current }
      delete nextErrors[name]
      return nextErrors
    })
    onFieldChange?.(name)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (loading || submissionLock.current) return

    const valuesToSubmit = hasFixedStudent
      ? { ...formData, studentId: String(fixedStudentId) }
      : formData
    const nextErrors = validateGradeForm(valuesToSubmit, students)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    submissionLock.current = true

    try {
      Promise.resolve(onSubmit(normalizeGradePayload(valuesToSubmit)))
        .then(() => {
          submissionLock.current = false
        }, () => {
          submissionLock.current = false
        })
    } catch (submissionError) {
      submissionLock.current = false
      throw submissionError
    }
  }

  const getFieldError = (fieldName) =>
    errors[fieldName] || validationErrors[fieldName]

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <AlertMessage
          type="error"
          title="Enregistrement impossible"
          message={serverError}
          className="mb-5"
        />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {hasFixedStudent ? (
          <div className="sm:col-span-2">
            <label
              htmlFor="fixedStudent"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Étudiant<span className="text-rose-500">*</span>
            </label>
            <input
              id="fixedStudent"
              type="text"
              readOnly
              value={fixedStudent
                ? `${fixedStudent.code || 'Sans code'} — ${getStudentFullName(fixedStudent)}`
                : 'Étudiant indisponible'}
              aria-invalid={Boolean(getFieldError('studentId'))}
              aria-describedby={getFieldError('studentId')
                ? 'fixedStudent-error'
                : undefined}
              className="input cursor-not-allowed bg-slate-50 text-slate-600"
            />
            <input
              type="hidden"
              name="studentId"
              value={formData.studentId}
              readOnly
            />
            {getFieldError('studentId') && (
              <p
                id="fixedStudent-error"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {getFieldError('studentId')}
              </p>
            )}
          </div>
        ) : (
          <FormField
            as="select"
            label="Étudiant"
            name="studentId"
            value={formData.studentId}
            onChange={handleChange}
            required
            error={getFieldError('studentId')}
            className="sm:col-span-2"
          >
            <option value="" disabled>Sélectionner un étudiant</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.code || 'Sans code'} — {getStudentFullName(student)}
              </option>
            ))}
          </FormField>
        )}

        <FormField
          as="select"
          label="Matière"
          name="subjectName"
          value={formData.subjectName}
          onChange={handleChange}
          required
          error={getFieldError('subjectName')}
        >
          <option value="" disabled>Sélectionner une matière</option>
          {SUBJECTS.map((subject) => (
            <option key={subject} value={subject}>{subject}</option>
          ))}
        </FormField>

        <FormField
          label="Note"
          name="value"
          type="number"
          value={formData.value}
          onChange={handleChange}
          min="0"
          max="20"
          step="0.25"
          placeholder="15,5"
          inputMode="decimal"
          required
          error={getFieldError('value')}
        />

        <FormField
          as="select"
          label="Type d’examen"
          name="examType"
          value={formData.examType}
          onChange={handleChange}
          required
          error={getFieldError('examType')}
        >
          <option value="" disabled>Sélectionner un type</option>
          {EXAM_TYPES.map((examType) => (
            <option key={examType} value={examType}>{examType}</option>
          ))}
        </FormField>

        <FormField
          label="Date de l’examen"
          name="examDate"
          type="date"
          value={formData.examDate}
          onChange={handleChange}
          max={getTodayInputValue()}
          required
          error={getFieldError('examDate')}
        />
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          className="w-full sm:w-auto"
          onClick={onCancel}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          loading={loading}
          className="w-full sm:w-auto"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
