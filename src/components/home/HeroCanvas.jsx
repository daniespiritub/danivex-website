import { useEffect, useRef } from 'react'

// Fondo vivo del hero: chispas que suben (rojo a la izquierda, azul a la
// derecha), dos haces de luz diagonales y un suelo en perspectiva. Canvas 2D,
// DPR limitado, se pausa fuera de pantalla o con la pestaña oculta y dibuja un
// solo fotograma fijo con "reducir movimiento".
const RED = [255, 70, 70]
const BLUE = [70, 130, 255]

function makeEmber(w, h, fresh) {
  const left = Math.random() < 0.5
  const x = left ? Math.random() * w * 0.55 : w * 0.45 + Math.random() * w * 0.55
  return {
    x,
    y: fresh ? Math.random() * h : h + Math.random() * 40,
    r: 0.6 + Math.random() * 1.9,
    vy: 0.25 + Math.random() * 0.9,
    drift: (Math.random() - 0.5) * 0.35,
    phase: Math.random() * Math.PI * 2,
    life: 0.35 + Math.random() * 0.65,
    color: left ? RED : BLUE,
  }
}

export default function HeroCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let embers = []
    let raf = 0
    let visible = true
    let t = 0
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(140, Math.max(40, (w * h) / 9000)))
      embers = Array.from({ length: count }, () => makeEmber(w, h, true))
    }

    const drawFloor = () => {
      const horizon = h * 0.7
      ctx.save()
      ctx.globalAlpha = 0.5
      ctx.lineWidth = 1
      for (let i = -12; i <= 12; i += 1) {
        const x = w / 2 + i * (w / 14) + pointer.x * 18
        const g = ctx.createLinearGradient(0, horizon, 0, h)
        g.addColorStop(0, 'rgba(255,255,255,0)')
        g.addColorStop(1, i < 0 ? 'rgba(255,70,70,.22)' : 'rgba(70,130,255,.22)')
        ctx.strokeStyle = g
        ctx.beginPath()
        ctx.moveTo(w / 2 + i * 6, horizon)
        ctx.lineTo(x + i * (w / 9), h)
        ctx.stroke()
      }
      const speed = reduce ? 0 : (t * 0.35) % 1
      for (let j = 0; j < 9; j += 1) {
        const p = ((j + speed) / 9) ** 2.2
        const y = horizon + p * (h - horizon)
        ctx.strokeStyle = `rgba(255,255,255,${0.025 + p * 0.07})`
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
      ctx.restore()
    }

    const drawBeams = () => {
      const sway = Math.sin(t * 0.6) * 0.04
      const beams = [
        { x: w * (0.04 + sway) + pointer.x * 30, c: RED, a: -0.42, k: 1 },
        { x: w * (0.22 + sway) + pointer.x * 20, c: RED, a: -0.18, k: 0.55 },
        { x: w * (0.96 - sway) + pointer.x * 30, c: BLUE, a: 0.42, k: 1 },
        { x: w * (0.78 - sway) + pointer.x * 20, c: BLUE, a: 0.18, k: 0.55 },
      ]
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (const b of beams) {
        ctx.save()
        ctx.translate(b.x, -h * 0.1)
        ctx.rotate(b.a)
        const half = w * 0.13 * b.k
        const a = (0.34 + Math.sin(t * 1.3 + b.k) * 0.05) * b.k
        const g = ctx.createLinearGradient(-half, 0, half, 0)
        g.addColorStop(0, `rgba(${b.c.join(',')},0)`)
        g.addColorStop(0.5, `rgba(${b.c.join(',')},${a})`)
        g.addColorStop(1, `rgba(${b.c.join(',')},0)`)
        const fall = ctx.createLinearGradient(0, 0, 0, h * 1.5)
        fall.addColorStop(0, 'rgba(0,0,0,0)')
        fall.addColorStop(1, 'rgba(0,0,0,1)')
        ctx.fillStyle = g
        ctx.fillRect(-half, 0, half * 2, h * 1.5)
        ctx.globalCompositeOperation = 'destination-out'
        ctx.globalAlpha = 0.55
        ctx.fillStyle = fall
        ctx.fillRect(-half, 0, half * 2, h * 1.5)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'lighter'
        ctx.restore()
      }
      ctx.restore()
    }

    const drawEmbers = () => {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (const e of embers) {
        if (!reduce) {
          e.y -= e.vy
          e.x += e.drift + Math.sin(t * 1.5 + e.phase) * 0.25
          if (e.y < -20) Object.assign(e, makeEmber(w, h, false))
        }
        const fade = Math.max(0, Math.min(1, e.y / h)) * e.life
        const px = e.x + pointer.x * 14 * e.r
        const py = e.y + pointer.y * 10 * e.r
        const glow = ctx.createRadialGradient(px, py, 0, px, py, e.r * 5)
        glow.addColorStop(0, `rgba(${e.color.join(',')},${0.85 * fade})`)
        glow.addColorStop(1, `rgba(${e.color.join(',')},0)`)
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(px, py, e.r * 5, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    const frame = () => {
      t += 1 / 60
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      ctx.clearRect(0, 0, w, h)
      drawBeams()
      drawFloor()
      drawEmbers()
      if (!reduce && visible) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      if (reduce) frame()
      else if (visible && !document.hidden) raf = requestAnimationFrame(frame)
    }

    const onMove = (event) => {
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2
    }
    const onVisibility = () => { if (document.hidden) cancelAnimationFrame(raf); else start() }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start(); else cancelAnimationFrame(raf)
    })

    resize()
    start()
    io.observe(canvas)
    const ro = new ResizeObserver(() => { resize(); if (reduce) frame() })
    ro.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />
}
