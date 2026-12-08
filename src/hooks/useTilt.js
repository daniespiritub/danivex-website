import { useMemo } from 'react'

// Inclinacion 3D que sigue al puntero (solo mouse/lapiz, nunca tactil, y nada
// con "reducir movimiento"). Escribe --rx/--ry/--mx/--my en el elemento; el CSS
// decide cuanto inclina y donde cae el brillo.
const reduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useTilt(strength = 7) {
  return useMemo(() => ({
    onPointerMove(event) {
      if (event.pointerType === 'touch' || reduce()) return
      const el = event.currentTarget
      const r = el.getBoundingClientRect()
      const x = (event.clientX - r.left) / r.width
      const y = (event.clientY - r.top) / r.height
      el.style.setProperty('--ry', `${(x - 0.5) * strength}deg`)
      el.style.setProperty('--rx', `${(0.5 - y) * strength}deg`)
      el.style.setProperty('--mx', `${x * 100}%`)
      el.style.setProperty('--my', `${y * 100}%`)
    },
    onPointerLeave(event) {
      const el = event.currentTarget
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    },
  }), [strength])
}
