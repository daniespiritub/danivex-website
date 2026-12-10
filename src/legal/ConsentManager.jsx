import { useCallback, useEffect, useRef, useState } from 'react'
import {
  acceptAll, allowedServices, clearRecord, createRecord, grantedCategories, needsBanner, readRecord, rejectAll, writeRecord,
} from './consent.js'
import { activeServices } from './services.js'
import { OPEN_CONSENT_EVENT, preferredLanguage } from './language.js'
import './legal.css'

const TEXT = {
  es: {
    title: 'Cookies y privacidad',
    body: 'DaniVex solo usa almacenamiento técnico (idioma, preferencias del avatar y esta elección). Las cookies de análisis o publicidad solo se activarían con tu permiso.',
    none: 'Ahora mismo no hay ningún servicio de análisis ni de publicidad activo.',
    accept: 'Aceptar todo', reject: 'Rechazar todo', customize: 'Personalizar', save: 'Guardar selección', close: 'Cerrar sin aceptar',
    necessary: 'Técnicas (siempre activas)', necessaryText: 'Necesarias para que la web funcione y recuerde tus preferencias. No rastrean.',
    analytics: 'Estadísticas', analyticsText: 'Medición de uso con herramientas de terceros. No hay ninguna activa.',
    ads: 'Publicidad', adsText: 'Anuncios no personalizados. Nunca usamos publicidad basada en perfiles. No hay ninguna activa.',
    policy: 'Política de cookies', withdraw: 'Borrar mi elección',
  },
  pt: {
    title: 'Cookies e privacidade',
    body: 'A DaniVex usa apenas armazenamento técnico (idioma, preferências do avatar e esta escolha). Cookies de análise ou publicidade só seriam ativados com a sua permissão.',
    none: 'No momento não há nenhum serviço de análise nem de publicidade ativo.',
    accept: 'Aceitar tudo', reject: 'Rejeitar tudo', customize: 'Personalizar', save: 'Salvar seleção', close: 'Fechar sem aceitar',
    necessary: 'Técnicos (sempre ativos)', necessaryText: 'Necessários para o site funcionar e lembrar as suas preferências. Não rastreiam.',
    analytics: 'Estatísticas', analyticsText: 'Medição de uso com ferramentas de terceiros. Nenhuma está ativa.',
    ads: 'Publicidade', adsText: 'Anúncios não personalizados. Nunca usamos publicidade baseada em perfis. Nenhuma está ativa.',
    policy: 'Política de cookies', withdraw: 'Apagar minha escolha',
  },
  en: {
    title: 'Cookies and privacy',
    body: 'DaniVex only uses technical storage (language, avatar preferences and this choice). Analytics or advertising cookies would only be switched on with your permission.',
    none: 'No analytics or advertising service is active right now.',
    accept: 'Accept all', reject: 'Reject all', customize: 'Customise', save: 'Save selection', close: 'Close without accepting',
    necessary: 'Technical (always on)', necessaryText: 'Needed for the site to work and remember your preferences. They do not track you.',
    analytics: 'Statistics', analyticsText: 'Usage measurement with third-party tools. None is active.',
    ads: 'Advertising', adsText: 'Non-personalised ads only. We never use profile-based advertising. None is active.',
    policy: 'Cookie policy', withdraw: 'Delete my choice',
  },
}

// Fixed at load: the list of services only changes with a new deploy.
const services = activeServices()

function storage() {
  try { return window.localStorage } catch { return null }
}

export default function ConsentManager() {
  const [language, setLanguage] = useState('es')
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState(false)
  const [draft, setDraft] = useState({ analytics: false, ads: false })
  const loaded = useRef(new Set())
  const dialog = useRef(null)
  const returnFocus = useRef(null)
  const t = TEXT[language] || TEXT.es

  // Load only what the stored choice allows; a service never loads twice.
  const apply = useCallback((record) => {
    for (const service of allowedServices(record, { services })) {
      if (loaded.current.has(service.id)) continue
      loaded.current.add(service.id)
      try { service.load() } catch { /* A failing third party never breaks the page. */ }
    }
  }, [])

  useEffect(() => {
    const record = readRecord(storage())
    apply(record)
    const show = needsBanner(record, { services })
    const frame = window.requestAnimationFrame(() => {
      setLanguage(preferredLanguage())
      if (show) { setDraft(grantedCategories(record, { services })); setOpen(true) }
    })
    const onOpen = () => {
      returnFocus.current = document.activeElement
      setLanguage(preferredLanguage())
      setDraft(grantedCategories(readRecord(storage()), { services }))
      setDetails(true)
      setOpen(true)
    }
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen)
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener(OPEN_CONSENT_EVENT, onOpen) }
  }, [apply])

  useEffect(() => {
    if (!open) return undefined
    dialog.current?.querySelector('button')?.focus()
    return undefined
  }, [open, details])

  const finish = useCallback((record) => {
    writeRecord(storage(), record)
    apply(record)
    setOpen(false)
    setDetails(false)
    returnFocus.current?.focus?.()
  }, [apply])

  // Withdrawing a consent already given needs a reload so loaded scripts are gone.
  const decide = (record) => {
    const before = grantedCategories(readRecord(storage()), { services })
    finish(record)
    const revoked = Object.keys(before).some((id) => before[id] && !record.choices[id])
    if (revoked && loaded.current.size) window.location.reload()
  }

  const onKeyDown = (event) => {
    if (event.key === 'Escape') { event.preventDefault(); decide(rejectAll({ services })) }
  }

  if (!open) return null
  const requiresConsent = services.some((service) => service.category !== 'necessary')

  return (
    <div className="consent-layer">
      <section ref={dialog} className="consent-panel" role="dialog" aria-modal="false" aria-labelledby="consent-title" onKeyDown={onKeyDown} data-companion-obstacle>
        <button type="button" className="consent-close" aria-label={t.close} title={t.close} onClick={() => decide(rejectAll({ services }))}>×</button>
        <h2 id="consent-title">{t.title}</h2>
        <p>{t.body}</p>
        {!requiresConsent && <p className="consent-note">{t.none}</p>}
        {details && (
          <ul className="consent-options">
            <li><label><input type="checkbox" checked disabled /> <strong>{t.necessary}</strong></label><span>{t.necessaryText}</span></li>
            <li><label><input type="checkbox" checked={draft.analytics} onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })} /> <strong>{t.analytics}</strong></label><span>{t.analyticsText}</span></li>
            <li><label><input type="checkbox" checked={draft.ads} onChange={(e) => setDraft({ ...draft, ads: e.target.checked })} /> <strong>{t.ads}</strong></label><span>{t.adsText}</span></li>
          </ul>
        )}
        <div className="consent-actions">
          <button type="button" className="consent-btn" onClick={() => decide(rejectAll({ services }))}>{t.reject}</button>
          <button type="button" className="consent-btn" onClick={() => decide(acceptAll({ services }))}>{t.accept}</button>
          {details
            ? <button type="button" className="consent-btn consent-btn-quiet" onClick={() => decide(createRecord(draft, { services }))}>{t.save}</button>
            : <button type="button" className="consent-btn consent-btn-quiet" onClick={() => setDetails(true)}>{t.customize}</button>}
        </div>
        <p className="consent-links">
          <a href="/cookies">{t.policy}</a>
          {details && <button type="button" className="consent-link-btn" onClick={() => { clearRecord(storage()); setOpen(false); if (loaded.current.size) window.location.reload() }}>{t.withdraw}</button>}
        </p>
      </section>
    </div>
  )
}
