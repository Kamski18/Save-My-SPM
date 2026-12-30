import { useEffect, useState } from 'react'
import { SESSION_KEY, hasSupabase, loadSupabase, onSupabase, supabase, supabaseAnonKey, supabaseUrl } from './supabase'
import { packQuestions } from './challenge'
import { clearDrafts } from './draft'
import { grade } from './scoring'
import { isReservedName, passwordProblem, randomUsername } from './username'
import { setStudyUser, pullStudy, leaveStudy } from './study'
import { checkAvatarFile, cleanPhoto } from './avatar'
import { markStudied } from './streak'
import { SUPPORT_REASONS, refusalReason } from './feed'
import { saidError } from './said-error'
import { send } from './send'

// One auth store for the whole tab. Pages subscribe with useAccount() instead of
// each holding its own session; the store is fed by Supabase's auth listener so
// a sign-in, sign-out or token refresh anywhere updates every page.
let state = { ready: !hasSupabase, user: null, username: null, avatar: null }
const listeners = new Set()
let profileCache = null

function set(next) {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener(state))
}

// Every account needs a public username: everything social (challenges, uploads,
// author names) keys off one. A password account carries the name it was made
// with in its address, so a name that was lost on the way (the connection
// dropped after the account was made) is saved again here. A Google account gets
// a random handle, which keeps the reader's address off the scoreboard; /account
// lets them change it.
async function createProfile(user) {
  const [local, domain] = (user.email || '').split('@')
  if (!domain) return null
  const chosen = domain === SYNTHETIC_DOMAIN || domain === LEGACY_DOMAIN ? local : null

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const name = (attempt === 0 && chosen) || randomUsername()
    const { error } = await supabase.from('profiles').insert({ id: user.id, username: name })
    if (!error) return name
    // 23505 is the unique violation: either this account has its row by now, or
    // that name is taken and the next one is tried.
    if (error.code !== '23505') return null
    const { data } = await supabase.from('profiles').select('username').eq('id', user.id).maybeSingle()
    if (data) return data.username
  }
  return null
}

// The sign-up form and the auth listener both ask at the same moment.
let naming = null
function nameAccount(user) {
  naming ||= createProfile(user).finally(() => {
    naming = null
  })
  return naming
}

// Offline, a session past its hour cannot be renewed and is reported as none,
// but it stays in storage, unlike one that was signed out or refused. The
// student is still signed in.
function sessionWaiting() {
  try {
    const stored = JSON.parse(localStorage.getItem(SESSION_KEY))
    return stored?.user?.id ? stored : null
  } catch {
    return null
  }
}

let leaving = false
let latestCall = 0

async function applySession(given) {
  // The lists are being taken off this browser; a late event must not bring
  // them back.
  if (leaving && given) return
  const session = given || (leaving ? null : sessionWaiting())
  const user = session?.user ?? null
  latestCall += 1
  const call = latestCall
  // Highlights, saved chapters and reading positions follow the account too.
  setStudyUser(user?.id)
  pullStudy()
  if (!user) {
    profileCache = null
    set({ ready: true, user: null, username: null, avatar: null })
    return
  }
  // An empty cache entry means the name could not be read or saved last time,
  // so it is asked for again instead of trusted.
  if (profileCache?.id === user.id && profileCache.username) {
    set({ ready: true, user, username: profileCache.username, avatar: profileCache.avatar })
    return
  }
  // `avatar_path` arrives with the profile-photo SQL. Before that runs the
  // select fails as a whole, so retry for the name alone rather than showing
  // an account with no username.
  let { data, error } = await supabase.from('profiles').select('username, avatar_path').eq('id', user.id).maybeSingle()
  if (error) {
    ;({ data, error } = await supabase.from('profiles').select('username').eq('id', user.id).maybeSingle())
  }
  // Only a clear "no such row" makes a new name, never a failed read.
  const username = data?.username ?? (error ? null : await nameAccount(user))
  // Signed out, or someone else signed in, while the name was on its way.
  if (call !== latestCall) return
  profileCache = { id: user.id, username, avatar: data?.avatar_path ?? null }
  set({ ready: true, user, username, avatar: profileCache.avatar })
}

if (supabase) {
  // This also reports the session found at the start.
  onSupabase((client) => {
    client.auth.onAuthStateChange((_event, session) => {
      applySession(session)
    })
  })
  // Back from Google the session is in the address.
  if (sessionWaiting() || /[#&?](access_token|code|error)=/.test(window.location.hash + window.location.search)) {
    loadSupabase().catch(() => {})
  } else {
    applySession(null)
  }
  // Signed in from another tab before this one had any use for the client.
  window.addEventListener('storage', (event) => {
    if (event.key === SESSION_KEY && event.newValue) loadSupabase().catch(() => {})
  })
  // On a dead line the client keeps retrying for half a minute, and every page
  // that asks who is signed in would stay empty until it gives up.
  setTimeout(() => {
    if (state.ready) return
    const user = sessionWaiting()?.user ?? null
    if (user) setStudyUser(user.id)
    set({ ready: true, user })
  }, 2500)
  window.addEventListener('online', () => {
    if (state.user && !state.username) applySession({ user: state.user })
  })
}

export function useAccount() {
  const [snapshot, setSnapshot] = useState(state)
  useEffect(() => {
    listeners.add(setSnapshot)
    setSnapshot(state)
    return () => listeners.delete(setSnapshot)
  }, [])
  return snapshot
}

export function normaliseUsername(value) {
  return String(value || '').trim().toLowerCase()
}

// What Supabase says in English, as an error the page can show in either
// language. Anything rare keeps its own words.
function authError(error) {
  const message = error?.message || 'Could not sign in.'
  if (error?.code === 'invalid_credentials' || /invalid login credentials/i.test(message)) return saidError(message, 'err_badLogin')
  if (error?.code === 'user_already_exists' || /already registered/i.test(message)) return saidError(message, 'err_nameTaken')
  if (error?.code === 'over_request_rate_limit' || error?.status === 429) return saidError(message, 'err_tooMany')
  if (error?.name === 'AuthRetryableFetchError' || /failed to fetch|load failed|networkerror/i.test(message)) return saidError(message, 'err_offline')
  return new Error(message)
}

function checkUsername(username) {
  const name = normaliseUsername(username)
  if (!/^[a-z0-9_]{3,20}$/.test(name)) {
    throw saidError('Username must be 3–20 letters, numbers or underscores.', 'err_username')
  }
  return name
}

// Names show on the feed, the leaderboard and challenges, so a new one goes
// through the same word lists as a post. Existing names can still sign in.
async function checkKind(name) {
  if (isReservedName(name)) throw saidError('Please pick a different username.', 'err_nameKind')
  let result = { action: 'allow' }
  try {
    const { moderate } = await import('./moderation.js')
    result = moderate(name.replace(/_/g, ' '))
  } catch {
    // The lists did not load; a name can still be reported.
  }
  if (result.action !== 'allow') throw saidError('Please pick a different username.', 'err_nameKind')
}

function checkCredentials(username, password) {
  const name = checkUsername(username)
  if (String(password || '').length < 6) {
    throw saidError('Password must be at least 6 characters.', 'err_shortPassword')
  }
  return name
}

// Usernames are public, so a guessable password is all that guards an account.
// Only new passwords are held to this: existing ones still sign in.
function checkNewPassword(password, username) {
  const problem = passwordProblem(password, username)
  if (problem) throw saidError(problem === 'err_newPassword' ? 'Use at least 8 characters.' : 'That password is too easy to guess.', problem)
}

// shortcut: the username is turned into a fixed synthetic email because
// Supabase accounts are email based and this project has no mail sender. It needs
// "Confirm email" switched off in the Supabase dashboard; add a real email field
// if password resets or verification are ever needed.
//
// The domain must be one nobody can register. `.invalid` is reserved by RFC 2606
// for exactly this, so no attacker can ever own it and use Google sign-in with
// alice@<domain> to be linked onto alice's password account. A domain the site
// merely plans to buy would not be safe.
export const SYNTHETIC_DOMAIN = 'save-my-spm.invalid'
// Where those addresses pointed before 2026-11-16. Sign-in still tries it so
// existing accounts are not locked out; nothing new is created there.
export const LEGACY_DOMAIN = 'save-my-spm.app'

function emailFor(name) {
  return `${name}@${SYNTHETIC_DOMAIN}`
}

// Asks the database about this one name, or the table where it has no such function.
async function nameTaken(name) {
  const { data, error } = await supabase.rpc('username_taken', { name })
  if (!error) return data === true
  const { data: row } = await supabase.from('profiles').select('id').eq('username', name).maybeSingle()
  return Boolean(row)
}

export async function signUp(username, password) {
  if (!supabase) throw new Error('Accounts are not configured on this site yet.')
  const name = checkUsername(username)
  checkNewPassword(password, name)
  await checkKind(name)

  const email = emailFor(name)
  const taken = await nameTaken(name)
  let { data, error } = taken ? { error: { code: 'user_already_exists' } } : await supabase.auth.signUp({ email, password })
  if (error?.code === 'user_already_exists' || /already registered/i.test(error?.message || '')) {
    // The first try may have made the account and lost the answer. Whoever knows
    // its password is the student who made it.
    const mine = await supabase.auth.signInWithPassword({ email, password })
    if (mine.error) throw saidError('That username is already taken.', 'err_nameTaken')
    data = mine.data
    error = null
  }
  if (error) throw authError(error)
  if (!data.session) throw new Error('Sign-up needs "Confirm email" turned off in Supabase Auth settings.')

  await applySession(data.session)
  return name
}

export async function signIn(username, password) {
  if (!supabase) throw new Error('Accounts are not configured on this site yet.')
  if (String(password || '').length < 6) {
    throw saidError('Password must be at least 6 characters.', 'err_shortPassword')
  }

  // A Google reader who has also set a password signs in with the address
  // Google knows, not with a username — so an @ is taken as a literal email.
  const typed = normaliseUsername(username)
  if (typed.includes('@')) {
    const { error } = await supabase.auth.signInWithPassword({ email: typed, password })
    if (error) throw authError(error)
    return typed
  }

  // Accounts created before the domain moved still live on the old address, so
  // a rejected username is retried there once. Only a credentials rejection is
  // retried: a network failure or a rate limit should not become two attempts.
  const name = checkCredentials(username, password)
  let lastError = null
  for (const email of [emailFor(name), `${name}@${LEGACY_DOMAIN}`]) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (!error) return email
    lastError = error
    if (error.status !== 400) break
  }
  throw authError(lastError)
}

// Google readers get a second way in: a password on their own address. Losing
// access to the Google account would otherwise lock them out for good, since
// this project has no mail sender to recover an account with.
export async function setPassword(password) {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  checkNewPassword(password, state.username)
  const { error } = await supabase.auth.updateUser({
    password,
    // The flag is what the account page reads back. Supabase only adds an email
    // identity when one did not exist, so the identity list alone is not enough.
    data: { has_password: true },
  })
  if (error) throw authError(error)
}

// Google is the one-click path. The browser leaves this page for Google and
// comes back to /account with a session in the URL fragment, which Supabase's
// client picks up on its own.
export async function signInWithGoogle() {
  if (!supabase) throw new Error('Accounts are not configured on this site yet.')

  // Supabase answers a disabled provider by navigating the browser to a JSON
  // error page, so ask the public settings first and keep the failure readable.
  const settings = await fetch(`${supabaseUrl}/auth/v1/settings`, {
    headers: { apikey: supabaseAnonKey },
  })
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null)
  if (!settings) throw saidError('Could not connect.', 'err_offline')
  if (!settings.external?.google) {
    throw saidError('Google sign-in is not enabled on this project yet.', 'err_google')
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/account` },
  })
  if (error) throw authError(error)
}

// Resolves to false when something saved here could not be sent to the account
// and is kept on this browser for its owner instead.
export async function signOut() {
  if (!supabase) return true
  leaving = true
  try {
    const sent = await leaveStudy()
    // `local`: this browser only, and it does not need the network. The default
    // would sign the student out of their phone as well, and offline do nothing.
    let timer
    await Promise.race([
      supabase.auth.signOut({ scope: 'local' }).catch(() => {}),
      new Promise((resolve) => (timer = setTimeout(resolve, 2500))),
    ])
    clearTimeout(timer)
    try {
      // An expired session is first renewed, which can take long on a bad line.
      localStorage.removeItem(SESSION_KEY)
    } catch {
      // Storage is blocked, so the session was never kept.
    }
    await applySession(null)
    clearDrafts()
    return sent
  } finally {
    leaving = false
  }
}

// Renaming is offered on /account, mainly so a Google account can swap its
// generated handle for something readable.
export async function updateUsername(value) {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  const name = checkUsername(value)
  if (name === state.username) return name
  await checkKind(name)
  // An account whose name was never saved has no row to change yet.
  if (!state.username && !(await nameAccount(state.user))) throw saidError('Could not connect.', 'err_offline')

  const { error } = await supabase.from('profiles').update({ username: name }).eq('id', state.user.id)
  // 23505 is the unique violation: profiles.username is unique.
  if (error) throw error.code === '23505' ? saidError('That username is already taken.', 'err_nameTaken') : authError(error)

  profileCache = { ...profileCache, id: state.user.id, username: name }
  set({ username: name })
  return name
}

const AVATAR_SETUP =
  'Profile photos are not set up on this project yet. Run the newest SQL in supabase/schema.sql.'

// The freshly uploaded file is named with a timestamp so every change gets a
// new URL; a cached copy of the previous photo can then never be shown.
// Old photos are deleted after the profile row points at the new one, so a failed delete leaves an orphan file rather than a broken avatar.
export async function setAvatar(file) {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  await checkAvatarFile(file)
  const photo = await cleanPhoto(file)
  const path = `${state.user.id}/avatar-${Date.now()}.jpg`

  const { error } = await supabase
    .storage.from('avatars')
    .upload(path, photo, { contentType: photo.type, cacheControl: '3600', upsert: false })
  if (error) throw new Error(/bucket/i.test(error.message) ? AVATAR_SETUP : error.message)

  const previous = state.avatar
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ avatar_path: path })
    .eq('id', state.user.id)
  if (profileError) {
    await supabase.storage.from('avatars').remove([path])
    throw new Error(profileError.code === 'PGRST204' ? AVATAR_SETUP : profileError.message)
  }

  profileCache = { ...profileCache, id: state.user.id, avatar: path }
  set({ avatar: path })
  await clearPhotos(path, previous)
  return path
}

// Every photo but the one in use, because anyone with the address can open them.
// Earlier ones may still be there, so the whole folder is gone through.
async function clearPhotos(keep, previous) {
  const folder = state.user.id
  const { data } = await supabase.storage.from('avatars').list(folder, { limit: 100 })
  const old = new Set([previous, ...(data || []).map((file) => `${folder}/${file.name}`)])
  old.delete(keep)
  old.delete(null)
  old.delete(undefined)
  if (old.size) await supabase.storage.from('avatars').remove([...old])
}

export async function removeAvatar() {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  const previous = state.avatar
  const { error } = await supabase.from('profiles').update({ avatar_path: null }).eq('id', state.user.id)
  if (error) throw authError(error)

  profileCache = { ...profileCache, id: state.user.id, avatar: null }
  set({ avatar: null })
  await clearPhotos(null, previous)
}

// Public bucket, so this is the plain object URL. Safe to cache and to store in
// the profile row; nothing private is ever put in this bucket.
export function avatarUrl(path) {
  if (!supabase || !path) return ''
  return `${supabaseUrl}/storage/v1/object/public/avatars/${path}`
}

// Strength/weakness data. One row per graded question, written when a set is
// finished; scoring.js turns the rows into topic accuracy. Only signed-in users
// are tracked, and a failure here must never break the result screen.
export async function recordSet({ setKey, setLabel, subject, chapter, topic }, questions, answers) {
  const user = state.user
  if (setKey && questions.length) markStudied()
  if (!supabase || !setKey) return { saved: false, reason: 'not-configured' }
  if (!user) return { saved: false, reason: 'signed-out' }

  const rows = questions.flatMap((question, index) => {
    if (!Array.isArray(question?.choices)) return []
    const result = grade(question, answers[index])
    return [{
      user_id: user.id,
      set_key: setKey,
      set_label: setLabel || setKey,
      subject: subject || null,
      chapter: chapter || null,
      topic: topic || setLabel || null,
      question_key: String(index),
      correct: result.correct,
      marks: result.marks,
    }]
  })

  if (!rows.length) return { saved: false, reason: 'nothing-graded' }
  // The result used to be dropped on the floor: a rejected write left the set
  // showing a score and the analysis still empty, with nothing anywhere saying
  // why. Failures are now reported so the reason is at least visible.
  const { error } = await supabase.from('attempts').insert(rows)
  if (error) {
    console.warn('Could not save this set to the analysis:', error.message)
    return { saved: false, reason: error.message }
  }
  return { saved: true, rows: rows.length }
}

export async function loadTarget(setKey) {
  if (!supabase || !state.user || !setKey) return null
  const { data } = await supabase
    .from('targets')
    .select('target_marks')
    .eq('user_id', state.user.id)
    .eq('set_key', setKey)
    .maybeSingle()
  return data?.target_marks ?? null
}

export async function saveTarget(setKey, setLabel, targetMarks) {
  if (!supabase || !state.user) return
  await supabase.from('targets').upsert({
    user_id: state.user.id,
    set_key: setKey,
    set_label: setLabel || setKey,
    target_marks: targetMarks,
    updated_at: new Date().toISOString(),
  })
}

// A challenge stores the questions themselves, so the opponent gets exactly the
// set the challenger played and the challenge survives later content edits. The
// optional limit caps the opponent's time; `byTime` lets the faster player win a
// tie on correct answers (see lib/challenge.js for the rule).
export async function createChallenge({
  opponent,
  setKey,
  setLabel,
  questions,
  answers = null,
  score = null,
  seconds = null,
  minutes = null,
  byTime = false,
  targetMarks = null,
}) {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  const name = normaliseUsername(opponent)
  if (!name) throw saidError('Type the username to challenge.', 'err_typeName')
  if (name === state.username) throw saidError('You cannot challenge yourself.', 'err_selfChallenge')
  if (!questions?.length) throw new Error('Pick a set with at least one question.')

  const { data: target, error: lookupError } = await supabase.from('profiles').select('id').eq('username', name).maybeSingle()
  if (lookupError) throw new Error(lookupError.message)
  if (!target) throw saidError(`No account called "${name}".`, 'err_noAccount', { name })

  const row = {
    challenger: state.user.id,
    challenger_name: state.username,
    opponent_name: name,
    set_key: setKey,
    set_label: setLabel || setKey,
    questions: packQuestions(questions),
    // No score yet when the challenge is created from the challenges page: that
    // player has not sat it, so the row waits for both attempts.
    challenger_score: score?.earned ?? 0,
    challenger_total: score?.total ?? 0,
    challenger_correct: score?.correct ?? null,
    challenger_seconds: seconds,
    target_marks: targetMarks ? Math.round(targetMarks) : null,
    seconds_limit: minutes ? Math.round(minutes * 60) : null,
    by_time: !!byTime,
    challenger_answers: answers,
  }
  const { error } = await send(() => supabase.from('challenges').insert(row))
  if (error) {
    if (error.code === 'signed-out') throw saidError('Signed out.', 'err_signedOut')
    // 42703 / PGRST204: the 2026-11 columns have not been added yet.
    if (error.code === '42703' || error.code === 'PGRST204') {
      throw new Error('The challenges table is missing its new columns. Run the SQL at the end of supabase/schema.sql.')
    }
    // 42501 is the row-level security refusal; the only insert condition this
    // call does not already meet is the daily allowance.
    // The database checks the words of a challenge too.
    const refused = refusalReason(error)
    if (refused) throw saidError('Something in this set cannot be sent.', SUPPORT_REASONS.includes(refused) ? 'feed_failed' : `cm_mod_${refused}`)
    if (error.code === '42501') {
      throw saidError('That is today’s challenge limit. Try again tomorrow.', 'err_challengeLimit')
    }
    throw new Error(error.message)
  }
}
