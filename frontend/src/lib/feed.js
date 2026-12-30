// node --test needs the extension.
import { send } from './send.js'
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

/* ---------- a post about a paper or a chapter ---------- */

// Links in posts are written by students, so only the site's own study pages
// count: one leading slash, plain characters, no way out through "//" or "..".
const REF = /^\/(?:subject|trials)\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*\/?(?:\?[A-Za-z0-9._~=&-]*)?(?:#[A-Za-z0-9._~=-]*)?$/

export function safeRef(ref) {
  const path = String(ref || '')
  return path.length <= 200 && REF.test(path) && !path.includes('..') ? path : ''
}

// The posts table has one free text column to spare, `chapter`. A link rides in
// it as "Kedah 2026 Paper 1 [/trials/kedah-2026]"; older posts hold only words.
export function packRef(label, ref) {
  const words = String(label || '').replace(/[[\]\s]+/g, ' ').trim().slice(0, 90)
  const path = safeRef(ref)
  return path ? `${words || path} [${path}]` : words
}

export function readRef(chapter) {
  const text = String(chapter || '')
  const [, label, path] = text.match(/^(.*?) ?\[(\/[^\]\s]*)\]$/) || []
  return path === undefined ? { label: text, to: '' } : { label: label || path, to: safeRef(path) }
}

// /community?ask=<label>&subject=<English name>&ref=<path>, from a paper or a
// chapter's "Ask about this".
export function askFrom(params, subjects = []) {
  const label = String(params.get('ask') || '').replace(/\s+/g, ' ').trim().slice(0, 90)
  const ref = safeRef(params.get('ref'))
  const subject = subjects.includes(params.get('subject')) ? params.get('subject') : ''
  return label || ref ? { label: label || ref, ref, subject } : null
}

/* ---------- what is on the page ---------- */

const plain = (text) => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export const isUnanswered = (post) => post.kind === 'question' && !post.comments && !post.helped_comment

// `touched` holds posts the reader just replied to: they stay in "Unanswered"
// until the filter changes instead of vanishing under the reader's thumb.
// `since` is how far back this filter has been loaded: anything older that another
// filter brought in would leave a gap above it. `namesOf` gives a subject's name in both languages, for the search.
export function filterPosts(posts, { view = 'all', subject = '', query = '', userId = '', hidden = NOTHING_HIDDEN, touched = new Set(), namesOf = (name) => name || '', since = '' } = {}) {
  const words = plain(query).split(/\s+/).filter(Boolean)
  const people = new Set(hidden.people.map((person) => person.id))
  return posts.filter((post) => {
    if (hidden.posts.includes(post.id) || people.has(post.author)) return false
    if (subject && post.subject !== subject) return false
    if (since && new Date(post.created_at) < new Date(since)) return false
    if (view === 'unanswered' && !isUnanswered(post) && !touched.has(post.id)) return false
    if (view === 'mine' && post.author !== userId) return false
    const text = words.length ? plain(`${post.body} ${post.author_name} ${namesOf(post.subject)} ${readRef(post.chapter).label}`) : ''
    return words.every((word) => text.includes(word))
  })
}

// The same words from the same person, lately: a double tap or a repeat.
export function isRepeat(posts, userId, body, now = Date.now()) {
  const words = plain(body).replace(/\s+/g, ' ').trim()
  return posts.some(
    (post) =>
      post.author === userId &&
      now - new Date(post.created_at).getTime() < 24 * 36e5 &&
      plain(post.body).replace(/\s+/g, ' ').trim() === words,
  )
}

// Posts and people the reader hid for themselves, on this device only.
export const HIDDEN_KEY = 'sms-feed-hidden'
const NOTHING_HIDDEN = { posts: [], people: [] }

export function cleanHidden(value) {
  const posts = Array.isArray(value?.posts) ? value.posts.filter((id) => typeof id === 'string' || typeof id === 'number') : []
  const people = Array.isArray(value?.people) ? value.people.filter((person) => person?.id && typeof person.name === 'string') : []
  return { posts: posts.slice(-300), people: people.map(({ id, name }) => ({ id, name })) }
}

export function readHidden() {
  try {
    return cleanHidden(JSON.parse(localStorage.getItem(HIDDEN_KEY) || 'null'))
  } catch {
    return NOTHING_HIDDEN
  }
}

export function writeHidden(value) {
  const next = cleanHidden(value)
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(next))
  } catch {
    // Storage blocked: it stays hidden for this visit.
  }
  return next
}

/* ---------- the database ---------- */

// The columns from community-moderation.sql come with every row once it has
// been run. Until then the controls that need them stay out of sight.
export const canModerate = (post) => 'mod_status' in post

// The database repeats the moderation check and answers "moderation:<reason>",
// or "restricted:timeout" and "restricted:ban" for someone who may not post.
export function refusalReason(error) {
  return /^(?:moderation|restricted):([a-z]+)$/.exec(error?.message || '')?.[1] || ''
}

// Refusals that mean the writer needs help, not a telling-off.
export const SUPPORT_REASONS = ['selfharm', 'abuse']

// A refusal from the database, as words for the student.
export function feedError(error, limit = 'feed_dailyLimit') {
  if (!error) return ''
  if (error.code === 'offline') return 'feed_offline'
  if (error.code === 'signed-out') return 'feed_signedOut'
  if (error.code === 'PGRST205' || error.code === '42P01') return 'feed_unavailable'
  if (error.code === '42501') return limit
  return 'feed_failed'
}

export const FEED_PAGE = 100

// One page, newest first. `before` is the time of the last post already there.
// Each filter is asked of the database, so "Mine" finds a post from last year
// without loading everything since. The columns have been in the view from the start.
export async function loadFeed({ view = 'all', subject = '', word = '', userId = '', before = '' } = {}) {
  if (!supabase) return { posts: [], error: null }
  let query = supabase.from('community_posts_scored').select('*').order('created_at', { ascending: false }).limit(FEED_PAGE)
  if (view === 'mine') query = query.eq('author', userId)
  if (view === 'unanswered') query = query.eq('kind', 'question').eq('comments', 0)
  if (subject) query = query.eq('subject', subject)
  if (word) query = query.or(`body.ilike.*${word}*,author_name.ilike.*${word}*,chapter.ilike.*${word}*`)
  // Not "before" but "up to", or two posts in the same instant could lose one.
  if (before) query = query.lte('created_at', before)
  const { data, error } = await query
  return { posts: data || [], error }
}

// The longest word of a search, for the database to look for; filterPosts checks
// the rest. Letters and digits only, so it cannot break out of the filter.
export function searchWord(query) {
  const words = String(query || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []
  const longest = words.sort((a, b) => b.length - a.length)[0] || ''
  return longest.length > 2 ? longest : ''
}

// New rows over old ones, one of each.
export function mergePosts(posts, rows) {
  const byId = new Map(posts.map((post) => [post.id, post]))
  for (const row of rows) byId.set(row.id, row)
  return [...byId.values()]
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
  const row = { kind, subject: subject || null, chapter: chapter || null, body: body.trim(), author_name: username }
  const result = await send(() => supabase.from('community_posts').insert(row))
  // 22001, 23514: too long for the table. The words matter more than the link.
  if (chapter && ['22001', '23514'].includes(result.error?.code)) {
    return supabase.from('community_posts').insert({ ...row, chapter: readRef(chapter).label.slice(0, 40) || null })
  }
  return result
}

export async function deletePost(id) {
  return supabase && send(() => supabase.from('community_posts').delete().eq('id', id))
}

export const REPORT_REASONS = ['rude', 'unsafe', 'contact', 'spam', 'worry']

export async function reportPost(id, reason) {
  if (!supabase) return { error: { code: 'PGRST205' } }
  const result = await supabase.from('post_reports').insert({ post_id: id, reason })
  // PGRST204: no reason column yet. The report still counts without it.
  const { error } = result.error?.code === 'PGRST204' ? await supabase.from('post_reports').insert({ post_id: id }) : result
  // 23505: this reader already reported it, which is what they wanted.
  return { error: error?.code === '23505' ? null : error }
}

export async function reportComment(id, reason) {
  if (!supabase) return { error: { code: 'PGRST205' } }
  const { error } = await supabase.from('comment_reports').insert({ comment_id: id, reason })
  return { error: error?.code === '23505' ? null : error }
}

// The asker marks the reply that helped; a null reply takes the mark back.
export async function markHelped(postId, commentId) {
  if (!supabase) return { error: { code: 'PGRST205' } }
  return supabase.rpc('mark_helped', { asked_post: String(postId), helpful_reply: commentId == null ? null : String(commentId) })
}

export async function loadComments(postId) {
  if (!supabase) return { comments: [], error: null }
  const { data, error } = await supabase
    .from('post_comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })
    .limit(200)
  return { comments: (data || []).sort((a, b) => new Date(a.created_at) - new Date(b.created_at)), error }
}

export async function addComment({ postId, body, username }) {
  if (!supabase) return { error: { code: 'PGRST205' } }
  return send(() => supabase.from('post_comments').insert({ post_id: postId, body: body.trim(), author_name: username }))
}

export async function deleteComment(id) {
  return supabase && send(() => supabase.from('post_comments').delete().eq('id', id))
}
