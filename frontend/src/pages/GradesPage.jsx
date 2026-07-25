import { BookOpen, Plus, UserRoundPlus } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { gradeApi } from '../api/gradeApi'
import { studentApi } from '../api/studentApi'
import AlertMessage from '../components/common/AlertMessage'
import Button from '../components/common/Button'
import ConfirmModal from '../components/common/ConfirmModal'
import EmptyState from '../components/common/EmptyState'
import FilterSelect from '../components/common/FilterSelect'
import LoadingSpinner from '../components/common/LoadingSpinner'
import GradeModal from '../components/grades/GradeModal'
import GradeTable from '../components/grades/GradeTable'
import PageHeader from '../components/layout/PageHeader'
import { SUBJECTS } from '../constants/subjects'
import {
  getApiErrorMessage,
  getValidationErrors,
} from '../utils/apiErrorUtils'
import { getStudentFullName } from '../utils/studentUtils'

export default function GradesPage() {
  const navigate = useNavigate()
  const [grades, setGrades] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [selectedGrade, setSelectedGrade] = useState(null)
  const [gradeToDelete, setGradeToDelete] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingGradeId, setDeletingGradeId] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [serverValidationErrors, setServerValidationErrors] = useState({})

  const loadPageData = useCallback(async () => {
    setLoading(true)
    setLoadError('')

    try {
      const [gradesResponse, studentsResponse] = await Promise.all([
        gradeApi.getAll(),
        studentApi.getAll(),
      ])
      setGrades(Array.isArray(gradesResponse.data) ? gradesResponse.data : [])
      setStudents(
        Array.isArray(studentsResponse.data) ? studentsResponse.data : [],
      )
    } catch (apiError) {
      setLoadError(getApiErrorMessage(
        apiError,
        'Impossible de charger les notes.',
        'Impossible de charger les notes. Vérifiez que le backend est démarré, puis réessayez.',
      ))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPageData()
  }, [loadPageData])

  const studentOptions = useMemo(() => students.map((student) => ({
    value: String(student.id),
    label: `${student.code || 'Sans code'} — ${getStudentFullName(student)}`,
  })), [students])

  const filteredGrades = useMemo(() => grades
    .filter((grade) => {
      const matchesStudent = !selectedStudentId
        || String(grade.student?.id) === selectedStudentId
      const matchesSubject = !selectedSubject
        || grade.subjectName === selectedSubject
      return matchesStudent && matchesSubject
    })
    .sort((firstGrade, secondGrade) => {
      const dateComparison = String(secondGrade.examDate ?? '')
        .localeCompare(String(firstGrade.examDate ?? ''))
      return dateComparison || Number(secondGrade.id ?? 0) - Number(firstGrade.id ?? 0)
    }), [grades, selectedStudentId, selectedSubject])

  const hasActiveFilters = Boolean(selectedStudentId || selectedSubject)
  const countLabel = filteredGrades.length === grades.length
    ? `${grades.length} note${grades.length === 1 ? '' : 's'}`
    : `${filteredGrades.length} résultat${filteredGrades.length === 1 ? '' : 's'} sur ${grades.length}`

  const resetFilters = () => {
    setSelectedStudentId('')
    setSelectedSubject('')
  }

  const clearSubmissionErrors = () => {
    setSubmitError('')
    setServerValidationErrors({})
  }

  const openAddModal = () => {
    if (students.length === 0) return
    setModalMode('add')
    setSelectedGrade(null)
    clearSubmissionErrors()
    setActionError('')
    setSuccessMessage('')
    setIsGradeModalOpen(true)
  }

  const openEditModal = (grade) => {
    setModalMode('edit')
    setSelectedGrade(grade)
    clearSubmissionErrors()
    setActionError('')
    setSuccessMessage('')
    setIsGradeModalOpen(true)
  }

  const closeGradeModal = () => {
    if (submitting) return
    setIsGradeModalOpen(false)
    setSelectedGrade(null)
    clearSubmissionErrors()
  }

  const handleGradeSubmit = async (payload) => {
    if (submitting || (modalMode === 'edit' && !selectedGrade)) return

    setSubmitting(true)
    clearSubmissionErrors()

    try {
      if (modalMode === 'edit') {
        const response = await gradeApi.update(selectedGrade.id, payload)
        setGrades((currentGrades) => currentGrades.map((grade) =>
          grade.id === response.data.id ? response.data : grade))
        setSuccessMessage('La note a été modifiée avec succès.')
      } else {
        const response = await gradeApi.create(payload)
        setGrades((currentGrades) => [response.data, ...currentGrades])
        setSuccessMessage('La note a été ajoutée avec succès.')
      }

      setIsGradeModalOpen(false)
      setSelectedGrade(null)
    } catch (apiError) {
      setServerValidationErrors(getValidationErrors(apiError))

      if (apiError.response?.status === 404) {
        const backendMessage = apiError.response?.data?.message ?? ''
        if (backendMessage.startsWith('Note introuvable')) {
          setSubmitError('Cette note n’existe plus.')
          if (selectedGrade) {
            setGrades((currentGrades) =>
              currentGrades.filter((grade) => grade.id !== selectedGrade.id))
          }
        } else {
          setSubmitError('L’étudiant sélectionné n’existe plus.')
        }
      } else {
        setSubmitError(getApiErrorMessage(
          apiError,
          'Impossible d’enregistrer la note.',
          'Impossible d’enregistrer la note. Vérifiez que le backend est démarré.',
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

  const openDeleteModal = (grade) => {
    setGradeToDelete(grade)
    setActionError('')
    setSuccessMessage('')
  }

  const handleDeleteConfirm = async () => {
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
        setActionError('Cette note n’existe plus. La liste a été actualisée.')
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

  return (
    <>
      <PageHeader
        title="Notes"
        description="Consultez et gérez les notes des étudiants."
        action={
          <Button
            disabled={loading || students.length === 0}
            title={students.length === 0
              ? 'Ajoutez d’abord un étudiant'
              : undefined}
            onClick={openAddModal}
          >
            <Plus size={18} aria-hidden="true" /> Ajouter une note
          </Button>
        }
      />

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

      {loadError && (
        <div className="mb-5">
          <AlertMessage
            type="error"
            title="Chargement impossible"
            message={loadError}
            onClose={() => setLoadError('')}
          />
          <Button
            variant="secondary"
            className="mt-3"
            onClick={loadPageData}
          >
            Réessayer
          </Button>
        </div>
      )}

      {!loading && !loadError && students.length === 0 && (
        <AlertMessage
          type="info"
          title="Aucun étudiant disponible"
          message="Ajoutez d’abord un étudiant avant d’enregistrer une note."
          className="mb-5"
        />
      )}

      {loading ? (
        <section className="card">
          <LoadingSpinner
            label="Chargement des notes"
            className="min-h-64"
          />
        </section>
      ) : loadError && grades.length === 0 && students.length === 0 ? null
        : grades.length === 0 ? (
          <section className="card">
            <EmptyState
              icon={students.length > 0 ? BookOpen : UserRoundPlus}
              title="Aucune note enregistrée"
              description={students.length > 0
                ? 'Ajoutez une première note pour commencer le suivi des résultats.'
                : 'Créez d’abord un étudiant avant d’enregistrer une note.'}
              action={students.length > 0 ? (
                <Button onClick={openAddModal}>
                  <Plus size={18} aria-hidden="true" /> Ajouter une note
                </Button>
              ) : (
                <Button onClick={() => navigate('/students/add')}>
                  <UserRoundPlus size={18} aria-hidden="true" /> Ajouter un étudiant
                </Button>
              )}
            />
          </section>
        ) : (
          <section className="card">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:flex-wrap">
              <FilterSelect
                label="Filtrer par étudiant"
                name="grade-student"
                value={selectedStudentId}
                onChange={setSelectedStudentId}
                options={studentOptions}
                placeholder="Tous les étudiants"
                className="sm:min-w-64"
              />
              <FilterSelect
                label="Filtrer par matière"
                name="grade-subject"
                value={selectedSubject}
                onChange={setSelectedSubject}
                options={SUBJECTS}
                placeholder="Toutes les matières"
                className="sm:min-w-56"
              />
              {hasActiveFilters && (
                <Button
                  variant="secondary"
                  className="w-full sm:w-auto"
                  onClick={resetFilters}
                >
                  Réinitialiser les filtres
                </Button>
              )}
            </div>

            {filteredGrades.length > 0 ? (
              <GradeTable
                grades={filteredGrades}
                onEdit={openEditModal}
                onDelete={openDeleteModal}
                deletingGradeId={deletingGradeId}
              />
            ) : (
              <EmptyState
                icon={BookOpen}
                title="Aucune note trouvée"
                description="Aucune note ne correspond aux filtres sélectionnés."
                action={
                  <Button variant="secondary" onClick={resetFilters}>
                    Réinitialiser les filtres
                  </Button>
                }
              />
            )}

            <p
              className="border-t border-slate-100 p-4 text-xs font-medium text-slate-500"
              aria-live="polite"
            >
              {countLabel}
            </p>
          </section>
        )}

      <GradeModal
        isOpen={isGradeModalOpen}
        mode={modalMode}
        grade={selectedGrade}
        students={students}
        loading={submitting}
        serverError={submitError}
        validationErrors={serverValidationErrors}
        onFieldChange={clearFieldError}
        onSubmit={handleGradeSubmit}
        onClose={closeGradeModal}
      />

      <ConfirmModal
        isOpen={Boolean(gradeToDelete)}
        title="Supprimer la note"
        message={gradeToDelete
          ? `Voulez-vous vraiment supprimer la note de ${gradeToDelete.subjectName} de ${getStudentFullName(gradeToDelete.student)} ? Cette action est irréversible.`
          : ''}
        confirmLabel="Supprimer"
        loading={deletingGradeId !== null}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          if (deletingGradeId === null) setGradeToDelete(null)
        }}
      />
    </>
  )
}
