/*
  DaniVex Private UID Database - FIX 500

  Esta version evita import JSON con assertion para que Vercel local
  no crashee la serverless function.

  MODO 1:
  Si tienes KV/Upstash configurado, lee y guarda ahi.

  MODO 2:
  Si no tienes KV, usa seedCache en memoria como base inicial.
*/

import { nsKey } from './env-namespace.js'
import { normalizeStoredPlayer, stableProfileHash, CACHE_SCHEMA_VERSION } from './player-model.js'
import { detectPlayerEvents } from './change-detection.js'
import { appendPlayerEvents } from './timeline.js'

// Re-export para compatibilidad con importadores existentes (tests).
export { stableProfileHash }

const KEY_PREFIX = 'danivex:ffuid:'
// 30 days by default; renewed each time the profile is looked up again.
export const PROFILE_RETENTION_SECONDS = Math.max(8 * 24 * 3600, Number(process.env.PROFILE_RETENTION_SECONDS) || 30 * 24 * 3600)

const seedCache = {
  '391832240': {
    uid: '391832240',
    nickname: 'MashメAlan',
    region: 'SAC',
    regionCode: 'SAC',
    regionCountry: 'SAC',
    creationDate: '13 de septiembre de 2018 às 21:35:27',
    lastLogin: '18 de mayo de 2026 às 19:24:35',
    accountAge: 'No disponible',
    level: '82',
    exp: '8.512.274',
    likes: 15872,
    gameVersion: 'OB53',
    pass: 'NV.52 (Não Pago)',
    clan: '-',
    clanId: '',
    clanLevel: '',
    clanMembers: '',
    bio: 'TIKTOK : MASH PRN!',
    skinStatus: 'Error al cargar skin',
    skinError: 'Error al cargar la informacion de la skin.',
    avatar: '',
    banner: '',
    diamonds: 0,
    primeLevel: '',
    sourceUrl: 'https://www.freefiremania.com.br/cuenta/391832240.html',
    provider: 'DaniVex Seed Cache',
    savedAt: '2026-05-19T00:00:00.000Z',
    updatedAt: '2026-05-19T00:00:00.000Z',
  },
  '3430570705': {
    uid: '3430570705',
    nickname: '+56 fortuna',
    region: 'SAC',
    regionCode: 'SAC',
    regionCountry: 'SAC',
    creationDate: '30 de junio de 2021 às 20:29:16',
    lastLogin: '18 de mayo de 2026 às 21:11:49',
    accountAge: 'No disponible',
    level: '78',
    exp: '3.776.430',
    likes: 12775,
    gameVersion: 'OB53',
    pass: 'NV.04 (Não Pago)',
    clan: '6.SENFASIS',
    clanId: '2064548150',
    clanLevel: '6',
    clanMembers: '17',
    bio: 'xile stgo 19',
    skinStatus: 'Mostrar skin del jugador',
    skinError: '',
    avatar: '',
    banner: '',
    diamonds: 0,
    primeLevel: '',
    sourceUrl: 'https://www.freefiremania.com.br/cuenta/3430570705.html',
    provider: 'DaniVex Seed Cache',
    savedAt: '2026-05-19T00:00:00.000Z',
    updatedAt: '2026-05-19T00:00:00.000Z',
  },
}

// Devuelve SOLO el registro persistido en KV (con lastObservedAt, contentHash,
// observedCount) o null. A diferencia de getCachedProfile, no cae al seedCache:
// el read-through necesita distinguir una observacion real almacenada de un
// seed hardcodeado sin frescura.
export async function getStoredProfile(uid) {
  return getFromKv(normalizeUid(uid))
}

export async function getCachedProfile(uid) {
  const cleanUid = normalizeUid(uid)

  const kvProfile = await getFromKv(cleanUid)
  if (kvProfile) {
    return {
      ...kvProfile,
      cacheHit: true,
      cacheSource: 'DaniVex Private DB',
    }
  }

  const seedProfile = seedCache[cleanUid]
  if (seedProfile) {
    return {
      ...seedProfile,
      uid: cleanUid,
      cacheHit: true,
      cacheSource: 'DaniVex Seed Cache',
    }
  }

  return null
}

// Campos "ricos" que solo aporta un proveedor con key (SiamBhau). Si el
// proveedor entrante no los trae (p.ej. SiamBhau cae y sirve el keyless), se
// conservan los del snapshot previo para no perder un dato verificado.
//
// CS: el TIER ahora se deriva del CODIGO autoritativo del juego (rankCSCode via
// SiamBhau, mapeo verificado por ancla) => es un dato FIABLE y se preserva JUNTO a su
// codigo ante un fallo transitorio del proveedor (429/timeout), igual que BR. Un dato
// live nuevo GANA. (Antes NO se preservaba porque el tier no era fiable; ya lo es.)
const RICH_PRESERVE_FIELDS = [
  // BR: se preservan JUNTOS (RP + su subdivision/estrellas derivadas) para que un
  // fallo transitorio muestre el ultimo BR completo y coherente, nunca RP sin division.
  // OJO: solo se preservan si el valor entrante esta VACIO (un RP live nuevo GANA).
  'primeLevel', 'rankBR', 'rankBRDivision', 'rankBRStarLevel', 'rankBRNextThreshold', 'rankBRPointsToNext', 'rankBRPoints', 'season',
  'rankCS', 'rankCSDivision', 'rankCSCode', 'rankCSSource', 'rankCSStars', 'rankCSSeason', 'rankCSRawValue',
  'title', 'badgeCount', 'pet', 'petNickname', 'petSkinName', 'petLevel', 'avatar', 'banner',
  // Clan: solo lo aporta el proveedor rico (SiamBhau). Un refresh keyless (sin
  // region) no lo trae => se conserva el ultimo bueno en vez de vaciarlo.
  'clan', 'clanId', 'clanLevel', 'clanMembers', 'clanLeader',
]

export function preserveRichFields(existing, incoming) {
  if (!existing) return incoming
  const out = { ...incoming }
  for (const field of RICH_PRESERVE_FIELDS) {
    const value = out[field]
    const empty = value === '' || value === undefined || value === null
    if (empty && existing[field]) out[field] = existing[field]
  }
  // outfit es un array: vacio => conservar el previo si lo habia.
  const outfitEmpty = !Array.isArray(out.outfit) || out.outfit.length === 0
  if (outfitEmpty && Array.isArray(existing.outfit) && existing.outfit.length) {
    out.outfit = existing.outfit
  }
  // stats es un objeto: si el fetch entrante no las trajo (endpoint de stats caido
  // o timeout), se conservan las ultimas stats buenas en vez de perderlas.
  const statsEmpty = !out.stats || typeof out.stats !== 'object'
  if (statsEmpty && existing.stats && typeof existing.stats === 'object') {
    out.stats = existing.stats
  }
  // passAlbum: si FFM no publico el album esta vez, conservar el ultimo valido.
  const passEmpty = !out.passAlbum || typeof out.passAlbum !== 'object'
  if (passEmpty && existing.passAlbum && typeof existing.passAlbum === 'object') {
    out.passAlbum = existing.passAlbum
  }
  // csFromFfm: idem, conservar el ultimo rango CS bueno ante fallo transitorio.
  const csEmpty = !out.csFromFfm || typeof out.csFromFfm !== 'object'
  if (csEmpty && existing.csFromFfm && typeof existing.csFromFfm === 'object') {
    out.csFromFfm = existing.csFromFfm
  }
  return out
}

export async function saveCachedProfile(uid, profile) {
  const cleanUid = normalizeUid(uid)

  if (!cleanUid || !profile?.nickname) {
    return {
      saved: false,
      reason: 'missing_uid_or_nickname',
    }
  }

  const now = new Date().toISOString()

  const existing = await getFromKv(cleanUid)
  // Preserva los datos ricos ya conocidos si el proveedor entrante no los trae
  // (ej: SiamBhau cae y sirve el keyless, que no da prime/rank/outfit). NUNCA se
  // sobrescriben campos ricos existentes con vacio. El hash se calcula sobre el
  // registro ya fusionado, asi un refresh keyless sobre un snapshot rico no
  // genera un snapshot nuevo espurio ni dispara eventos falsos.
  const normalized = preserveRichFields(existing, normalizeStoredPlayer(cleanUid, profile))

  const contentHash = stableProfileHash(normalized)

  // Dedup: si el contenido significativo no cambio, NO se reescribe un snapshot
  // nuevo; solo se actualiza lastObservedAt + observedCount.
  if (existing && existing.contentHash === contentHash && existing.schemaVersion === CACHE_SCHEMA_VERSION) {
    const touched = {
      ...existing,
      schemaVersion: CACHE_SCHEMA_VERSION,
      lastObservedAt: now,
      observedCount: (Number(existing.observedCount) || 1) + 1,
    }
    const dedupResult = await saveToKv(cleanUid, touched)
    return dedupResult.ok
      ? { saved: true, dedup: true, observedCount: touched.observedCount, storage: 'kv' }
      : { saved: false, reason: dedupResult.reason || 'kv_not_configured' }
  }

  const record = {
    ...normalized,
    schemaVersion: CACHE_SCHEMA_VERSION,
    contentHash,
    firstObservedAt: existing?.firstObservedAt || now,
    lastObservedAt: now,
    observedCount: (Number(existing?.observedCount) || 0) + 1,
    savedAt: existing?.savedAt || profile.savedAt || now,
    updatedAt: now,
  }

  const result = await saveToKv(cleanUid, record)

  // Historical Intelligence: si actualizamos un perfil EXISTENTE con contenido
  // distinto, detectamos que cambio y lo registramos en el timeline
  // (best-effort). En la primera observacion no hay con que comparar.
  let events = []
  if (result.ok && existing) {
    events = detectPlayerEvents(existing, normalized)
    if (events.length) await appendPlayerEvents(cleanUid, events, now)
  }

  return result.ok
    ? { saved: true, dedup: false, changed: Boolean(existing), observedCount: record.observedCount, events, storage: 'kv' }
    : { saved: false, reason: result.reason || 'kv_not_configured' }
}

async function getFromKv(uid) {
  const config = getKvConfig()
  if (!config) return null

  try {
    const response = await fetch(`${config.url}/get/${encodeURIComponent(nsKey(KEY_PREFIX + uid))}`, {
      headers: {
        Authorization: `Bearer ${config.token}`,
      },
    })

    if (!response.ok) return null

    const data = await response.json()
    if (!data?.result) return null

    return typeof data.result === 'string'
      ? JSON.parse(data.result)
      : data.result
  } catch {
    return null
  }
}

async function saveToKv(uid, profile) {
  const config = getKvConfig()

  if (!config) {
    return {
      ok: false,
      reason: 'kv_not_configured',
    }
  }

  try {
    const value = JSON.stringify(profile)
    // Storage limitation (GDPR art. 5(1)(e)): a profile nobody looks up again is deleted after the retention period.
    const response = await fetch(`${config.url}/set/${encodeURIComponent(nsKey(KEY_PREFIX + uid))}?EX=${PROFILE_RETENTION_SECONDS}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
      },
      body: value,
    })

    return {
      ok: response.ok,
      reason: response.ok ? '' : `kv_http_${response.status}`,
    }
  } catch (error) {
    return {
      ok: false,
      reason: error.message,
    }
  }
}

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

  if (!url || !token) return null

  return { url, token }
}

function normalizeUid(value) {
  return String(value || '').replace(/[^\d]/g, '').slice(0, 14)
}
