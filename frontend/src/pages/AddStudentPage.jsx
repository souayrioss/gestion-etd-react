import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { studentApi } from '../api/studentApi'
import PageHeader from '../components/layout/PageHeader'
import StudentForm from '../components/students/StudentForm'
import {
  getApiErrorMessage,
  getValidationErrors,
} from '../utils/apiErrorUtils'

export default function AddStudentPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [serverValidationErrors, setServerValidationErrors] = useState({})

  const handleSubmit = async (payload) => {
    if (submitting) return

    setSubmitting(true)
    setError('')
    setServerValidationErrors({})

    try {
      await studentApi.create(payload)
      navigate('/students', {
        state: {
          successMessage: 'L’étudiant a été ajouté avec succès.',
        },
      })
    } catch (apiError) {
      setServerValidationErrors(getValidationErrors(apiError))
      setError(getApiErrorMessage(
        apiError,
        'Impossible d’enregistrer l’étudiant.',
        'Impossible d’enregistrer l’étudiant. Vérifiez que le backend est démarré.',
      ))
    } finally {
      setSubmitting(false)
    }
  }

  const clearFieldError = (fieldName) => {
    setServerValidationErrors((current) => {
      if (!current[fieldName]) return current
      const nextErrors = { ...current }
      delete nextErrors[fieldName]
      return nextErrors
    })
  }

  return (
    <>
      <PageHeader title="Ajouter un étudiant" description="Renseignez les informations du nouvel étudiant." />
      <StudentForm
        onSubmit={handleSubmit}
        submitLabel="Ajouter l’étudiant"
        loading={submitting}
        serverError={error}
        validationErrors={serverValidationErrors}
        onFieldChange={clearFieldError}
        onCancel={() => navigate('/students')}
        mode="add"
      />
    </>
  )
}
