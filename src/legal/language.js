export const LEGAL_LANGUAGES = ['es', 'pt', 'en']

// Same rule as the home page: saved choice first, then the browser language.
export function preferredLanguage() {
  try {
    const saved = window.localStorage.getItem('danivex:language')
    if (LEGAL_LANGUAGES.includes(saved)) return saved
  } catch { /* Browser language remains available. */ }
  const locale = (navigator.languages?.[0] || navigator.language || 'es').toLowerCase()
  if (locale.startsWith('pt') || locale.includes('-br')) return 'pt'
  if (locale.startsWith('en')) return 'en'
  return 'es'
}

export const OPEN_CONSENT_EVENT = 'danivex:open-consent'

export function openConsentPreferences() {
  window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT))
}
