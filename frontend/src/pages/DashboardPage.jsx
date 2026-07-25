import { Award, GraduationCap, TrendingUp, UserRoundX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { gradeApi } from '../api/gradeApi'
import { studentApi } from '../api/studentApi'
import AlertMessage from '../components/common/AlertMessage'
import Button from '../components/common/Button'
import LoadingSpinner from '../components/common/LoadingSpinner'
import RecentStudents from '../components/dashboard/RecentStudents'
import ResultsChart from '../components/dashboard/ResultsChart'
import StatCard from '../components/dashboard/StatCard'
import PageHeader from '../components/layout/PageHeader'
import { getApiErrorMessage } from '../utils/apiErrorUtils'
import {
  buildStudentResults,
  calculateGeneralAverage,
  countStudentStatuses,
  getRecentStudents,
} from '../utils/dashboardUtils'
import { formatGrade } from '../utils/gradeUtils'

export default function DashboardPage() {
  const [students, setStudents] = useState([])
  const [grades, setGrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboardData = useCallback(async () => {
    setLoading(true)
    setError('')
    setStudents([])
    setGrades([])

    try {
      const [studentsResponse, gradesResponse] = await Promise.all([
        studentApi.getAll(),
        gradeApi.getAll(),
      ])

      setStudents(
        Array.isArray(studentsResponse.data) ? studentsResponse.data : [],
      )
      setGrades(Array.isArray(gradesResponse.data) ? gradesResponse.data : [])
    } catch (apiError) {
      setError(getApiErrorMessage(
        apiError,
        'Impossible de charger le tableau de bord.',
        'Impossible de charger le tableau de bord. Vérifiez que le backend est démarré, puis réessayez.',
      ))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const studentResults = useMemo(
    () => buildStudentResults(students, grades),
    [students, grades],
  )
  const generalAverage = useMemo(
    () => calculateGeneralAverage(studentResults),
    [studentResults],
  )
  const statusCounts = useMemo(
    () => countStudentStatuses(studentResults),
    [studentResults],
  )
  const recentStudentResults = useMemo(
    () => getRecentStudents(studentResults, 5),
    [studentResults],
  )

  const stats = [
    {
      title: 'Total étudiants',
      value: students.length,
      icon: GraduationCap,
      variant: 'primary',
      description: 'Étudiants enregistrés',
    },
    {
      title: 'Moyenne générale',
      value: generalAverage === null ? '—' : formatGrade(generalAverage),
      icon: TrendingUp,
      variant: 'neutral',
      description: 'Moyenne des étudiants évalués',
    },
    {
      title: 'Étudiants admis',
      value: statusCounts.admitted,
      icon: Award,
      variant: 'success',
      description: `${statusCounts.admitted} étudiant${statusCounts.admitted > 1 ? 's' : ''} admis`,
    },
    {
      title: 'Étudiants non admis',
      value: statusCounts.failed,
      icon: UserRoundX,
      variant: 'danger',
      description: `${statusCounts.failed} étudiant${statusCounts.failed > 1 ? 's' : ''} non admis`,
    },
  ]

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="Vue d’ensemble des étudiants et de leurs résultats."
      />

      {loading ? (
        <section className="card">
          <LoadingSpinner
            label="Chargement du tableau de bord"
            className="min-h-80"
          />
        </section>
      ) : error ? (
        <section className="card p-5 sm:p-6">
          <AlertMessage
            type="error"
            title="Chargement impossible"
            message={error}
          />
          <Button className="mt-4" onClick={loadDashboardData}>
            Réessayer
          </Button>
        </section>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => <StatCard key={stat.title} {...stat} />)}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <ResultsChart
              admitted={statusCounts.admitted}
              failed={statusCounts.failed}
              notEvaluated={statusCounts.notEvaluated}
              className="lg:col-span-2"
            />
            <RecentStudents
              studentResults={recentStudentResults}
              className="lg:col-span-3"
            />
          </div>
        </>
      )}
    </>
  )
}
