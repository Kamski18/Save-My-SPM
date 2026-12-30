// node --test needs the extension.
import { supabase } from './supabase.js'

// Sends something a student wrote. A sign-in that ran out is renewed and the
// words sent again; if it cannot be renewed the error says so, and so does one
// with no connection. `run` makes a new request each time it is called.
export async function send(run) {
  let result = await run()
  if (result?.status === 401 && result.error) {
    const { data } = await supabase.auth.refreshSession()
    if (data?.session) result = await run()
    if (result?.status === 401) {
      // Without this the site would go on looking signed in, with no way to sign in.
      await supabase.auth.signOut({ scope: 'local' })
      return { ...result, error: { ...result.error, code: 'signed-out' } }
    }
  }
  if (result?.error && result.status === 0) return { ...result, error: { ...result.error, code: 'offline' } }
  return result
}
