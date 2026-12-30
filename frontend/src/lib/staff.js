// The owner, admins, time-outs and bans. Nothing here grants anything: the
// database decides who may do what (community-moderation.sql) and answers
// "staff:<why>" when the answer is no.
import { useEffect, useState } from 'react'
import { useAccount } from './account'
import { notSetUp } from './staff-rules'
import { supabase } from './supabase'

// The role is asked for once per account and shared: a quiz review can hold
// forty threads that all want to know.
let asked = { id: null, role: null }
function askRole(id) {
  if (asked.id === id) return asked.role
  const role = supabase.rpc('my_community_role').then(
    async ({ data, error }) => {
      if (!error) return data || null
      if (notSetUp(error)) return null
      asked = { id: null, role: null } // offline: ask again next time
      return null
    },
    () => null,
  )
  asked = { id, role }
  return role
}

export function useRole() {
  const { user } = useAccount()
  const [role, setRole] = useState(null)
  useEffect(() => {
    let live = true
    setRole(null)
    if (supabase && user) askRole(user.id).then((next) => live && setRole(next))
    return () => {
      live = false
    }
  }, [user])
  return role
}

// The reader's own time-out or ban: { kind, ends_at }, or null.
export async function loadRestriction() {
  if (!supabase) return null
  const { data } = await supabase.rpc('my_restriction')
  return data?.[0] || null
}

export async function loadPerson(account) {
  const { data, error } = await supabase.rpc('community_people', { one: account })
  return { person: data?.[0] || null, error }
}

export async function loadPeople(find = '') {
  const { data, error } = await supabase.rpc('community_people', { find })
  return { people: data || [], missing: notSetUp(error), error: notSetUp(error) ? null : error }
}

export async function loadHistory() {
  const { data } = await supabase.rpc('moderation_history')
  return data || []
}

export async function actOn(account, act, minutes = null) {
  return supabase.rpc('community_act', { target: account, act, minutes })
}
