import { useState } from 'react'
import { SUPPORT_REASONS, refusalReason } from '../../lib/feed'

// Reads a text before it is sent and keeps what to tell the student.
//   if (!(await allows(body))) return      // the notice is now showing
//   if (refused(error)) return             // the database said no
// `forget` drops the stored draft: words about being hurt are not left on a
// phone that someone at home may pick up.
// `sure` is "post anyway": it passes a nudge, never a block.
export function useModerator(forget) {
  const [notice, setNotice] = useState(null)

  async function allows(texts, { sure = false } = {}) {
    let result = { action: 'allow', reasons: [] }
    try {
      // Only people who write download the word lists.
      const { moderate, moderateAll } = await import('../../lib/moderation')
      result = Array.isArray(texts) ? moderateAll(texts) : moderate(texts)
    } catch {
      // The lists did not load. The database still checks.
    }
    const fine = result.action === 'allow' || (sure && result.action === 'warn')
    setNotice(fine ? null : result)
    if (result.action === 'support') forget?.()
    return fine
  }

  function refused(error) {
    const reason = refusalReason(error)
    const support = SUPPORT_REASONS.includes(reason)
    if (reason) setNotice({ action: support ? 'support' : 'block', reasons: [reason] })
    if (support) forget?.()
    return Boolean(reason)
  }

  return { notice, allows, refused, clear: () => setNotice(null) }
}
