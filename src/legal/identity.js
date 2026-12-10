/*
  Legal identity of the site owner. FILL IN BEFORE PUBLISHING.
  Nothing here may be invented: every empty field is shown on the legal pages
  as a highlighted "[pending: ...]" marker, and `missingIdentityFields()` lists
  them (used by tests and by CHECKLIST-PUBBLICAZIONE.md).

  - controllerName: full name of the natural person responsible (titolare del trattamento).
  - city / country: place of residence (GDPR art. 13(1)(a) needs the identity and
    contact details; a full postal address is recommended, at least city + country).
  - email: a mailbox the owner reads, used for privacy requests and contact.
  - vatNumber: Italian partita IVA, ONLY if one has been opened (DPR 633/1972 art. 35).
  - pec / rea: only if a company/registered business exists.
*/
export const LEGAL_IDENTITY = Object.freeze({
  controllerName: 'Daniel Espiritu',
  city: 'Firenze',
  country: 'Italia',
  email: 'judaesbravo5@gmail.com',
  vatNumber: '',
  pec: '',
  rea: '',
})

export const REQUIRED_IDENTITY_FIELDS = ['controllerName', 'city', 'country', 'email']

export function missingIdentityFields(identity = LEGAL_IDENTITY) {
  return REQUIRED_IDENTITY_FIELDS.filter((key) => !String(identity[key] || '').trim())
}

export const LEGAL_UPDATED = '2026-12-10'
