/*
  Consent store for danivex.com (pure logic, no DOM: unit-testable in Node).

  Garante Privacy, "Linee guida cookie e altri strumenti di tracciamento"
  (10 June 2021) + art. 122 Codice privacy + art. 5(3) ePrivacy Directive:
  - technical storage (language, companion preferences, the consent record itself)
    needs no consent;
  - anything else (analytics that is not anonymised first-party, advertising)
    stays blocked until the visitor opts in;
  - "Reject all" must be as easy as "Accept all"; closing the banner = reject;
  - the choice is not asked again for 6 months unless the conditions change
    (here: CONSENT_POLICY_VERSION or the list of active services).

  Today no service that needs consent is active (see services.js), so the banner
  does not appear on its own; the "Cookie preferences" link always opens it.
*/

export const CONSENT_STORAGE_KEY = 'danivex:consent'
export const CONSENT_POLICY_VERSION = 1
export const CONSENT_MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000 // ~6 months
export const OPTIONAL_CATEGORIES = ['analytics', 'ads']

const emptyChoices = () => Object.fromEntries(OPTIONAL_CATEGORIES.map((id) => [id, false]))

export function normaliseChoices(choices = {}) {
  const clean = emptyChoices()
  for (const id of OPTIONAL_CATEGORIES) clean[id] = choices[id] === true
  return clean
}

export function createRecord(choices, { now = Date.now(), services = [] } = {}) {
  return {
    v: CONSENT_POLICY_VERSION,
    decidedAt: now,
    services: services.map((service) => service.id).sort(),
    choices: normaliseChoices(choices),
  }
}

export function acceptAll(options) {
  return createRecord(Object.fromEntries(OPTIONAL_CATEGORIES.map((id) => [id, true])), options)
}

export function rejectAll(options) {
  return createRecord({}, options)
}

// A stored record is valid only if it has the same policy version, is younger
// than 6 months, and was given for the same set of active services.
export function isRecordValid(record, { now = Date.now(), services = [] } = {}) {
  if (!record || typeof record !== 'object' || record.v !== CONSENT_POLICY_VERSION) return false
  if (typeof record.decidedAt !== 'number' || now - record.decidedAt > CONSENT_MAX_AGE_MS || record.decidedAt > now + 60_000) return false
  const active = services.map((service) => service.id).sort()
  return Array.isArray(record.services) && record.services.length === active.length &&
    record.services.every((id, index) => id === active[index])
}

export function readRecord(storage) {
  try {
    const raw = storage?.getItem(CONSENT_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeRecord(storage, record) {
  try { storage?.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record)) } catch { /* Private mode: choice lasts for this page only. */ }
}

export function clearRecord(storage) {
  try { storage?.removeItem(CONSENT_STORAGE_KEY) } catch { /* Nothing stored. */ }
}

// Which categories are granted right now. Anything invalid or missing = denied.
export function grantedCategories(record, options) {
  return isRecordValid(record, options) ? normaliseChoices(record.choices) : emptyChoices()
}

// The banner opens on its own only when an active service needs consent and
// there is no valid decision for it.
export function needsBanner(record, { now = Date.now(), services = [] } = {}) {
  const requiresConsent = services.some((service) => OPTIONAL_CATEGORIES.includes(service.category))
  return requiresConsent && !isRecordValid(record, { now, services })
}

// Services allowed to load for the current record.
export function allowedServices(record, { now = Date.now(), services = [] } = {}) {
  const granted = grantedCategories(record, { now, services })
  return services.filter((service) => service.category === 'necessary' || granted[service.category] === true)
}
