import { Plus, UserRoundSearch, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { studentApi } from '../api/studentApi'
import AlertMessage from '../components/common/AlertMessage'
import Button from '../components/common/Button'
import ConfirmModal from '../components/common/ConfirmModal'
import EmptyState from '../components/common/EmptyState'
import FilterSelect from '../components/common/FilterSelect'
import LoadingSpinner from '../components/common/LoadingSpinner'
import SearchBar from '../components/common/SearchBar'
import PageHeader from '../components/layout/PageHeader'
import StudentTable from '../components/students/StudentTable'
import { CLASSES } from '../constants/classes'
import { getApiErrorMessage } from '../utils/apiErrorUtils'
import { getStudentFullName } from '../utils/studentUtils'

function normalizeSearchValue(value) {
  return String(value ?? '').trim().toLocaleLowerCase('fr-FR')
}

export default function StudentsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [studentToDelete, setStudentToDelete] = useState(null)
  const [deletingStudentId, setDeletingStudentId] = useState(null)

  const loadStudents = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await studentApi.getAll()
      setStudents(Array.isArray(response.data) ? response.data : [])
    } catch (apiError) {
      setError(getApiErrorMessage(
        apiError,
        'Impossible de charger les étudiants.',
      ))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStudents()
  }, [loadStudents])

  useEffect(() => {
    const navigationMessage = location.state?.successMessage
    if (!navigationMessage) return

    setSuccessMessage(navigationMessage)
    navigate(location.pathname, {
      replace: true,
      state: {},
    })
  }, [location.pathname, location.state, navigate])

  const filteredStudents = useMemo(() => {
    const query = normalizeSearchValue(searchTerm)

    return students.filter((student) => {
      const fullName = `${student?.firstName ?? ''} ${student?.lastName ?? ''}`
      const searchableValues = [
        student?.code,
        student?.firstName,
        student?.lastName,
        fullName,
      ]
      const matchesSearch = !query || searchableValues.some((value) =>
        normalizeSearchValue(value).includes(query))
      const matchesClass = !selectedClass || student?.className === selectedClass

      return matchesSearch && matchesClass
    })
  }, [students, searchTerm, selectedClass])

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedClass('')
  }

  const handleDeleteConfirm = async () => {
    if (!studentToDelete || deletingStudentId !== null) return

    const selectedStudent = studentToDelete
    setDeletingStudentId(selectedStudent.id)
    setError('')

    try {
      await studentApi.remove(selectedStudent.id)
      setStudents((currentStudents) =>
        currentStudents.filter((student) => student.id !== selectedStudent.id))
      setStudentToDelete(null)
      setSuccessMessage(
        `${getStudentFullName(selectedStudent)} a été supprimé avec succès.`,
      )
    } catch (apiError) {
      if (apiError.response?.status === 404) {
        setStudents((currentStudents) =>
          currentStudents.filter((student) => student.id !== selectedStudent.id))
        setError('Cet étudiant n’existe plus. La liste a été actualisée.')
      } else {
        setError(getApiErrorMessage(
          apiError,
          'La suppression a échoué.',
        ))
      }
      setStudentToDelete(null)
    } finally {
      setDeletingStudentId(null)
    }
  }

  const countLabel = filteredStudents.length === students.length
    ? `${students.length} étudiant${students.length > 1 ? 's' : ''}`
    : `${filteredStudents.length} résultat${filteredStudents.length > 1 ? 's' : ''} sur ${students.length}`

  return (
    <>
      <PageHeader
        title="Étudiants"
        description="Consultez et gérez les étudiants."
        action={
          <Button onClick={() => navigate('/students/add')}>
            <Plus size={18} aria-hidden="true" /> Ajouter un étudiant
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

      {error && (
        <div className="mb-5">
          <AlertMessage
            type="error"
            title="Une erreur est survenue"
            message={error}
            onClose={() => setError('')}
          />
          <Button variant="secondary" className="mt-3" onClick={loadStudents}>
            Réessayer
          </Button>
        </div>
      )}

      {loading ? (
        <section className="card">
          <LoadingSpinner
            label="Chargement des étudiants"
            className="min-h-64"
          />
        </section>
      ) : error && students.length === 0 ? null : students.length === 0 ? (
        <section className="card">
          <EmptyState
            icon={UsersRound}
            title="Aucun étudiant enregistré"
            description="Ajoutez votre premier étudiant pour commencer à constituer la liste."
            action={
              <Button onClick={() => navigate('/students/add')}>
                <Plus size={18} aria-hidden="true" /> Ajouter un étudiant
              </Button>
            }
          />
        </section>
      ) : (
        <section className="card">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Rechercher par code, prénom ou nom…"
              className="flex-1"
            />
            <FilterSelect
              label="Filtrer par classe"
              name="student-class"
              value={selectedClass}
              onChange={setSelectedClass}
              options={CLASSES}
              placeholder="Toutes les classes"
            />
          </div>

          {filteredStudents.length > 0 ? (
            <StudentTable
              students={filteredStudents}
              onDelete={setStudentToDelete}
              deletingStudentId={deletingStudentId}
            />
          ) : (
            <EmptyState
              icon={UserRoundSearch}
              title="Aucun étudiant trouvé"
              description="Modifiez vos critères ou réinitialisez la recherche et le filtre."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              }
            />
          )}

          <p className="border-t border-slate-100 p-4 text-xs font-medium text-slate-500" aria-live="polite">
            {countLabel}
          </p>
        </section>
      )}

      <ConfirmModal
        isOpen={Boolean(studentToDelete)}
        title="Supprimer l’étudiant"
        message={studentToDelete
          ? `Voulez-vous vraiment supprimer ${getStudentFullName(studentToDelete)} ? Cette action est irréversible.`
          : ''}
        confirmLabel="Supprimer"
        loading={deletingStudentId !== null}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          if (deletingStudentId === null) setStudentToDelete(null)
        }}
      />
    </>
  )
}
