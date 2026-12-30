// Who may be offered what, and what a refusal means. The database has the final
// say (community-moderation.sql); this only decides what the menu shows.
export const TIMEOUTS = [10, 60, 60 * 24, 60 * 24 * 7]

export const notSetUp = (error) => error?.code === 'PGRST202' || error?.code === '42883'

// What the person asking may do to someone, for drawing the menu. `mine` and
// `theirs` are 'owner', 'admin' or null; `held` is their time-out or ban.
export function actionsFor({ mine, theirs = null, self = false, held = false }) {
  if (!mine || self || theirs === 'owner') return []
  if (theirs === 'admin') return mine === 'owner' ? ['demote'] : []
  return [...(held ? ['lift'] : []), 'timeout', 'ban', ...(mine === 'owner' ? ['promote'] : [])]
}

// "staff:owner" to the words for it.
export function staffError(error) {
  if (!error) return ''
  const [, why] = /^staff:([a-zA-Z]+)$/.exec(error.message || '') || []
  if (['owner', 'isAdmin', 'ownerOnly', 'self'].includes(why)) return `st_no_${why}`
  return notSetUp(error) ? 'st_setup' : 'st_failed'
}
