import { MIN_ATTEMPTS, STRONG_AT, WEAK_BELOW } from '../../lib/scoring'

// "Topic 1.1 · Physical Quantities" is how a set is filed; its name is enough here.
export function topicName(label) {
  return label.replace(/^Topic [\w.]+ · /, '').replace(/ · all$/, '')
}

export function bandOf(percentage, attempts) {
  if (attempts < MIN_ATTEMPTS) return 'thin'
  if (percentage >= STRONG_AT) return 'good'
  if (percentage < WEAK_BELOW) return 'bad'
  return 'mid'
}

