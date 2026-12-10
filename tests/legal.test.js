import test from 'node:test'
import assert from 'node:assert/strict'
import {
  acceptAll, rejectAll, createRecord, isRecordValid, needsBanner, allowedServices, grantedCategories,
  readRecord, writeRecord, clearRecord, CONSENT_MAX_AGE_MS, CONSENT_STORAGE_KEY,
} from '../src/legal/consent.js'
import { consentModeSignals } from '../src/legal/googleConsentMode.js'
import { ADS_CONFIG, CONSENT_SERVICES, activeServices } from '../src/legal/services.js'
import { isOptedOut, optedOutUids } from '../api/_lib/opt-out.js'

const ads = { id: 'ads-test', category: 'ads', load() {} }
const stats = { id: 'stats-test', category: 'analytics', load() {} }
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m } }

test('no consent-requiring service is active, so nothing third-party can load', () => {
  assert.equal(CONSENT_SERVICES.length, 0)
  assert.equal(ADS_CONFIG.enabled, false)
  assert.equal(ADS_CONFIG.personalised, false)
  assert.equal(needsBanner(null, { services: activeServices() }), false)
})

test('banner shows when a consent service exists and no valid choice is stored', () => {
  const services = [ads]
  assert.equal(needsBanner(null, { services }), true)
  assert.equal(needsBanner(rejectAll({ services }), { services }), false)
  assert.equal(needsBanner(acceptAll({ services }), { services }), false)
})

test('nothing loads before consent; reject keeps everything blocked; accept loads', () => {
  const services = [ads, stats, { id: 'core', category: 'necessary', load() {} }]
  assert.deepEqual(allowedServices(null, { services }).map((s) => s.id), ['core'])
  assert.deepEqual(allowedServices(rejectAll({ services }), { services }).map((s) => s.id), ['core'])
  assert.deepEqual(allowedServices(acceptAll({ services }), { services }).map((s) => s.id).sort(), ['ads-test', 'core', 'stats-test'])
  const custom = createRecord({ analytics: true, ads: false }, { services })
  assert.deepEqual(allowedServices(custom, { services }).map((s) => s.id).sort(), ['core', 'stats-test'])
})

test('choice expires after ~6 months and when the service list changes', () => {
  const now = Date.UTC(2026, 11, 10)
  const record = acceptAll({ now, services: [ads] })
  assert.equal(isRecordValid(record, { now: now + CONSENT_MAX_AGE_MS - 1000, services: [ads] }), true)
  assert.equal(isRecordValid(record, { now: now + CONSENT_MAX_AGE_MS + 1000, services: [ads] }), false)
  assert.equal(isRecordValid(record, { now, services: [ads, stats] }), false)
  assert.deepEqual(grantedCategories(record, { now, services: [ads, stats] }), { analytics: false, ads: false })
})

test('tampered or foreign records grant nothing', () => {
  for (const record of [null, 'yes', { v: 99 }, { v: 1, decidedAt: 'x' }, { v: 1, decidedAt: Date.now() + 9e9, services: [], choices: { ads: true } },
    { v: 1, decidedAt: Date.now(), services: [], choices: { ads: 'true' } }]) {
    assert.deepEqual(grantedCategories(record, { services: [] }), { analytics: false, ads: false })
  }
})

test('storage helpers round-trip and survive a throwing storage', () => {
  const store = memory()
  const record = rejectAll({ services: [] })
  writeRecord(store, record)
  assert.deepEqual(readRecord(store), record)
  assert.ok(store.m.has(CONSENT_STORAGE_KEY))
  clearRecord(store)
  assert.equal(readRecord(store), null)
  const broken = { getItem() { throw new Error('denied') }, setItem() { throw new Error('denied') }, removeItem() { throw new Error('denied') } }
  assert.equal(readRecord(broken), null)
  assert.doesNotThrow(() => writeRecord(broken, record))
  assert.doesNotThrow(() => clearRecord(broken))
})

test('Consent Mode v2: denied by default, ad_personalization never granted while personalised ads are off', () => {
  assert.deepEqual(consentModeSignals({}), { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' })
  assert.deepEqual(consentModeSignals({ ads: true, analytics: true }), { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'granted' })
  assert.equal(consentModeSignals({ ads: true }, { personalised: true }).ad_personalization, 'granted')
})

test('player opt-out merges the committed list and the env var', () => {
  assert.equal(isOptedOut('2196518104', {}, []), false)
  assert.equal(isOptedOut('2196518104', { PLAYER_OPTOUT_UIDS: ' 111111, 2196518104 ' }, []), true)
  assert.equal(isOptedOut('123456', {}, ['123456']), true)
  assert.deepEqual([...optedOutUids({ PLAYER_OPTOUT_UIDS: 'abc,,' }, [])], [])
})

test('legal documents: every placeholder is known, both languages have the same sections, missing data is visible', async () => {
  const { LEGAL_DOCS, PLACEHOLDER_LABELS } = await import('../src/legal/documents.js')
  const { legalDocHtml, fillParts } = await import('../src/legal/render.js')
  const { missingIdentityFields } = await import('../src/legal/identity.js')
  for (const [id, doc] of Object.entries(LEGAL_DOCS)) {
    assert.equal(doc.es.sections.length, doc.en.sections.length, id)
    const text = JSON.stringify(doc)
    for (const [, key] of text.matchAll(/\{\{(\w+)\}\}/g)) assert.ok(PLACEHOLDER_LABELS[key], `${id}: ${key}`)
    const html = legalDocHtml(id, 'es')
    assert.ok(!html.includes('{{'), id)
    assert.ok(!/<script/i.test(html), id)
  }
  assert.deepEqual(fillParts('A {{email}}', 'es', { email: '' }), ['A ', { missing: true, label: '[pendiente: correo electrónico de contacto]' }])
  assert.deepEqual(fillParts('A {{email}}', 'en', { email: 'x@y.z' }), ['A ', 'x@y.z'])
  assert.deepEqual(missingIdentityFields({ controllerName: 'A', city: 'B', country: 'C', email: '' }), ['email'])
})

test('owner identity is complete and the optional VAT line is hidden while empty', async () => {
  const { missingIdentityFields, LEGAL_IDENTITY } = await import('../src/legal/identity.js')
  const { legalDocHtml, visibleItems } = await import('../src/legal/render.js')
  assert.deepEqual(missingIdentityFields(), [])
  for (const id of ['privacy', 'cookies', 'terms', 'legal']) for (const lang of ['es', 'en']) {
    const html = legalDocHtml(id, lang)
    assert.ok(!html.includes('legal-missing'), `${id}/${lang}`)
  }
  assert.ok(legalDocHtml('legal', 'es').includes(LEGAL_IDENTITY.controllerName))
  assert.deepEqual(visibleItems(['A', 'IVA {{vatNumber}}'], { vatNumber: '' }), ['A'])
  assert.deepEqual(visibleItems(['A', 'IVA {{vatNumber}}'], { vatNumber: 'IT1' }), ['A', 'IVA {{vatNumber}}'])
})

test('data minimisation: signature (bio) and last login are never stored or served', async () => {
  const { buildResponse } = await import('../api/_lib/normalize.js')
  const { normalizeStoredPlayer } = await import('../api/_lib/player-model.js')
  const profile = { nickname: 'Test', region: 'US', level: '10', bio: 'ciudad 19 años', lastLogin: '1 dic 2026', provider: 'x' }
  const served = buildResponse('2196518104', profile, false)
  assert.equal(served.bio, '')
  assert.equal(served.lastLogin, '')
  assert.ok(!JSON.stringify(served).includes('ciudad'))
  const stored = normalizeStoredPlayer('2196518104', profile)
  assert.equal(stored.bio, '')
  assert.equal(stored.lastLogin, null)
  assert.ok(!JSON.stringify(stored).includes('1 dic 2026'))
})
