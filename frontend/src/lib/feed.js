// node --test needs the extension.
import { supabase } from './supabase.js'

// The Community feed: short posts (a question, a note, an explanation or a tip)
// tagged with a subject, which other students upvote and comment on.
// Tables and rules: community_posts, post_comments, post_votes, post_reports and
// the community_posts_scored view (see the feed section of schema.sql).

export const POST_KINDS = ['question', 'note', 'explanation', 'tip']
export const POST_MAX = 2000
export const COMMENT_MAX = 1000

// What the database would refuse, said before sending. Returns an error key.
export function postProblem({ kind, body }) {
  const text = String(body || '').trim()
  if (!POST_KINDS.includes(kind)) return 'feed_errKind'
  if (text.length < 3) return 'feed_errShort'
  if (text.length > POST_MAX) return 'feed_errLong'
  return ''
}

// "Top" is upvotes with a pull towards the new, so a good post from this
// morning can sit above a better one from last month.
export function hotScore(post, now = Date.now()) {
  const hours = Math.max(0, (now - new Date(post.created_at).getTime()) / 36e5)
  return ((post.upvotes || 0) + (post.comments || 0) * 0.5 + 1) / Math.pow(hours + 2, 1.3)
}

export function sortPosts(posts, order = 'new', now = Date.now()) {
  const list = [...posts]
  if (order === 'top') return list.sort((a, b) => hotScore(b, now) - hotScore(a, now))
  return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

// "just now", "5m", "3h", "2d", or a date after a week.
export function ago(iso, now = Date.now()) {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 6e4)
  if (minutes < 1) return { key: 'feed_now' }
  if (minutes < 60) return { key: 'feed_minutes', n: minutes }
  if (minutes < 60 * 24) return { key: 'feed_hours', n: Math.floor(minutes / 60) }
  if (minutes < 60 * 24 * 7) return { key: 'feed_days', n: Math.floor(minutes / 1440) }
  return { key: 'feed_date', date: new Date(iso) }
}

// A refusal from the database, as words for the student.
export function feedError(error) {
  if (!error) return ''
  if (error.code === 'PGRST205' || error.code === '42P01') return 'feed_unavailable'
  if (error.code === '42501') return 'feed_dailyLimit'
  return 'feed_failed'
}

export async function loadFeed({ subject = '' } = {}) {
  if (!supabase) return { posts: [], error: null }
  let query = supabase.from('community_posts_scored').select('*').order('created_at', { ascending: false }).limit(100)
  if (subject) query = query.eq('subject', subject)
  const { data, error } = await query
  return { posts: data || [], error }
}

export async function loadMyUpvotes(ids) {
  if (!supabase || !ids.length) return new Set()
  const { data } = await supabase.from('post_votes').select('post_id').in('post_id', ids)
  return new Set((data || []).map((row) => row.post_id))
}

export async function setUpvote(postId, on) {
  if (!supabase) return {}
  return on
    ? supabase.from('post_votes').insert({ post_id: postId })
    : supabase.from('post_votes').delete().eq('post_id', postId)
}

export async function createPost({ kind, subject, chapter, body, username }) {
  if (!supabase) return { error: { code: 'PGRST205' } }
  return supabase.from('community_posts').insert({
    kind,
    subject: subject || null,
    chapter: chapter || null,
    body: body.trim(),
    author_name: username,
  })
}

export async function deletePost(id) {
  return supabase?.from('community_posts').delete().eq('id', id)
}

export async function reportPost(id) {
  return supabase?.from('post_reports').insert({ post_id: id })
}

export async function loadComments(postId) {
  if (!supabase) return []
  const { data } = await supabase
    .from('post_comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })
    .limit(200)
  return (data || []).sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
}

export async function addComment({ postId, body, username }) {
  if (!supabase) return { error: { code: 'PGRST205' } }
  return supabase.from('post_comments').insert({ post_id: postId, body: body.trim(), author_name: username })
}

export async function deleteComment(id) {
  return supabase?.from('post_comments').delete().eq('id', id)
}
