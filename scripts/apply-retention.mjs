/*
  One-off: apply the retention periods to Player Scanner data saved BEFORE the
  privacy audit (those keys were written without an expiry).

    profiles  prod:danivex:ffuid:*    -> 30 days
    history   prod:danivex:ffevents:* -> 12 months
  Also deletes the keys of UIDs in api/_data/opt-out-uids.json.

  Only keys with no expiry are touched (TTL = -1). Dry run by default:
    node --env-file=.env.local scripts/apply-retention.mjs            (report only)
    node --env-file=.env.local scripts/apply-retention.mjs --apply    (writes)
  Run it ONLY with the owner's OK and after the new code is deployed.
*/
import { Redis } from '@upstash/redis'
import optOut from '../api/_data/opt-out-uids.json' with { type: 'json' }
import { PROFILE_RETENTION_SECONDS } from '../api/_lib/private-db.js'
import { TIMELINE_RETENTION_SECONDS } from '../api/_lib/timeline.js'

const apply = process.argv.includes('--apply')
const prefix = process.env.KEY_NAMESPACE || 'prod'
const redis = new Redis({ url: process.env.KV_REST_API_URL, token: process.env.KV_REST_API_TOKEN })
const hidden = new Set(optOut.map(String))
const stats = { profiles: 0, history: 0, alreadyExpiring: 0, deleted: 0 }

for (const [pattern, seconds, label] of [
  [`${prefix}:danivex:ffuid:*`, PROFILE_RETENTION_SECONDS, 'profiles'],
  [`${prefix}:danivex:ffevents:*`, TIMELINE_RETENTION_SECONDS, 'history'],
]) {
  let cursor = '0'
  do {
    const [next, keys] = await redis.scan(cursor, { match: pattern, count: 200 })
    cursor = String(next)
    for (const key of keys) {
      const uid = key.split(':').pop()
      if (hidden.has(uid)) {
        stats.deleted++
        if (apply) await redis.del(key)
        continue
      }
      const ttl = await redis.ttl(key)
      if (ttl !== -1) { stats.alreadyExpiring++; continue }
      stats[label]++
      if (apply) await redis.expire(key, seconds)
    }
  } while (cursor !== '0')
}

console.log(apply ? 'Applied:' : 'Dry run (nothing changed):', stats)
