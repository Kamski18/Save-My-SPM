// Accounts are optional. With no keys the site builds and browses exactly as
// before; the account, challenge, community and analysis pages say so instead
// of throwing.
// `|| {}` keeps this importable outside Vite (node tests) where import.meta.env
// does not exist.
const env = import.meta.env || {}
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY

export const supabaseUrl = url || ''
export const supabaseAnonKey = anonKey || ''
export const hasSupabase = Boolean(url && anonKey)

// Where the client keeps the session. The same name it would choose itself.
export const SESSION_KEY = hasSupabase ? `sb-${new URL(url).hostname.split('.')[0]}-auth-token` : ''

const ready = []
let pending = null

// The client is a third of the site's code and most visitors read notes signed
// out, so it is only fetched when something needs it.
export function loadSupabase() {
  pending ||= import('@supabase/supabase-js').then(
    ({ createClient }) => {
      const client = createClient(url, anonKey, { auth: { storageKey: SESSION_KEY } })
      ready.forEach((callback) => callback(client))
      return client
    },
    (error) => {
      // Let the next try fetch it again.
      pending = null
      throw error
    },
  )
  return pending
}

// Runs once, when the client first exists and before anything is asked of it.
export function onSupabase(callback) {
  ready.push(callback)
}

const OFFLINE = Object.assign(new Error('Failed to fetch'), { name: 'AuthRetryableFetchError' })

async function replay(steps) {
  let client
  try {
    client = await loadSupabase()
  } catch {
    // The same answer the client gives when its request does not get through.
    return { data: steps[0].name === 'auth' ? { session: null, user: null } : null, error: OFFLINE }
  }
  let owner
  let value = client
  for (const { name, args } of steps) {
    if (args) value = value.apply(owner, args)
    else [owner, value] = [value, value[name]]
  }
  return value
}

// Stands in for the client: `supabase.from('x').select('*')` only writes the
// steps down, and awaiting them fetches the client and takes them. Everything
// asked of it must be awaited, as the real queries must be.
function recorder(steps) {
  return new Proxy(() => {}, {
    get(_target, name) {
      if (typeof name === 'symbol') return undefined
      if (['then', 'catch', 'finally'].includes(name)) {
        return steps.length ? (...args) => replay(steps)[name](...args) : undefined
      }
      return recorder([...steps, { name }])
    },
    apply: (_target, _self, args) => recorder([...steps, { args }]),
  })
}

export const supabase = hasSupabase ? recorder([]) : null
