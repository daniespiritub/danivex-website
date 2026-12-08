import { useEffect, useState } from 'react'
import { canAnimatePlacement, chooseCompanionPlacement, chooseRoamingSpot } from './placement.js'

function box(element) {
  if (!element) return null
  const r = element.getBoundingClientRect()
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }
}

const avoidSelector = '[data-companion-obstacle], .navbar, .scanner-nav, .visitor-counter, input, select, button, a, h1, h2, h3, p, li, img, video, table, label, [role="dialog"], .share-card-wrap'
// Preferred size first; smaller sizes fit narrow gutters next to dense tools.
const ROAM_SIZES = [{ w: 150, h: 230 }, { w: 112, h: 172 }, { w: 88, h: 136 }]
const ROAM = ROAM_SIZES[0]
const ROAM_MIN_WIDTH = 900

export function useCompanionPosition({ minimized, dispatch, focus }) {
  const [placement, setPlacement] = useState({ mode: 'hidden', left: 0, top: 0, width: 0, height: 0 })

  useEffect(() => {
    let frame = 0
    let previous
    let activeSection = ''
    let lastFocus = null
    let sectionChanged = false
    let lastUpdate = 0
    let throttle
    const update = () => {
      frame = 0
      lastUpdate = performance.now()
      const width = document.documentElement.clientWidth
      const height = window.innerHeight
      const sections = [...document.querySelectorAll('[data-companion-section]')]
      const section = sections.find((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= height * 0.55 && r.bottom > height * 0.3
      }) || sections[0]
      if (section && activeSection !== section.dataset.companionSection) {
        activeSection = section.dataset.companionSection
        sectionChanged = true
        dispatch({ type: 'SECTION', section: activeSection })
      }
      const editing = width < 800 && document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')
      const keyboard = window.visualViewport && window.visualViewport.height < height * 0.72
      const modal = [...document.querySelectorAll('[role="dialog"], dialog[open], .share-card-overlay')]
        .some((el) => el.getBoundingClientRect().height > 0)
      const obstacles = [...document.querySelectorAll(avoidSelector)]
        .filter((el) => !el.closest('[data-companion-root]'))
        .map(box).filter((r) => r.width && r.height && r.bottom > 0 && r.top < height)
      const anchor = document.querySelector('[data-companion-anchor]')
      const candidate = chooseCompanionPlacement({ width, height, obstacles, previous, minimized,
        anchor: box(anchor),
        dock: box(document.querySelector('[data-companion-dock]')),
        preferredSide: section?.dataset.companionSide || 'right',
        hidden: Boolean(editing || keyboard || modal || section?.dataset.companionAllow === 'false'),
      })
      let chosen = candidate
      const focusNow = focus?.current
      const focusChanged = focusNow && focusNow !== lastFocus
      if (width >= ROAM_MIN_WIDTH && ['floating', 'dock'].includes(candidate.mode) && !minimized) {
        // Go next to the text being read, else next to the current section title.
        let target = null
        if (focusChanged) {
          const r = focusNow.element.getBoundingClientRect()
          target = { x: r.right + ROAM.w / 2 + 12, y: r.top + r.height / 2 }
        } else if (sectionChanged) {
          const heading = section?.querySelector('h2, h1')?.getBoundingClientRect()
          if (heading && heading.bottom > 80 && heading.top < height) target = { x: heading.right + ROAM.w / 2 + 16, y: heading.top + heading.height / 2 }
        }
        for (const size of ROAM_SIZES) {
          const roam = chooseRoamingSpot({ width, height, obstacles, previous: previous?.mode === 'floating' ? previous : null,
            target, size, keep: !target })
          if (roam) { chosen = roam; break }
        }
      }
      if (focusChanged) lastFocus = focusNow
      sectionChanged = false
      const next = { ...chosen, section: activeSection, framing: chosen.mode === 'hero' ? anchor?.dataset.companionFraming || 'full' : 'full' }
      if (!previous || ['mode', 'left', 'top', 'width', 'height', 'framing', 'section'].some((key) => previous[key] !== next[key])) {
        const roaming = width >= ROAM_MIN_WIDTH && previous?.mode === 'floating' && next.mode === 'floating'
        next.animate = roaming || canAnimatePlacement(previous, next, obstacles)
        const dx = previous ? next.left - previous.left : 0
        const distance = previous ? Math.hypot(dx, next.top - previous.top) : 0
        next.travelMs = Math.round(Math.min(1500, Math.max(360, distance * 1.15)))
        next.facing = Math.abs(dx) > 40 ? Math.sign(dx) : 0
        if (previous?.mode === 'floating' && next.mode === 'floating' && distance > 60) dispatch({ type: 'MOVE', ms: next.travelMs })
        previous = next
        setPlacement(next)
      }
    }
    const schedule = () => {
      if (frame || throttle) return
      const elapsed = performance.now() - lastUpdate
      if (elapsed < 75) {
        throttle = window.setTimeout(() => { throttle = 0; frame = requestAnimationFrame(update) }, 75 - elapsed)
      } else frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    document.querySelectorAll('[data-companion-anchor], [data-companion-dock]').forEach((el) => observer.observe(el))
    const mutation = new MutationObserver(schedule)
    mutation.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'aria-modal'] })
    const intersections = new IntersectionObserver(schedule, { threshold: [0, 0.5, 1] })
    document.querySelectorAll('[data-companion-section]').forEach((el) => intersections.observe(el))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.visualViewport?.addEventListener('resize', schedule)
    document.addEventListener('focusin', schedule)
    document.addEventListener('focusout', schedule)
    window.addEventListener('danivex:companion-focus', schedule)
    schedule()
    return () => {
      window.removeEventListener('danivex:companion-focus', schedule)
      cancelAnimationFrame(frame)
      clearTimeout(throttle)
      observer.disconnect()
      mutation.disconnect()
      intersections.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.visualViewport?.removeEventListener('resize', schedule)
      document.removeEventListener('focusin', schedule)
      document.removeEventListener('focusout', schedule)
    }
  }, [minimized, dispatch, focus])

  return placement
}
