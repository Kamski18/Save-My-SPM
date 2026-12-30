// Adding a friend means typing a username, so these are the checks that run
// before any request. Kept apart from friends.js so they can be tested without
// a Supabase client.
import { saidError } from './said-error.js'

export const FRIEND_SETUP =
  'Friends are not set up on this project yet. Run the newest SQL in supabase/schema.sql.'

export function checkFriendName(value) {
  const name = String(value || '').trim().toLowerCase()
  if (!/^[a-z0-9_]{3,20}$/.test(name)) {
    throw saidError('Usernames are 3–20 letters, numbers or underscores.', 'err_username')
  }
  return name
}

// Postgres and PostgREST have separate codes for "relation does not exist",
// depending on whether the missing table is hit through SQL or the schema cache.
export function friendError(error) {
  if (!error) return ''
  if (error.code === '42P01' || error.code === 'PGRST205') return FRIEND_SETUP
  if (error.code === '23505') return 'That username is already in your friends.'
  return error.message
}

export const friendProblem = (error) => saidError(friendError(error), error?.code === '23505' ? 'err_friendAlready' : '')
