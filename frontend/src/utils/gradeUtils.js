export function calculateAverage(grades = []) {
  const values = grades
    .map((grade) => grade?.value)
    .filter((value) => value !== null
      && value !== undefined
      && !(typeof value === 'string' && value.trim() === '')
      && Number.isFinite(Number(value)))
    .map(Number)

  if (values.length === 0) return null

  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function getStudentStatus(average, hasGrades) {
  if (!hasGrades || average === null || !Number.isFinite(Number(average))) {
    return 'Non évalué'
  }

  return Number(average) >= 10 ? 'Admis' : 'Non admis'
}

export function formatGrade(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '—'
  }

  return `${Number(value).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} / 20`
}

export function formatExamDate(dateValue) {
  if (!dateValue || typeof dateValue !== 'string') return '—'

  const [year, month, day] = dateValue.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const isValidDate = Number.isInteger(year)
    && Number.isInteger(month)
    && Number.isInteger(day)
    && date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day

  return isValidDate
    ? new Intl.DateTimeFormat('fr-FR').format(date)
    : '—'
}
