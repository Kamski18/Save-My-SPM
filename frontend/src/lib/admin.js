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
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (!supabase || !user) {
      setIsAdmin(false)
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

  // Wait for the auth store: an admin must never see the 404 while their session
  // is still being restored.
  return { ready, isAdmin: ready && isAdmin }
}
