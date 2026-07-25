import { useRef, useState } from 'react'
import AlertMessage from '../common/AlertMessage'
import Button from '../common/Button'
import FormField from '../common/FormField'
import { CLASSES } from '../../constants/classes'
import {
  EMPTY_STUDENT_FORM,
  getYesterdayDate,
  normalizeStudentPayload,
  validateStudentForm,
} from '../../utils/studentValidation'

export default function StudentForm({
  initialValues = EMPTY_STUDENT_FORM,
  onSubmit,
  submitLabel,
  loading = false,
  serverError = '',
  validationErrors = {},
  onFieldChange,
  onCancel,
  mode = 'add',
}) {
  const submissionLock = useRef(false)
  const [formData, setFormData] = useState(() => ({
    ...EMPTY_STUDENT_FORM,
    ...initialValues,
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

    const nextErrors = validateStudentForm(formData)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    submissionLock.current = true

    try {
      Promise.resolve(onSubmit(normalizeStudentPayload(formData)))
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
    <form
      className="card mx-auto max-w-4xl p-5 sm:p-7"
      onSubmit={handleSubmit}
      noValidate
      aria-label={mode === 'edit'
        ? 'Formulaire de modification d’un étudiant'
        : 'Formulaire d’ajout d’un étudiant'}
    >
      {serverError && (
        <AlertMessage
          type="error"
          title="Enregistrement impossible"
          message={serverError}
          className="mb-6"
        />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Code étudiant"
          name="code"
          type="text"
          value={formData.code}
          onChange={handleChange}
          placeholder="ETU-001"
          autoComplete="off"
          required
          error={getFieldError('code')}
        />

        <FormField
          as="select"
          label="Classe"
          name="className"
          value={formData.className}
          onChange={handleChange}
          required
          error={getFieldError('className')}
        >
          <option value="" disabled>Sélectionner une classe</option>
          {CLASSES.map((className) => (
            <option key={className} value={className}>{className}</option>
          ))}
        </FormField>

        <FormField
          label="Prénom"
          name="firstName"
          type="text"
          value={formData.firstName}
          onChange={handleChange}
          placeholder="Sara"
          autoComplete="given-name"
          required
          error={getFieldError('firstName')}
        />

        <FormField
          label="Nom"
          name="lastName"
          type="text"
          value={formData.lastName}
          onChange={handleChange}
          placeholder="Benali"
          autoComplete="family-name"
          required
          error={getFieldError('lastName')}
        />

        <FormField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="sara.benali@example.com"
          autoComplete="email"
          required
          error={getFieldError('email')}
        />

        <FormField
          label="Date de naissance"
          name="birthDate"
          type="date"
          value={formData.birthDate}
          onChange={handleChange}
          max={getYesterdayDate()}
          required
          error={getFieldError('birthDate')}
        />
      </div>

      <div className="mt-7 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <Button
          type="button"
          variant="secondary"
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
