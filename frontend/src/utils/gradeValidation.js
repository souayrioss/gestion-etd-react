import { EXAM_TYPES } from '../constants/examTypes'
import { SUBJECTS } from '../constants/subjects'

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export const EMPTY_GRADE_FORM = {
  studentId: '',
  subjectName: '',
  value: '',
  examType: '',
  examDate: '',
}

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isValidDate(value) {
  const match = DATE_PATTERN.exec(value)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  return date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day
}

export function getTodayInputValue() {
  return formatLocalDate(new Date())
}

export function getGradeFormValues(grade) {
  if (!grade) return EMPTY_GRADE_FORM

  return {
    studentId: grade.student?.id == null ? '' : String(grade.student.id),
    subjectName: grade.subjectName ?? '',
    value: grade.value == null ? '' : String(grade.value),
    examType: grade.examType ?? '',
    examDate: grade.examDate ?? '',
  }
}

export function validateGradeForm(values, students = []) {
  const errors = {}
  const studentId = Number(values.studentId)
  const subjectName = values.subjectName.trim()
  const examType = values.examType.trim()
  const rawValue = values.value
  const isValueMissing = rawValue === ''
    || rawValue === null
    || rawValue === undefined
    || String(rawValue).trim() === ''

  if (!values.studentId) {
    errors.studentId = 'L’étudiant est obligatoire.'
  } else if (
    !Number.isInteger(studentId)
    || studentId <= 0
    || !students.some((student) => Number(student.id) === studentId)
  ) {
    errors.studentId = 'L’étudiant sélectionné n’est pas valide.'
  }

  if (!subjectName) {
    errors.subjectName = 'La matière est obligatoire.'
  } else if (!SUBJECTS.includes(subjectName)) {
    errors.subjectName = 'La matière sélectionnée n’est pas valide.'
  }

  if (isValueMissing) {
    errors.value = 'La note est obligatoire.'
  } else if (!Number.isFinite(Number(rawValue))) {
    errors.value = 'La note doit être un nombre.'
  } else if (Number(rawValue) < 0) {
    errors.value = 'La note doit être supérieure ou égale à 0.'
  } else if (Number(rawValue) > 20) {
    errors.value = 'La note doit être inférieure ou égale à 20.'
  }

  if (!examType) {
    errors.examType = 'Le type d’examen est obligatoire.'
  } else if (!EXAM_TYPES.includes(examType)) {
    errors.examType = 'Le type d’examen sélectionné n’est pas valide.'
  }

  if (!values.examDate) {
    errors.examDate = 'La date de l’examen est obligatoire.'
  } else if (!isValidDate(values.examDate)) {
    errors.examDate = 'La date de l’examen n’est pas valide.'
  } else if (values.examDate > getTodayInputValue()) {
    errors.examDate = 'La date de l’examen ne peut pas être future.'
  }

  return errors
}

export function normalizeGradePayload(values) {
  return {
    studentId: Number(values.studentId),
    subjectName: values.subjectName.trim(),
    value: Number(values.value),
    examType: values.examType.trim(),
    examDate: values.examDate,
  }
}
