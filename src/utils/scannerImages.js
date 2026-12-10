export const PROFILE_IMAGE_HOST = 'www.freefiremania.com.br'
export const PROFILE_IMAGE_NAME = /^[A-Za-z0-9_-]{1,160}\.png$/

// Item/pet icons (public catalogue on jsDelivr). Proxied too, so the visitor's
// browser never contacts a third-party CDN directly (no visitor IP sent to it).
export const ICON_IMAGE_HOST = 'cdn.jsdelivr.net'
export const ICON_IMAGE_PATH = '/gh/ShahGCreator/icon@main/PNG/'
export const ICON_IMAGE_NAME = /^\d{1,15}\.png$/

// Upstream location of each proxied source (query key -> host, path, file name rule).
export const IMAGE_SOURCES = {
  asset: { host: PROFILE_IMAGE_HOST, path: '/images/itens/', name: PROFILE_IMAGE_NAME },
  icon: { host: ICON_IMAGE_HOST, path: ICON_IMAGE_PATH, name: ICON_IMAGE_NAME },
  badge: { host: PROFILE_IMAGE_HOST, path: '/images/passes-badges/', name: PROFILE_IMAGE_NAME },
}

// Old cached profiles also pass through here; no cache purge is necessary.
export function scannerProfileImage(value) {
  if (!value) return ''
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.port || url.username || url.password || url.search || url.hash) return value
    for (const [kind, source] of Object.entries(IMAGE_SOURCES)) {
      if (url.hostname !== source.host || !url.pathname.startsWith(source.path)) continue
      const name = url.pathname.slice(source.path.length)
      if (source.name.test(name)) return `/api/profile-image?${kind}=${encodeURIComponent(name)}`
    }
  } catch { /* Other existing image sources are not proxied. */ }
  return value
}
