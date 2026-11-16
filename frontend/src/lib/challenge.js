// Challenge rules, shared by the challenge list and the play screen. Correct
// answers decide a challenge; when the challenger ticked "count time too", the
// faster player takes a tie on corrects. Anything else is a draw.
// Pure so the rules can be tested without a database.

// A challenge created from the challenges page has neither score until that
// player submits, so both correct counts must be in before there is a verdict.
export function challengeVerdict(challenge) {
  if (!challenge) return { state: 'pending', reason: '' }
  const { challenger_correct: challenger, opponent_correct: opponent } = challenge
  if (challenger == null || opponent == null) return { state: 'pending', reason: '' }
  if (challenger !== opponent) {
    return { state: challenger > opponent ? 'challenger' : 'opponent', reason: 'correct' }
  }
  const { by_time, challenger_seconds, opponent_seconds } = challenge
  if (by_time && challenger_seconds != null && opponent_seconds != null) {
    if (challenger_seconds !== opponent_seconds) {
      return {
        state: challenger_seconds < opponent_seconds ? 'challenger' : 'opponent',
        reason: 'time',
      }
    }
  }
  return { state: 'draw', reason: by_time ? 'time' : 'correct' }
}

// 95 -> "1:35", 12 -> "12s". Challenge times are minutes at most, so a single
// minute field is enough.
export function formatSeconds(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0))
  if (total < 60) return `${total}s`
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}
