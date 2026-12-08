import { useEffect } from 'react'

// Revela los elementos [data-reveal] al entrar en pantalla con un barrido
// diagonal. El contenido es visible por defecto: solo se oculta cuando este hook
// marca <html class="reveal-ready">, y nunca con "reducir movimiento".
// Se mide con getBoundingClientRect (no IntersectionObserver) porque el estado
// inicial recorta el elemento con clip-path y el observer lo veria sin area.
export function useReveal(deps = []) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const root = document.documentElement
    let pending = [...document.querySelectorAll('[data-reveal]:not(.is-in)')]
    if (!pending.length) return undefined
    root.classList.add('reveal-ready')
    let frame = 0
    const check = () => {
      frame = 0
      const limit = window.innerHeight * 0.92
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect()
        if (r.top < limit && r.bottom > 0) { el.classList.add('is-in'); return false }
        return true
      })
      if (!pending.length) stop()
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check) }
    const stop = () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => { cancelAnimationFrame(frame); stop() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
