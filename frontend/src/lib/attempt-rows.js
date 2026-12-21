import { useEffect, useState } from 'react'
import { useAccount } from './account'
import { supabase } from './supabase'
import { useTrialRecords } from './trials'

// Every practice answer a signed-in student has given, newest first, and their
// trial paper records.
export function useStudyHistory() {
  const { user } = useAccount()
  const records = useTrialRecords()
  const [rows, setRows] = useState(null)
  useEffect(() => {
    if (!supabase || !user) return undefined
    let live = true
    supabase
      .from('attempts')
      .select('topic,set_key,set_label,subject,marks,correct,created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(2000)
      .then(({ data }) => {
        if (live) setRows(data || [])
      })
    return () => {
      live = false
    }
  }, [user])

  return { rows: rows || [], records }
}
