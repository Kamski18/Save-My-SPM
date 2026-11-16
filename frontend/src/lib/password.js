// How strong a new password looks, for the meter under the field. Deliberately
// a rough guide rather than a policy: the only hard rule is the length the form
// already enforces, and this never blocks anyone from saving.
//
// Length carries most of the score because it is what actually costs an
// attacker; mixing letter cases and symbols adds one point on top.
const CLASSES = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/]

export const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']

export function passwordStrength(value) {
  const password = String(value || '')
  const variety = CLASSES.filter((pattern) => pattern.test(password)).length

  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (password.length >= 16) score += 1
  if (variety >= 3) score += 1

  // Below the minimum the meter says so, whatever the mix of characters.
  if (password.length < 8) score = 0

  const capped = Math.min(score, 4)
  return { score: capped, label: STRENGTH_LABELS[capped], variety }
}
