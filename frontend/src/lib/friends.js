import { supabase } from './supabase'
import { checkFriendName, friendError } from './friend-name'

// Each row belongs to the account that added it, so this is a personal list:
// adding a name never writes to, or notifies, the other reader.
// shortcut: one-way list, no friend requests; upgrade if friendships must be
// two-way and accepted.
export async function listFriends(ownerId) {
  if (!supabase || !ownerId) return []
  const { data: rows, error } = await supabase
    .from('friends')
    .select('friend_id')
    .eq('owner_id', ownerId)
    .order('created_at')
  if (error) throw new Error(friendError(error))

  const ids = (rows || []).map((row) => row.friend_id)
  if (!ids.length) return []

  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, username')
    .in('id', ids)
  if (profilesError) throw new Error(friendError(profilesError))

  // Keep the order the names were added in; a profile deleted since is skipped.
  const byId = new Map((profiles || []).map((profile) => [profile.id, profile]))
  return ids.map((id) => byId.get(id)).filter(Boolean)
}

export async function addFriend(ownerId, value) {
  if (!supabase || !ownerId) throw new Error('Sign in first.')
  const name = checkFriendName(value)

  const { data: target, error: findError } = await supabase
    .from('profiles')
    .select('id, username')
    .eq('username', name)
    .maybeSingle()
  if (findError) throw new Error(friendError(findError))
  if (!target) throw new Error(`No account called "${name}".`)
  if (target.id === ownerId) throw new Error('That is your own username.')

  const { error } = await supabase.from('friends').insert({ owner_id: ownerId, friend_id: target.id })
  if (error) throw new Error(friendError(error))
  return target
}

export async function removeFriend(ownerId, friendId) {
  if (!supabase || !ownerId) throw new Error('Sign in first.')
  const { error } = await supabase
    .from('friends')
    .delete()
    .eq('owner_id', ownerId)
    .eq('friend_id', friendId)
  if (error) throw new Error(friendError(error))
}
