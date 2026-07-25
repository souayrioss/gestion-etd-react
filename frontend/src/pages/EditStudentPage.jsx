import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { studentApi } from '../api/studentApi'
import AlertMessage from '../components/common/AlertMessage'
import Button from '../components/common/Button'
import LoadingSpinner from '../components/common/LoadingSpinner'
import PageHeader from '../components/layout/PageHeader'
import StudentForm from '../components/students/StudentForm'
import {
  getApiErrorMessage,
  getValidationErrors,
} from '../utils/apiErrorUtils'

export default function EditStudentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const numericId = Number(id)
  const isValidId = Number.isInteger(numericId) && numericId > 0
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [canRetry, setCanRetry] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [serverValidationErrors, setServerValidationErrors] = useState({})

  const loadStudent = useCallback(async () => {
    setStudent(null)
    setLoadError('')
    setCanRetry(false)

    if (!isValidId) {
      setLoadError('L’identifiant de l’étudiant est invalide.')
      setLoading(false)
      return
    }

    setLoading(true)

    try {
      const response = await studentApi.getById(numericId)
      setStudent(response.data)
    } catch (apiError) {
      if (apiError.response?.status === 404) {
        setLoadError('Étudiant introuvable.')
      } else {
        setLoadError(getApiErrorMessage(
          apiError,
          'Impossible de charger l’étudiant.',
          'Impossible de charger l’étudiant. Vérifiez la connexion au serveur.',
        ))
        setCanRetry(true)
      }
    } finally {
      setLoading(false)
    }
  }, [isValidId, numericId])

  useEffect(() => {
    loadStudent()
  }, [loadStudent])

  const handleSubmit = async (payload) => {
    if (submitting || !student) return

    setSubmitting(true)
    setSubmitError('')
    setServerValidationErrors({})

    try {
      await studentApi.update(numericId, payload)
      navigate('/students', {
        state: {
          successMessage: 'L’étudiant a été modifié avec succès.',
        },
      })
    } catch (apiError) {
      setServerValidationErrors(getValidationErrors(apiError))

      if (apiError.response?.status === 404) {
        setSubmitError('Cet étudiant n’existe plus.')
      } else {
        setSubmitError(getApiErrorMessage(
          apiError,
          'Impossible de modifier l’étudiant.',
          'Impossible de modifier l’étudiant. Vérifiez la connexion au serveur.',
        ))
      }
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
      <PageHeader
        title="Modifier un étudiant"
        description="Mettez à jour les informations de l’étudiant."
      />

      {loading ? (
        <section className="card mx-auto max-w-4xl">
          <LoadingSpinner
            label="Chargement de l’étudiant"
            className="min-h-64"
          />
        </section>
      ) : loadError ? (
        <section className="card mx-auto max-w-4xl p-5 sm:p-7">
          <AlertMessage
            type="error"
            title="Chargement impossible"
            message={loadError}
          />
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button variant="secondary" onClick={() => navigate('/students')}>
              Revenir à la liste
            </Button>
            {canRetry && (
              <Button onClick={loadStudent}>Réessayer</Button>
            )}
          </div>
        </section>
      ) : student ? (
        <StudentForm
          initialValues={student}
          onSubmit={handleSubmit}
          submitLabel="Enregistrer les modifications"
          loading={submitting}
          serverError={submitError}
          validationErrors={serverValidationErrors}
          onFieldChange={clearFieldError}
          onCancel={() => navigate('/students')}
          mode="edit"
        />
      ) : null}
    </>
  )
}
