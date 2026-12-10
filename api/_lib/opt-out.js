/*
  Player opt-out (GDPR art. 17 and 21): UIDs whose owner asked not to appear in
  the Player Scanner. A hidden UID is never sent to providers, never cached and
  never shown. Two sources, merged:
  - api/_data/opt-out-uids.json  (committed list: ["123456789", ...])
  - PLAYER_OPTOUT_UIDS env var   (comma separated, for urgent removals without a deploy of code)
*/
import committedList from '../_data/opt-out-uids.json' with { type: 'json' }

// Static import so the serverless bundler always ships the list with the function.
const fileList = Array.isArray(committedList) ? committedList : []

export function optedOutUids(env = process.env, base = fileList) {
  const fromEnv = String(env.PLAYER_OPTOUT_UIDS || '').split(',')
  return new Set([...base, ...fromEnv].map((value) => String(value).replace(/\D/g, '')).filter(Boolean))
}

export function isOptedOut(uid, env = process.env, base = fileList) {
  return optedOutUids(env, base).has(String(uid || '').replace(/\D/g, ''))
}

export const OPTED_OUT_RESPONSE = Object.freeze({
  ok: false,
  error: 'profile_hidden',
  message: 'Este perfil no está disponible en DaniVex a petición de su titular.',
})
