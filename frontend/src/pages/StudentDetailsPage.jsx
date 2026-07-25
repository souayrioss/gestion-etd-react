import {
  ArrowLeft,
  BookOpen,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { gradeApi } from '../api/gradeApi'
import { studentApi } from '../api/studentApi'
import AlertMessage from '../components/common/AlertMessage'
import Button from '../components/common/Button'
import ConfirmModal from '../components/common/ConfirmModal'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import GradeModal from '../components/grades/GradeModal'
import GradeTable from '../components/grades/GradeTable'
import PageHeader from '../components/layout/PageHeader'
import AverageCard from '../components/students/AverageCard'
import StudentDetailsCard from '../components/students/StudentDetailsCard'
import { getApiErrorMessage, getValidationErrors } from '../utils/apiErrorUtils'
import { getStudentFullName } from '../utils/studentUtils'

function parseStudentId(value) {
  if (!/^\d+$/.test(value ?? '')) return null

  const parsedValue = Number(value)
  return Number.isSafeInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : null
}

export default function StudentDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const studentId = parseStudentId(id)

  const [student, setStudent] = useState(null)
  const [grades, setGrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [loadErrorKind, setLoadErrorKind] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false)
  const [gradeModalMode, setGradeModalMode] = useState('add')
  const [selectedGrade, setSelectedGrade] = useState(null)
  const [submittingGrade, setSubmittingGrade] = useState(false)
  const [gradeSubmitError, setGradeSubmitError] = useState('')
  const [gradeValidationErrors, setGradeValidationErrors] = useState({})

  const [gradeToDelete, setGradeToDelete] = useState(null)
  const [deletingGradeId, setDeletingGradeId] = useState(null)
  const [isStudentDeleteModalOpen, setIsStudentDeleteModalOpen] = useState(false)
  const [deletingStudent, setDeletingStudent] = useState(false)

  const showMissingStudent = useCallback((message = 'Étudiant introuvable.') => {
    setStudent(null)
    setGrades([])
    setLoadErrorKind('notFound')
    setLoadError(message)
    setIsGradeModalOpen(false)
    setSelectedGrade(null)
  }, [])

  const loadStudentDetails = useCallback(async () => {
    if (studentId === null) {
      setStudent(null)
      setGrades([])
      setLoading(false)
      setLoadErrorKind('invalid')
      setLoadError('L’identifiant de l’étudiant est invalide.')
      return
    }

    setLoading(true)
    setLoadError('')
    setLoadErrorKind('')

    try {
      const studentResponse = await studentApi.getById(studentId)
      const gradesResponse = await gradeApi.getByStudent(studentId)

      setStudent(studentResponse.data)
      setGrades(Array.isArray(gradesResponse.data) ? gradesResponse.data : [])
    } catch (apiError) {
      setStudent(null)
      setGrades([])

      if (apiError.response?.status === 404) {
        setLoadErrorKind('notFound')
        setLoadError('Étudiant introuvable.')
      } else {
        setLoadErrorKind('load')
        setLoadError(getApiErrorMessage(
          apiError,
          'Impossible de charger les informations de l’étudiant.',
          'Impossible de charger les informations de l’étudiant. Vérifiez que le backend est démarré.',
        ))
      }
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    loadStudentDetails()
  }, [loadStudentDetails])

  const sortedGrades = useMemo(() => [...grades].sort((firstGrade, secondGrade) => {
    const dateComparison = String(secondGrade.examDate ?? '')
      .localeCompare(String(firstGrade.examDate ?? ''))
    return dateComparison
      || Number(secondGrade.id ?? 0) - Number(firstGrade.id ?? 0)
  }), [grades])

  const gradeCountLabel = `${grades.length} note${grades.length > 1 ? 's' : ''}`

  const clearGradeSubmissionErrors = () => {
    setGradeSubmitError('')
    setGradeValidationErrors({})
  }

  const openAddGradeModal = () => {
    if (!student) return
    setGradeModalMode('add')
    setSelectedGrade(null)
    clearGradeSubmissionErrors()
    setActionError('')
    setSuccessMessage('')
    setIsGradeModalOpen(true)
  }

  const openEditGradeModal = (grade) => {
    setGradeModalMode('edit')
    setSelectedGrade(grade)
    clearGradeSubmissionErrors()
    setActionError('')
    setSuccessMessage('')
    setIsGradeModalOpen(true)
  }

  const closeGradeModal = () => {
    if (submittingGrade) return
    setIsGradeModalOpen(false)
    setSelectedGrade(null)
    clearGradeSubmissionErrors()
  }

  const handleGradeSubmit = async (payload) => {
    if (
      !student
      || submittingGrade
      || (gradeModalMode === 'edit' && !selectedGrade)
    ) return

    setSubmittingGrade(true)
    clearGradeSubmissionErrors()

    const finalPayload = {
      ...payload,
      studentId: student.id,
    }

    try {
      if (gradeModalMode === 'edit') {
        const response = await gradeApi.update(selectedGrade.id, finalPayload)
        setGrades((currentGrades) => currentGrades.map((grade) =>
          grade.id === response.data.id ? response.data : grade))
        setSuccessMessage('La note a été modifiée avec succès.')
      } else {
        const response = await gradeApi.create(finalPayload)
        setGrades((currentGrades) => [response.data, ...currentGrades])
        setSuccessMessage('La note a été ajoutée avec succès.')
      }

      setIsGradeModalOpen(false)
      setSelectedGrade(null)
    } catch (apiError) {
      setGradeValidationErrors(getValidationErrors(apiError))

      if (apiError.response?.status === 404) {
        const backendMessage = apiError.response?.data?.message ?? ''

        if (backendMessage.startsWith('Note introuvable')) {
          if (selectedGrade) {
            setGrades((currentGrades) =>
              currentGrades.filter((grade) => grade.id !== selectedGrade.id))
          }
          setIsGradeModalOpen(false)
          setSelectedGrade(null)
          setActionError(
            'Cette note n’existe plus. Les informations ont été actualisées.',
          )
        } else {
          showMissingStudent('Cet étudiant n’existe plus.')
        }
      } else {
        setGradeSubmitError(getApiErrorMessage(
          apiError,
          'Impossible d’enregistrer la note.',
          'Impossible d’enregistrer la note. Vérifiez que le backend est démarré.',
        ))
      }
    } finally {
      setSubmittingGrade(false)
    }
  }

  const clearGradeFieldError = (fieldName) => {
    setGradeValidationErrors((currentErrors) => {
      if (!currentErrors[fieldName]) return currentErrors

      const nextErrors = { ...currentErrors }
      delete nextErrors[fieldName]
      return nextErrors
    })
  }

  const openDeleteGradeModal = (grade) => {
    setGradeToDelete(grade)
    setActionError('')
    setSuccessMessage('')
  }

  const handleDeleteGradeConfirm = async () => {
    if (!gradeToDelete || deletingGradeId !== null) return

    const selectedGradeToDelete = gradeToDelete
    setDeletingGradeId(selectedGradeToDelete.id)
    setActionError('')

    try {
      await gradeApi.remove(selectedGradeToDelete.id)
      setGrades((currentGrades) =>
        currentGrades.filter((grade) => grade.id !== selectedGradeToDelete.id))
      setSuccessMessage('La note a été supprimée avec succès.')
    } catch (apiError) {
      if (apiError.response?.status === 404) {
        setGrades((currentGrades) =>
          currentGrades.filter((grade) => grade.id !== selectedGradeToDelete.id))
        setActionError('Cette note n’existe plus. Les informations ont été actualisées.')
      } else {
        setActionError(getApiErrorMessage(
          apiError,
          'Impossible de supprimer la note.',
          'Impossible de supprimer la note. Vérifiez que le backend est démarré.',
        ))
      }
    } finally {
      setGradeToDelete(null)
      setDeletingGradeId(null)
    }
  }

  const handleDeleteStudentConfirm = async () => {
    if (!student || deletingStudent) return

    setDeletingStudent(true)
    setActionError('')

    try {
      await studentApi.remove(student.id)
      navigate('/students', {
        state: {
          successMessage:
            'L’étudiant et ses notes ont été supprimés avec succès.',
        },
      })
    } catch (apiError) {
      setIsStudentDeleteModalOpen(false)

      if (apiError.response?.status === 404) {
        showMissingStudent('Cet étudiant n’existe plus.')
      } else {
        setActionError(getApiErrorMessage(
          apiError,
          'La suppression a échoué.',
          'La suppression a échoué. Vérifiez la connexion au serveur.',
        ))
      }
    } finally {
      setDeletingStudent(false)
    }
  }

  const headerActions = (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
      <Button
        variant="secondary"
        className="w-full sm:w-auto"
        onClick={() => navigate('/students')}
      >
        <ArrowLeft size={17} aria-hidden="true" /> Retour à la liste
      </Button>
      {student && (
        <>
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => navigate(`/students/${student.id}/edit`)}
          >
            <Pencil size={17} aria-hidden="true" /> Modifier l’étudiant
          </Button>
          <Button
            variant="danger"
            className="w-full sm:w-auto"
            onClick={() => {
              setActionError('')
              setSuccessMessage('')
              setIsStudentDeleteModalOpen(true)
            }}
          >
            <Trash2 size={17} aria-hidden="true" /> Supprimer l’étudiant
          </Button>
        </>
      )}
    </div>
  )

  return (
    <>
      <PageHeader
        title="Détails de l’étudiant"
        description={student
          ? `Consultez la fiche et les résultats de ${getStudentFullName(student)}.`
          : 'Consultez les informations et les résultats de l’étudiant.'}
        action={headerActions}
      />

      {loading ? (
        <section className="card">
          <LoadingSpinner
            label="Chargement de la fiche étudiant"
            className="min-h-72"
          />
        </section>
      ) : loadError ? (
        <section className="card p-5 sm:p-6">
          <AlertMessage
            type="error"
            title={loadErrorKind === 'invalid'
              ? 'Identifiant invalide'
              : loadErrorKind === 'notFound'
                ? 'Étudiant introuvable'
                : 'Chargement impossible'}
            message={loadError}
          />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {loadErrorKind === 'load' && (
              <Button onClick={loadStudentDetails}>Réessayer</Button>
            )}
            <Button variant="secondary" onClick={() => navigate('/students')}>
              <ArrowLeft size={17} aria-hidden="true" /> Retour aux étudiants
            </Button>
          </div>
        </section>
      ) : student ? (
        <>
          {successMessage && (
            <AlertMessage
              type="success"
              title="Opération réussie"
              message={successMessage}
              className="mb-5"
              onClose={() => setSuccessMessage('')}
            />
          )}

          {actionError && (
            <AlertMessage
              type="error"
              title="Une erreur est survenue"
              message={actionError}
              className="mb-5"
              onClose={() => setActionError('')}
            />
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <StudentDetailsCard student={student} />
            </div>
            <AverageCard grades={grades} />
          </div>

          <section className="card mt-6 overflow-hidden" aria-labelledby="student-grades-title">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <BookOpen className="text-indigo-600" size={20} aria-hidden="true" />
                  <h2 id="student-grades-title" className="font-bold text-slate-900">
                    Notes de l’étudiant
                  </h2>
                </div>
                <p className="mt-1 text-sm text-slate-500" aria-live="polite">
                  {gradeCountLabel}
                </p>
              </div>
              <Button className="w-full sm:w-auto" onClick={openAddGradeModal}>
                <Plus size={18} aria-hidden="true" /> Ajouter une note
              </Button>
            </div>

            {sortedGrades.length > 0 ? (
              <GradeTable
                grades={sortedGrades}
                onEdit={openEditGradeModal}
                onDelete={openDeleteGradeModal}
                deletingGradeId={deletingGradeId}
                showStudentColumn={false}
              />
            ) : (
              <EmptyState
                icon={BookOpen}
                title="Aucune note enregistrée"
                description="Ajoutez une première note pour calculer la moyenne de cet étudiant."
                action={
                  <Button onClick={openAddGradeModal}>
                    <Plus size={18} aria-hidden="true" /> Ajouter une note
                  </Button>
                }
              />
            )}
          </section>

          <GradeModal
            isOpen={isGradeModalOpen}
            mode={gradeModalMode}
            grade={selectedGrade}
            students={[student]}
            loading={submittingGrade}
            serverError={gradeSubmitError}
            validationErrors={gradeValidationErrors}
            onFieldChange={clearGradeFieldError}
            onSubmit={handleGradeSubmit}
            onClose={closeGradeModal}
            fixedStudentId={student.id}
          />

          <ConfirmModal
            isOpen={Boolean(gradeToDelete)}
            title="Supprimer la note"
            message={gradeToDelete
              ? `Voulez-vous vraiment supprimer la note de ${gradeToDelete.subjectName} ? Cette action est irréversible.`
              : ''}
            confirmLabel="Supprimer"
            loading={deletingGradeId !== null}
            onConfirm={handleDeleteGradeConfirm}
            onCancel={() => {
              if (deletingGradeId === null) setGradeToDelete(null)
            }}
          />

          <ConfirmModal
            isOpen={isStudentDeleteModalOpen}
            title="Supprimer l’étudiant"
            message={`Voulez-vous vraiment supprimer ${getStudentFullName(student)} ? Toutes ses notes seront également supprimées. Cette action est irréversible.`}
            confirmLabel="Supprimer l’étudiant"
            loading={deletingStudent}
            onConfirm={handleDeleteStudentConfirm}
            onCancel={() => {
              if (!deletingStudent) setIsStudentDeleteModalOpen(false)
            }}
          />
        </>
      ) : null}
    </>
  )
}
