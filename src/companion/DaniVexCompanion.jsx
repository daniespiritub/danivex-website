import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { PiPauseBold, PiPlayBold, PiMinusBold, PiHandWavingBold, PiSpeakerHighBold, PiSpeakerSlashBold } from 'react-icons/pi'
import { useCompanionController } from './useCompanionController.js'
import { useCompanionPosition } from './useCompanionPosition.js'
import { canSpeak, clipUrl, lines, playClip, readableTarget, shorten, speak, stopSpeaking, summaries } from './guide.js'
import './companion.css'

const Renderer = lazy(() => import('./CompanionRenderer.jsx'))

const LABELS = {
  es: { greet: 'Saludar a DaniVex', pause: 'Pausar movimientos', play: 'Activar movimientos', hide: 'Minimizar Companion', show: 'Mostrar Companion', mute: 'Silenciar voz', unmute: 'Activar voz' },
  pt: { greet: 'Cumprimentar DaniVex', pause: 'Pausar movimentos', play: 'Ativar movimentos', hide: 'Minimizar Companion', show: 'Mostrar Companion', mute: 'Silenciar voz', unmute: 'Ativar voz' },
  en: { greet: 'Say hello to DaniVex', pause: 'Pause motion', play: 'Enable motion', hide: 'Minimize Companion', show: 'Show Companion', mute: 'Mute voice', unmute: 'Enable voice' },
}

class CompanionBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

function Companion() {
  const { state, dispatch, preferences, setPreferences, reduced, visible, pointer, interact } = useCompanionController()
  const [ready, setReady] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [speech, setSpeech] = useState(null)
  const [talking, setTalking] = useState(false)
  const focus = useRef(null)
  const engaged = useRef(false)
  const speaking = useRef(false)
  const timers = useRef({})
  const reading = useRef(null)
  const seen = useRef(new Set())
  const voiceLevel = useRef(null)
  const onUnavailable = useCallback(() => setUnavailable(true), [])
  const onReady = useCallback(() => dispatch({ type: 'READY' }), [dispatch])
  const position = useCompanionPosition({ minimized: Boolean(preferences.minimized || unavailable), dispatch, focus })
  const code = document.documentElement.lang.slice(0, 2)
  const lang = ['es', 'pt', 'en'].includes(code) ? code : 'en'
  const labels = LABELS[lang]
  const voiceOn = preferences.voice !== false && canSpeak()
  const docked = position.mode === 'dock'
  const hidden = position.mode === 'hidden'
  const paused = Boolean(preferences.paused || reduced)
  const present = !preferences.minimized && !unavailable
  const where = useRef({ left: 0, width: 0 })
  useEffect(() => { where.current = { left: position.left, width: position.width } }, [position.left, position.width])

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 650)
    return () => window.clearTimeout(timer)
  }, [])

  const clearReading = useCallback(() => {
    reading.current?.classList.remove('companion-reading')
    reading.current = null
  }, [])

  // Show a line in the bubble; optionally read it aloud and point at an element.
  const say = useCallback((text, { voice = false, element = null, point = false, user = false, clip = null } = {}) => {
    const t = timers.current
    window.clearTimeout(t.hide); window.clearTimeout(t.point)
    clearReading()
    if (element) {
      reading.current = element
      element.classList.add('companion-reading')
      focus.current = { element }
      window.dispatchEvent(new Event('danivex:companion-focus'))
    }
    speaking.current = user ? 'user' : 'auto'
    setSpeech({ text: shorten(text), key: Date.now() })
    const finish = (delay) => {
      window.clearTimeout(t.hide)
      t.hide = window.setTimeout(() => { speaking.current = false; setSpeech(null); setTalking(false); clearReading() }, delay)
    }
    const activated = navigator.userActivation ? navigator.userActivation.hasBeenActive : true
    const readTime = Math.min(9000, Math.max(2600, text.length * 62))
    const canVoice = voice && voiceOn && activated
    if (canVoice && clip) {
      // Pre-generated DaniVex voice; the mouth follows its loudness.
      stopSpeaking()
      finish(readTime + 4000)
      playClip(clipUrl(lang, clip), {
        onStart: () => setTalking(true),
        onEnd: () => { setTalking(false); finish(900) },
        level: (value) => { voiceLevel.current = value },
      }).then((ok) => { if (!ok) finish(readTime) })
    } else {
      const spoken = canVoice && speak(shorten(text, 600), lang, {
        onStart: () => { t.voiceStart = Date.now(); setTalking(true) },
        // A voice that ends at once failed (no voices installed): keep the bubble up to read.
        onEnd: () => { setTalking(false); finish(Date.now() - (t.voiceStart || 0) < 700 ? readTime : 900) },
      })
      if (!spoken) { stopSpeaking(); finish(readTime) }
      else finish(Math.min(40000, 3000 + shorten(text, 600).length * 95))   // fallback if the voice never reports its end
    }
    if (point) {
      t.point = window.setTimeout(() => {
        const box = element?.getBoundingClientRect()
        const middle = where.current.left + where.current.width / 2
        dispatch({ type: 'PRESENT', side: box && box.left + box.width / 2 > middle ? 'right' : 'left' })
      }, 950)
    }
  }, [clearReading, dispatch, lang, voiceOn])

  // Short reaction lines, unless the Companion is already reading something.
  useEffect(() => {
    const options = lines[lang][state.action]
    if (!options || !state.started || speaking.current || !present) return undefined
    const index = state.revision % options.length
    const timer = window.setTimeout(() => say(options[index], { voice: engaged.current, clip: `${state.action}-${index}` }), 0)
    return () => window.clearTimeout(timer)
  }, [state.action, state.revision, state.started, lang, present, say])

  // Summarize each section the first time the visitor reaches it.
  useEffect(() => {
    const section = position.section
    if (!state.started || !section || !present || hidden || seen.current.has(section)) return undefined
    const text = summaries[lang][section]
    if (!text) return undefined
    const timer = window.setTimeout(() => {
      seen.current.add(section)
      // Small screens: no automatic summaries over the content; never interrupt a reading.
      if (window.innerWidth < 700 || speaking.current === 'user') return
      say(text, { voice: engaged.current, point: section !== 'inicio', clip: `summary-${section}` })
    }, section === 'inicio' ? 3600 : 900)
    return () => window.clearTimeout(timer)
  }, [position.section, state.started, lang, present, hidden, say])

  // Click any text: the Companion goes there, points at it and reads it.
  useEffect(() => {
    if (!present) return undefined
    const onClick = (event) => {
      const found = readableTarget(event)
      if (!found) return
      engaged.current = true
      say(found.text, { voice: true, element: found.element, point: true, user: true })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [present, say])

  useEffect(() => {
    const t = timers.current
    return () => { window.clearTimeout(t.hide); window.clearTimeout(t.point); stopSpeaking(); clearReading() }
  }, [clearReading])

  function toggle(key) {
    if (key === 'voice') {
      if (voiceOn) { stopSpeaking(); setTalking(false) }
      setPreferences((current) => ({ ...current, voice: current.voice === false }))
      return
    }
    if (key === 'minimized') { stopSpeaking(); clearReading() }
    setPreferences((current) => ({ ...current, [key]: !current[key] }))
  }

  function onHit() {
    engaged.current = true
    interact()
    const text = summaries[lang][position.section]
    if (text) window.setTimeout(() => say(text, { voice: true, user: true, clip: `summary-${position.section}` }), 0)
  }

  const bubbleSide = docked ? 'dock' : position.mode === 'floating' && position.left < 280 ? 'right' : 'left'

  return (
    <div data-companion-root data-mode={position.mode} data-state={state.action}
      data-framing={position.framing || 'full'}
      data-travel={Boolean(position.animate)}
      data-motion={paused ? 'paused' : 'active'} className="danivex-companion"
      aria-hidden={hidden || undefined}
      style={{ width: position.width || 1, height: position.height || 1, '--travel-ms': `${position.travelMs || 440}ms`,
        transform: `translate3d(${position.left}px, ${position.top}px, 0)`, visibility: hidden ? 'hidden' : 'visible' }}>
      {docked ? (
        <button className="companion-dock-button" type="button" title={preferences.minimized ? labels.show : labels.greet} aria-label={preferences.minimized ? labels.show : labels.greet}
          onClick={() => { setPreferences((current) => ({ ...current, minimized: false })); interact() }}>
          <PiHandWavingBold aria-hidden="true" />
        </button>
      ) : (
        <>
          <button className="companion-hit" type="button" aria-label={labels.greet} title={labels.greet} onClick={onHit} />
          <div className="companion-controls">
            {canSpeak() && (
              <button type="button" onClick={() => toggle('voice')} aria-label={voiceOn ? labels.mute : labels.unmute}
                title={voiceOn ? labels.mute : labels.unmute} aria-pressed={!voiceOn}>
                {voiceOn ? <PiSpeakerHighBold aria-hidden="true" /> : <PiSpeakerSlashBold aria-hidden="true" />}
              </button>
            )}
            <button type="button" onClick={() => toggle('paused')} aria-label={preferences.paused ? labels.play : labels.pause}
              title={preferences.paused ? labels.play : labels.pause} aria-pressed={Boolean(preferences.paused)}>
              {preferences.paused ? <PiPlayBold aria-hidden="true" /> : <PiPauseBold aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => toggle('minimized')} aria-label={labels.hide} title={labels.hide}>
              <PiMinusBold aria-hidden="true" />
            </button>
          </div>
        </>
      )}
      {speech && !hidden && present && (
        <div key={speech.key} className={`companion-bubble bubble-${bubbleSide}`} aria-hidden="true">{speech.text}</div>
      )}
      <div className="companion-stage" style={{ display: docked ? 'none' : undefined }}>
        {ready && present && (
          <Suspense fallback={null}>
            <Renderer action={state.action} pointer={pointer} motion={!paused} framing={position.framing || 'full'}
              facing={position.facing || 0} talking={talking} voiceLevel={voiceLevel}
              active={visible && !hidden && !docked} onUnavailable={onUnavailable} onReady={onReady} />
          </Suspense>
        )}
      </div>
    </div>
  )
}

export default function DaniVexCompanion() {
  return <CompanionBoundary><Companion /></CompanionBoundary>
}
