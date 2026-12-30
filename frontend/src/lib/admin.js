import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { useAccount } from './account'

// Whether this session may moderate. The answer comes from the database —
// public.is_admin() is SECURITY DEFINER over a table with no API policies — so
// nothing about who is an admin ships in the bundle, and every moderation write
// is checked again by row-level security. A missing function, a signed-out
// visitor or an ordinary account all read as `false`.
export function useIsAdmin() {
  const { ready, user } = useAccount()
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    if (!supabase || !user) {
      setIsAdmin(null)
      return undefined
    }
    let live = true
    supabase.rpc('is_admin').then(
      ({ data }) => {
        if (live) setIsAdmin(data === true)
      },
      () => {
        if (live) setIsAdmin(false)
      },
    )
    return () => {
      live = false
    }
  }, [user])

  // Wait for the auth store and for the answer: an admin must never see the 404
  // while their session is being restored or the connection is slow.
  return { ready: ready && (!supabase || !user || isAdmin !== null), isAdmin: ready && isAdmin === true }
}

// Reported and hidden posts and replies. `missing` means the moderation SQL has
// not been run on this project, which is a setup step and not an error.
export async function loadReportQueue() {
  const { data, error } = await supabase.rpc('moderation_queue')
  const missing = error?.code === 'PGRST202' || error?.code === '42883'
  return { rows: data || [], missing, error: missing ? null : error }
}

// action: keep, hide or delete. The database checks is_admin() again.
export async function moderateItem(item, action) {
  return supabase.rpc('moderate_item', { item_kind: item.kind, item_id: item.id, item_action: action })
}
