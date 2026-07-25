export function getApiErrorMessage(
  error,
  fallbackMessage,
  networkMessage = `${fallbackMessage} Vérifiez que le backend est démarré, puis réessayez.`,
) {
  const backendMessage = error.response?.data?.message

  if (typeof backendMessage === 'string' && backendMessage.trim()) {
    return backendMessage
  }

  if (error.request) {
    return networkMessage
  }

  return fallbackMessage
}

export function getValidationErrors(error) {
  const validationErrors = error.response?.data?.validationErrors

  return validationErrors
    && typeof validationErrors === 'object'
    && !Array.isArray(validationErrors)
    ? validationErrors
    : {}
}
