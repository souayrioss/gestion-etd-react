export function formatDate(dateValue) {
  if (!dateValue || typeof dateValue !== 'string') return '—'

  const parts = dateValue.split('-').map(Number)
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) {
    return '—'
  }

  const [year, month, day] = parts
  const date = new Date(year, month - 1, day)
  const isValidDate = date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day

  return isValidDate
    ? new Intl.DateTimeFormat('fr-FR').format(date)
    : '—'
}

export function getStudentFullName(student) {
  return [student?.firstName, student?.lastName].filter(Boolean).join(' ') || '—'
}

export function getStudentInitials(student) {
  return [student?.firstName, student?.lastName]
    .filter(Boolean)
    .map((value) => value.trim().charAt(0))
    .join('')
    .toLocaleUpperCase('fr-FR')
    .slice(0, 2) || '?'
}
