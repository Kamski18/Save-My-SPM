// node --test needs the extension.
import { send } from './send.js'
import { supabase } from './supabase.js'

// A thread follows the question: <setKey>/<index>. Chapter practice has none.
const EXPLAINABLE = /^(trial|community)\//

export function explanationKey(setKey, index) {
  if (!setKey || !EXPLAINABLE.test(setKey) || !Number.isInteger(index) || index < 0) return ''
  return `${setKey}/${index}`
}

// 3 an explanation, 1 a question, 2 a like, -1 a dislike.
export function pointsOf(row) {
  return (
    (row.questions || 0) +
    3 * (row.explanations || 0) +
    2 * (row.likes || 0) -
    (row.dislikes || 0)
  )
}

export function rankLeaderboard(rows, limit = 10) {
  return [...rows]
    .map((row) => ({ ...row, points: pointsOf(row) }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.likes - a.likes ||
        String(a.username).localeCompare(String(b.username)),
    )
    .slice(0, limit)
}

// The reader with the most liked explanations overall, for the one-line highlight.
export function mostLiked(rows) {
  const best = [...rows].sort((a, b) => b.likes - a.likes || b.points - a.points)[0]
  return best && best.likes > 0 ? best : null
}

export async function loadExplanations(key) {
  if (!supabase || !key) return []
  const { data } = await supabase
    .from('community_explanations_scored')
    .select('*')
    .eq('question_key', key)
    .order('likes', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(50)
  return data || []
}

// Explanations from every question, for the Community page: the newest or the most
// helpful, all of them or one writer's. Unlike a single thread, a failure is told apart
// from "none yet", because here it would leave the whole section empty.
export const EXPLAINED_ROWS = 200
export async function loadExplained({ order = 'new', author = '', from = 0 } = {}) {
  if (!supabase) return { rows: [], error: null }
  let query = supabase.from('community_explanations_scored').select('*')
  if (author) query = query.eq('author', author)
  if (order === 'top') query = query.order('likes', { ascending: false })
  const { data, error } = await query.order('created_at', { ascending: false }).range(from, from + EXPLAINED_ROWS - 1)
  return { rows: data || [], error }
}

// Whole threads, for a few questions at once.
export async function loadThreads(keys) {
  if (!supabase || !keys.length) return []
  const { data, error } = await supabase.from('community_explanations_scored').select('*').in('question_key', keys).limit(1000)
  if (error) throw error
  return data || []
}

// The reader's own votes, so a button can show which one is pressed. The policy
// on the table only ever returns their rows.
export async function loadMyVotes(ids) {
  if (!supabase || !ids.length) return {}
  const { data } = await supabase
    .from('explanation_votes')
    .select('explanation_id,value')
    .in('explanation_id', ids)
  return Object.fromEntries((data || []).map((vote) => [vote.explanation_id, vote.value]))
}

// Tapping the pressed button again removes the vote; the row is the vote, so
// "none" is the absence of a row.
export async function castVote(explanationId, value, previous) {
  if (!supabase) return
  if (previous === value) {
    return supabase.from('explanation_votes').delete().eq('explanation_id', explanationId)
  }
  return supabase
    .from('explanation_votes')
    .upsert({ explanation_id: explanationId, value }, { onConflict: 'explanation_id,voter' })
}

export async function postExplanation({ key, body, subject, username }) {
  if (!supabase) return { error: { message: 'Explanations need accounts on this build.' } }
  const row = { question_key: key, subject: subject || null, body: body.trim(), author_name: username }
  const { error } = await send(() => supabase.from('community_explanations').insert(row))
  return { error }
}

export async function loadLeaderboard() {
  if (!supabase) return []
  const { data } = await supabase.from('community_leaderboard').select('*').limit(200)
  return data || []
}
