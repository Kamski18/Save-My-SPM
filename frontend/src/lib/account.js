import { useEffect, useState } from 'react'
import { supabase, supabaseUrl, supabaseAnonKey, hasSupabase } from './supabase'
import { grade } from './scoring'
import { randomUsername } from './username'
import { setStudyUser, pullStudy } from './study'
import { checkAvatarFile } from './avatar'
import { markStudied } from './streak'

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

// A Google sign-in creates the auth user but no public username, and everything
// social (challenges, uploads, author names) keys off one. A random handle keeps
// the reader's address off the scoreboard; /account lets them change it.
// Password sign-ups insert their chosen name before this can run, so their
// synthetic address never reaches here.
async function createProfile(user) {
  const email = user.email || ''
  if (!email || email.endsWith(`@${SYNTHETIC_DOMAIN}`) || email.endsWith(`@${LEGACY_DOMAIN}`)) return null

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const name = randomUsername()
    const { error } = await supabase.from('profiles').insert({ id: user.id, username: name })
    if (!error) return name
    // 23505 is the unique violation: that name is taken, try the next one.
    if (error.code !== '23505') return null
  }
  return null
}

async function applySession(session) {
  const user = session?.user ?? null
  // Highlights, saved chapters and reading positions follow the account too.
  setStudyUser(user?.id)
  pullStudy()
  if (!user) {
    profileCache = null
    set({ ready: true, user: null, username: null, avatar: null })
    return
  }
  // An empty cache entry means the profile row was not there yet (sign-up
  // inserts it a moment later), so it must be re-read instead of trusted.
  if (profileCache?.id === user.id && profileCache.username) {
    set({ ready: true, user, username: profileCache.username, avatar: profileCache.avatar })
    return
  }
  // `avatar_path` arrives with the profile-photo SQL. Before that runs the
  // select fails as a whole, so retry for the name alone rather than showing
  // an account with no username.
  let { data } = await supabase.from('profiles').select('username, avatar_path').eq('id', user.id).maybeSingle()
  if (!data) {
    ;({ data } = await supabase.from('profiles').select('username').eq('id', user.id).maybeSingle())
  }
  const username = data?.username ?? (await createProfile(user))
  profileCache = { id: user.id, username, avatar: data?.avatar_path ?? null }
  set({ ready: true, user, username, avatar: profileCache.avatar })
}

if (supabase) {
  supabase.auth.getSession().then(({ data }) => applySession(data.session))
  supabase.auth.onAuthStateChange((_event, session) => {
    applySession(session)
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

function checkUsername(username) {
  const name = normaliseUsername(username)
  if (!/^[a-z0-9_]{3,20}$/.test(name)) {
    throw new Error('Username must be 3–20 letters, numbers or underscores.')
  }
  return name
}

function checkCredentials(username, password) {
  const name = checkUsername(username)
  if (String(password || '').length < 6) {
    throw new Error('Password must be at least 6 characters.')
  }
  return name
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

export async function signUp(username, password) {
  if (!supabase) throw new Error('Accounts are not configured on this site yet.')
  const name = checkCredentials(username, password)

  const { data: taken } = await supabase.from('profiles').select('id').eq('username', name).maybeSingle()
  if (taken) throw new Error('That username is already taken.')

  const { data, error } = await supabase.auth.signUp({ email: emailFor(name), password })
  if (error) throw new Error(error.message)
  if (!data.session) throw new Error('Sign-up needs "Confirm email" turned off in Supabase Auth settings.')

  const { error: profileError } = await supabase.from('profiles').insert({ id: data.user.id, username: name })
  if (profileError) throw new Error(profileError.message)

  profileCache = null
  await applySession(data.session)
  return name
}

export async function signIn(username, password) {
  if (!supabase) throw new Error('Accounts are not configured on this site yet.')
  if (String(password || '').length < 6) {
    throw new Error('Password must be at least 6 characters.')
  }

  // A Google reader who has also set a password signs in with the address
  // Google knows, not with a username — so an @ is taken as a literal email.
  const typed = normaliseUsername(username)
  if (typed.includes('@')) {
    const { error } = await supabase.auth.signInWithPassword({ email: typed, password })
    if (error) throw new Error(error.message)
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
  throw new Error(lastError?.message || 'Could not sign in.')
}

// Google readers get a second way in: a password on their own address. Losing
// access to the Google account would otherwise lock them out for good, since
// this project has no mail sender to recover an account with.
export async function setPassword(password) {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  if (String(password || '').length < 8) throw new Error('Use at least 8 characters.')
  const { error } = await supabase.auth.updateUser({
    password,
    // The flag is what the account page reads back. Supabase only adds an email
    // identity when one did not exist, so the identity list alone is not enough.
    data: { has_password: true },
  })
  if (error) throw new Error(error.message)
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
    .then((response) => response.json())
    .catch(() => null)
  if (!settings?.external?.google) {
    throw new Error('Google sign-in is not enabled on this project yet.')
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/account` },
  })
  if (error) throw new Error(error.message)
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut()
  profileCache = null
  set({ ready: true, user: null, username: null, avatar: null })
  setStudyUser(null)
}

// Renaming is offered on /account, mainly so a Google account can swap its
// generated handle for something readable.
export async function updateUsername(value) {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  const name = checkUsername(value)
  if (name === state.username) return name

  const { error } = await supabase.from('profiles').update({ username: name }).eq('id', state.user.id)
  // 23505 is the unique violation: profiles.username is unique.
  if (error) throw new Error(error.code === '23505' ? 'That username is already taken.' : error.message)

  profileCache = { ...profileCache, id: state.user.id, username: name }
  set({ username: name })
  return name
}

const AVATAR_SETUP =
  'Profile photos are not set up on this project yet. Run the newest SQL in supabase/schema.sql.'

// The freshly uploaded file is named with a timestamp so every change gets a
// new URL; a cached copy of the previous photo can then never be shown.
// shortcut: old photos are deleted after the profile row points at the new one,
// so a failed delete leaves an orphan file rather than a broken avatar.
export async function setAvatar(file) {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  const extension = await checkAvatarFile(file)
  const path = `${state.user.id}/avatar-${Date.now()}.${extension}`

  const { error } = await supabase
    .storage.from('avatars')
    .upload(path, file, { contentType: file.type, cacheControl: '3600', upsert: false })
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

  if (previous) await supabase.storage.from('avatars').remove([previous])
  profileCache = { ...profileCache, id: state.user.id, avatar: path }
  set({ avatar: path })
  return path
}

export async function removeAvatar() {
  if (!supabase || !state.user) throw new Error('Sign in first.')
  const previous = state.avatar
  const { error } = await supabase.from('profiles').update({ avatar_path: null }).eq('id', state.user.id)
  if (error) throw new Error(error.message)

  profileCache = { ...profileCache, id: state.user.id, avatar: null }
  set({ avatar: null })
  if (previous) await supabase.storage.from('avatars').remove([previous])
}

// Public bucket, so this is the plain object URL. Safe to cache and to store in
// the profile row; nothing private is ever put in this bucket.
export function avatarUrl(path) {
  if (!supabase || !path) return ''
  return supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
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
  if (!name) throw new Error('Type the username to challenge.')
  if (name === state.username) throw new Error('You cannot challenge yourself.')
  if (!questions?.length) throw new Error('Pick a set with at least one question.')

  const { data: target } = await supabase.from('profiles').select('id').eq('username', name).maybeSingle()
  if (!target) throw new Error(`No account called "${name}".`)

  const { error } = await supabase.from('challenges').insert({
    challenger: state.user.id,
    challenger_name: state.username,
    opponent_name: name,
    set_key: setKey,
    set_label: setLabel || setKey,
    questions: questions.map(({ q, choices, answer, marks }) => ({ q, choices, answer, marks })),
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
  })
  if (error) {
    // 42703 / PGRST204: the 2026-11 columns have not been added yet.
    if (error.code === '42703' || error.code === 'PGRST204') {
      throw new Error('The challenges table is missing its new columns. Run the SQL at the end of supabase/schema.sql.')
    }
    // 42501 is the row-level security refusal; the only insert condition this
    // call does not already meet is the daily allowance.
    if (error.code === '42501') {
      throw new Error('That is today’s challenge limit. Try again tomorrow.')
    }
    throw new Error(error.message)
  }
}
