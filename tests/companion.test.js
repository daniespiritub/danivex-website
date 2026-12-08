import test from 'node:test'
import assert from 'node:assert/strict'
import { companionReducer, initialCompanionState } from '../src/companion/machine.js'
import { canAnimatePlacement, chooseCompanionPlacement, chooseRoamingSpot, intersects } from '../src/companion/placement.js'
import { getCompanionFraming } from '../src/companion/framing.js'
import { devices, createManualDevice, filterDevicesByPlatform, loadMassiveDeviceCatalog } from '../src/data/devices.js'
import { calculateSensitivity } from '../src/utils/sensitivity.js'

const ready = () => companionReducer(initialCompanionState, { type: 'READY' })
const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height })

test('Companion: greeting waits for the actual renderer and finishes once', () => {
  let state = companionReducer(initialCompanionState, { type: 'SECTION', section: 'comunidad' })
  assert.equal(state.action, 'WAITING')
  state = companionReducer(state, { type: 'READY' })
  assert.equal(state.action, 'INTRO')
  state = companionReducer(state, { type: 'FINISH', revision: state.revision })
  assert.equal(state.action, 'WAVE')
  assert.equal(companionReducer(state, { type: 'FINISH', revision: 0 }), state)
  state = companionReducer(state, { type: 'FINISH', revision: state.revision })
  assert.equal(state.action, 'IDLE')
  assert.equal(companionReducer(state, { type: 'READY' }), state)
})

test('Companion: scanner loading cannot be interrupted by taps or sections', () => {
  let state = companionReducer(ready(), { type: 'LOADING' })
  state = companionReducer(state, { type: 'SECTION', section: 'comunidad' })
  assert.equal(state.action, 'THINKING')
  assert.equal(companionReducer(state, { type: 'TAP', index: 1 }), state)
  assert.equal(companionReducer(state, { type: 'CHANGE' }), state)
  state = companionReducer(state, { type: 'ERROR' })
  assert.equal(state.action, 'CURIOUS')
  assert.equal(state.busy, false)
})

test('Companion: success, inactivity and return remain mutually exclusive', () => {
  let state = companionReducer(ready(), { type: 'SUCCESS' })
  assert.equal(state.action, 'CELEBRATE')
  state = companionReducer(state, { type: 'INACTIVE', sleepy: true })
  assert.equal(state.action, 'SLEEPY')
  state = companionReducer(state, { type: 'ACTIVITY' })
  assert.equal(state.action, 'RETURN')
})

test('Placement: visible reserved hero anchor wins', () => {
  const anchor = rect(1100, 140, 200, 260)
  assert.deepEqual(chooseCompanionPlacement({ width: 1440, height: 900, anchor }), { ...anchor, mode: 'hero', side: 'right' })
})

test('Placement: right content forces a collision-free left position', () => {
  const obstacle = rect(160, 80, 1280, 820)
  const result = chooseCompanionPlacement({ width: 1440, height: 900, obstacles: [obstacle] })
  assert.equal(result.side, 'left')
  assert.equal(intersects(result, obstacle), false)
})

test('Placement: full character stays at the bottom on desktop/mobile and after resizing', () => {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568]]) {
    const previous = chooseCompanionPlacement({ width, height })
    assert.equal(previous.mode, 'floating')
    assert.equal(previous.bottom, height - 60)
    const next = chooseCompanionPlacement({ width, height: height + 90, previous })
    assert.equal(next.bottom, height + 30)
    assert.ok(next.height < 200)
  }
})

test('Placement: blocked bottom corners dock instead of moving up over content', () => {
  const result = chooseCompanionPlacement({ width: 1440, height: 900, obstacles: [rect(0, 640, 1440, 260)] })
  assert.equal(result.mode, 'dock')
})

test('Framing: hero and compact modes both include the entire character', () => {
  for (const aspect of [.7, 1, 1.5]) {
    const portrait = getCompanionFraming('portrait', aspect)
    const full = getCompanionFraming('full', aspect)
    assert.ok(portrait.centerY + portrait.bottom < 0)
    assert.ok(portrait.centerY + portrait.top > 4.0, 'headroom for jumps')
    assert.ok(full.centerY + full.bottom < 0)
    assert.ok(full.centerY + full.top > 3.7)
    assert.equal(portrait.right, -portrait.left)
  }
  assert.deepEqual(getCompanionFraming('unknown', NaN), getCompanionFraming('full'))
})

test('Placement: dense mobile layout docks; mobile keyboard/dialog hides', () => {
  const args = { width: 390, height: 844, obstacles: [rect(0, 72, 390, 772)], dock: rect(280, 12, 40, 40) }
  assert.equal(chooseCompanionPlacement(args).mode, 'dock')
  assert.equal(chooseCompanionPlacement({ ...args, hidden: true }).mode, 'hidden')
  assert.equal(chooseCompanionPlacement({ ...args, height: 240 }).mode, 'hidden')
})

test('Placement: minimized overrides hero, and a safe existing position does not jitter', () => {
  const args = { width: 1440, height: 900, anchor: rect(1100, 140, 200, 260) }
  assert.equal(chooseCompanionPlacement({ ...args, minimized: true }).mode, 'dock')
  const previous = chooseCompanionPlacement({ width: 1440, height: 900 })
  assert.deepEqual(chooseCompanionPlacement({ width: 1440, height: 900, preferredSide: 'left', previous }), previous)
})

test('Placement: never animate across content or from the hero into controls', () => {
  const start = { ...rect(12, 92, 140, 236), mode: 'floating' }
  const end = { ...rect(1288, 92, 140, 236), mode: 'floating' }
  assert.equal(canAnimatePlacement(start, end, []), true)
  assert.equal(canAnimatePlacement(start, end, [rect(300, 90, 600, 400)]), false)
  assert.equal(canAnimatePlacement({ ...start, mode: 'hero' }, end, []), false)
})

test('Roaming: goes next to the target without covering text, keeps a safe spot', () => {
  const size = { w: 150, h: 230 }
  const heading = rect(100, 300, 500, 80)
  const text = rect(100, 400, 700, 300)
  const spot = chooseRoamingSpot({ width: 1440, height: 900, obstacles: [heading, text], size, target: { x: 700, y: 340 } })
  assert.equal(spot.mode, 'floating')
  assert.ok(!intersects(spot, heading) && !intersects(spot, text))
  assert.ok(Math.abs(spot.left + 75 - 700) < 140, 'near the heading')
  assert.deepEqual(chooseRoamingSpot({ width: 1440, height: 900, obstacles: [], size, previous: spot }), spot)
  assert.equal(chooseRoamingSpot({ width: 1440, height: 900, obstacles: [rect(0, 0, 1440, 900)], size }), null)
})

test('Companion: travel lands with a hop, and presenting points to a side', () => {
  let state = companionReducer(ready(), { type: 'FINISH', revision: 1 })
  state = companionReducer(state, { type: 'FINISH', revision: state.revision })
  state = companionReducer(state, { type: 'MOVE', ms: 900 })
  assert.equal(state.action, 'MOVE_SIDE')
  assert.equal(state.duration, 900)
  state = companionReducer(state, { type: 'FINISH', revision: state.revision })
  assert.equal(state.action, 'HOP')
  assert.equal(state.duration, undefined)
  assert.equal(companionReducer(state, { type: 'PRESENT', side: 'left' }).action, 'POINT_LEFT')
  assert.equal(companionReducer(state, { type: 'PRESENT', side: 'right' }).action, 'POINT_RIGHT')
})

const profile = { years: 2, rootState: 'no-root', dpi: 480, fireButton: 52, fpsTarget: 'auto', gameVersion: 'ff', rankMode: 'de-ranked' }

test('Sensitivity regression: original RedMagic result and BR mode preserved', () => {
  const device = devices.find((d) => d.name === 'RedMagic 11 Pro')
  assert.deepEqual(calculateSensitivity(device, profile, {}).values,
    { general: 200, redDot: 195, scope2x: 186, scope4x: 173, sniper: 157, camera360: 196 })
  const manual = createManualDevice('entry', 'android')
  assert.ok(calculateSensitivity(manual, { ...profile, rankMode: 'br-ranked' }, {}).values.general
    < calculateSensitivity(manual, profile, {}).values.general)
})

test('Sensitivity regression: curated, massive and manual devices keep bounded results', async () => {
  const catalog = await loadMassiveDeviceCatalog()
  assert.ok(catalog.length > 38000)
  const selections = [...devices, catalog.find((d) => d.name === 'Galaxy S8 Active'), createManualDevice('mid', 'android')]
  selections.forEach((device) => {
    assert.ok(device)
    const values = calculateSensitivity(device, profile, {}).values
    assert.equal(Object.keys(values).length, 6)
    Object.values(values).forEach((value) => assert.ok(Number.isFinite(value) && value >= 0 && value <= 200))
  })
  filterDevicesByPlatform(catalog, 'ios').forEach((d) => assert.equal(d.os, 'iOS'))
  filterDevicesByPlatform(catalog, 'tablet').forEach((d) => assert.equal(d.type, 'tablet'))
  filterDevicesByPlatform(catalog, 'android').forEach((d) => assert.ok(d.os === 'Android' && d.type !== 'tablet'))
})

test('Sensitivity regression: hidden Android controls cannot influence Apple devices', () => {
  for (const name of ['iPhone 17 Pro Max', 'iPad Pro 11 M4']) {
    const device = devices.find((d) => d.name === name)
    assert.deepEqual(calculateSensitivity(device, profile, {}).values,
      calculateSensitivity(device, { ...profile, rootState: 'root', dpi: 1200, fpsTarget: '144' }, {}).values)
  }
})

test('Voice: every fixed line has its generated clip', async () => {
  const { existsSync } = await import('node:fs')
  const { summaries, lines } = await import('../src/companion/guide.js')
  for (const lang of ['es', 'pt', 'en']) {
    for (const key of Object.keys(summaries[lang])) assert.ok(existsSync(new URL(`../public/companion/voice/${lang}/summary-${key}.mp3`, import.meta.url)), `${lang} ${key}`)
    for (const [action, list] of Object.entries(lines[lang])) list.forEach((text, i) => {
      if (!/^z+/i.test(text)) assert.ok(existsSync(new URL(`../public/companion/voice/${lang}/${action}-${i}.mp3`, import.meta.url)), `${lang} ${action}-${i}`)
    })
  }
})

test('Voice: each sentence is read in its own language, names the gamer way', async () => {
  const { detectLang, languageChunks, spokenForm } = await import('../src/companion/guide.js')
  assert.equal(detectLang('Elige tu dispositivo y deja que DaniVex arme una base', 'es'), 'es')
  assert.equal(detectLang('Pick your phone and tap the button to copy the values', 'es'), 'en')
  assert.equal(detectLang('Escolha seu celular e toque aqui para copiar', 'es'), 'pt')
  assert.equal(detectLang('Free Fire', 'es'), 'es', 'names alone keep the page language')
  const chunks = languageChunks('Aquí tienes todo para Free Fire. Pick your phone and tap here to start. ¡Listo!', 'es')
  assert.deepEqual(chunks.map((c) => c.lang), ['es', 'en', 'es'])
  assert.match(spokenForm('Usa el Player Scanner en Free Fire', 'es'), /Pléier Escáner.*Frí Fáir/)
  assert.equal(spokenForm('Free Fire', 'en'), 'Free Fire')
})
