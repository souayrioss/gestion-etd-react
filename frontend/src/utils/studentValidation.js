import { CLASSES } from '../constants/classes'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export const EMPTY_STUDENT_FORM = {
  code: '',
  firstName: '',
  lastName: '',
  email: '',
  birthDate: '',
  className: '',
}

function isValidDate(value) {
  const match = DATE_PATTERN.exec(value)
  if (!match) return false

  const [, year, month, day] = match.map(Number)
  const date = new Date(year, month - 1, day)

  return date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day
}

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getYesterdayDate() {
  const yesterday = new Date()
  yesterday.setHours(0, 0, 0, 0)
  yesterday.setDate(yesterday.getDate() - 1)
  return formatLocalDate(yesterday)
}

export function validateStudentForm(values) {
  const errors = {}
  const code = values.code.trim()
  const firstName = values.firstName.trim()
  const lastName = values.lastName.trim()
  const email = values.email.trim()
  const birthDate = values.birthDate

  if (!code) {
    errors.code = 'Le code étudiant est obligatoire.'
  } else if (code.length > 30) {
    errors.code = 'Le code étudiant ne doit pas dépasser 30 caractères.'
  }

  if (!firstName) {
    errors.firstName = 'Le prénom est obligatoire.'
  } else if (firstName.length > 100) {
    errors.firstName = 'Le prénom ne doit pas dépasser 100 caractères.'
  }

  if (!lastName) {
    errors.lastName = 'Le nom est obligatoire.'
  } else if (lastName.length > 100) {
    errors.lastName = 'Le nom ne doit pas dépasser 100 caractères.'
  }

  if (!email) {
    errors.email = 'L’adresse email est obligatoire.'
  } else if (email.length > 150) {
    errors.email = 'L’adresse email ne doit pas dépasser 150 caractères.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'L’adresse email n’est pas valide.'
  }

  if (!birthDate) {
    errors.birthDate = 'La date de naissance est obligatoire.'
  } else if (!isValidDate(birthDate)) {
    errors.birthDate = 'La date de naissance n’est pas valide.'
  } else {
    const today = formatLocalDate(new Date())
    if (birthDate >= today) {
      errors.birthDate = 'La date de naissance doit être antérieure à aujourd’hui.'
    }
  }

  if (!values.className) {
    errors.className = 'La classe est obligatoire.'
  } else if (!CLASSES.includes(values.className)) {
    errors.className = 'La classe sélectionnée n’est pas valide.'
  }

  return errors
}

export function normalizeStudentPayload(values) {
  return {
    code: values.code.trim(),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim().toLowerCase(),
    birthDate: values.birthDate,
    className: values.className,
  }
}
