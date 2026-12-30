import { useEffect, useMemo, useState } from 'react'
import { useAccount } from './account'
import { useDeviceRows } from './device-attempts'
import { supabase } from './supabase'
import { useTrialRecords } from './trials'

// Every practice answer of this student, and their trial paper records: what the
// account holds, plus what was finished on this device while signed out.
// `loading` is true until the account has answered, so a page can wait instead
// of showing a wall of zeros.
export function useStudyHistory() {
  const { ready, user } = useAccount()
  // The id, not the object: a refreshed session hands back a new one.
  const userId = user?.id
  const records = useTrialRecords()
  const device = useDeviceRows()
  const [saved, setSaved] = useState(null)
  useEffect(() => {
    setSaved(null)
    if (!supabase || !userId) return undefined
    let live = true
    supabase
      .from('attempts')
      .select('topic,set_key,set_label,subject,question_key,marks,correct,created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(2000)
      .then(({ data }) => {
        if (live) setSaved(data || [])
      })
    return () => {
      live = false
    }
  }, [userId])

  const rows = useMemo(() => [...(saved || []), ...device], [saved, device])
  return { rows, records, loading: Boolean(supabase) && (!ready || Boolean(userId && saved === null)), signedIn: Boolean(userId) }
}
