const profiles = {
  // Hero: the whole chibi on the stage, with headroom for jumps and stretches.
  portrait: { centerX: 0, centerY: 1.98, span: 4.15 },
  full: { centerX: 0, centerY: 1.9, span: 4.25 },
}

export function getCompanionFraming(name, aspect = 1) {
  const { centerX, centerY, span } = profiles[name] || profiles.full
  const ratio = Number.isFinite(aspect) && aspect > 0 ? aspect : 1
  return { centerX, centerY, top: span / 2, bottom: -span / 2, left: -span * ratio / 2, right: span * ratio / 2 }
}
