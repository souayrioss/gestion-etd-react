import { calculateAverage, getStudentStatus } from './gradeUtils.js'

function normalizeId(value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export function buildStudentResults(students = [], grades = []) {
  const safeStudents = Array.isArray(students) ? students : []
  const safeGrades = Array.isArray(grades) ? grades : []
  const gradesByStudent = new Map()

  safeGrades.forEach((grade) => {
    const studentId = normalizeId(grade?.student?.id)
    if (studentId === null) return

    const studentGrades = gradesByStudent.get(studentId) ?? []
    studentGrades.push(grade)
    gradesByStudent.set(studentId, studentGrades)
  })

  return safeStudents
    .filter((student) => normalizeId(student?.id) !== null)
    .map((student) => {
      const studentGrades = gradesByStudent.get(normalizeId(student.id)) ?? []
      const average = calculateAverage(studentGrades)

      return {
        student,
        grades: studentGrades,
        average,
        status: getStudentStatus(average, studentGrades.length > 0),
      }
    })
}

export function calculateGeneralAverage(studentResults = []) {
  const averages = (Array.isArray(studentResults) ? studentResults : [])
    .map((result) => result?.average)
    .filter((average) => average !== null
      && average !== undefined
      && Number.isFinite(Number(average)))
    .map(Number)

  if (averages.length === 0) return null

  return averages.reduce((sum, average) => sum + average, 0) / averages.length
}

export function countStudentStatuses(studentResults = []) {
  return (Array.isArray(studentResults) ? studentResults : [])
    .reduce((counts, result) => {
      if (result?.status === 'Admis') counts.admitted += 1
      else if (result?.status === 'Non admis') counts.failed += 1
      else counts.notEvaluated += 1

      return counts
    }, {
      admitted: 0,
      failed: 0,
      notEvaluated: 0,
    })
}

export function getRecentStudents(studentsOrResults = [], limit = 5) {
  const safeLimit = Number.isFinite(Number(limit))
    ? Math.max(0, Math.floor(Number(limit)))
    : 5

  return [...(Array.isArray(studentsOrResults) ? studentsOrResults : [])]
    .sort((firstItem, secondItem) => {
      const firstId = Number(firstItem?.student?.id ?? firstItem?.id ?? 0)
      const secondId = Number(secondItem?.student?.id ?? secondItem?.id ?? 0)
      return secondId - firstId
    })
    .slice(0, safeLimit)
}
