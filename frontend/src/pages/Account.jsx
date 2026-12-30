import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Camera, ChartNoAxesColumn, Heart, LogOut, MonitorSmartphone, ShieldCheck, Swords, Users } from 'lucide-react'
import {
  avatarUrl,
  removeAvatar,
  setAvatar,
  setPassword,
  signIn,
  signInWithGoogle,
  signOut,
  signUp,
  updateUsername,
  useAccount,
} from '../lib/account'
import { AVATAR_ACCEPT } from '../lib/avatar'
import { feedDraftWaiting } from '../lib/draft'
import { errorText } from '../lib/said-error'
import { passwordStrength } from '../lib/password'
import { hasSupabase, loadSupabase } from '../lib/supabase'
import FriendsCard from '../components/community/friends-card'
import AccountGate from '../components/ui/account-gate'
import Avatar from '../components/ui/avatar'
import { CoverFan } from '../components/ui/page-header'
import { useT } from '../lib/i18n'


// label is a locale key.
const LINKS = [
  { to: '/analysis', label: 'navAnalytics', icon: ChartNoAxesColumn, tint: 'bg-highlight-green' },
  { to: '/bookmarks', label: 'navSaved', icon: Heart, tint: 'bg-highlight-pink' },
  { to: '/challenges', label: 'challenges_overline', icon: Swords, tint: 'bg-highlight-orange' },
  { to: '/community', label: 'navCommunity', icon: Users, tint: 'bg-highlight-blue' },
]

const BENEFITS = [
  { icon: MonitorSmartphone, label: 'account_benefit1', tint: 'bg-highlight-blue' },
  { icon: ChartNoAxesColumn, label: 'account_benefit2', tint: 'bg-highlight-green' },
  { icon: Swords, label: 'account_benefit3', tint: 'bg-highlight-orange' },
]

const BUTTON_PRIMARY = 'tap btn btn-primary'
const BUTTON_QUIET = 'tap btn btn-sm btn-quiet'
const MICRO = 'small-print'
// The meter's four segments, weak to strong. Zero means "too short" and stays
// grey rather than red, so an empty field is not shouting at anyone.
const STRENGTH_BAR = ['', 'bg-doodle-red', 'bg-doodle-orange', 'bg-doodle-blue', 'bg-doodle-green']

const INPUT_CLASS = 'field'

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className={MICRO}>{label}</span>
      <input {...props} className={`mt-1.5 ${INPUT_CLASS}`} />
    </label>
  )
}

function ErrorNote({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="font-print text-[16px] bad">
      {children}
    </p>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.55 10.78l7.98-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

// One line of the profile card: a small label, a value, and the action for that
// value. Grid rather than flex so the actions line up down the card.
function Row({ label, children, action }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-5">
      <div className="min-w-0 flex-1">
        <div className={MICRO}>{label}</div>
        <div className="truncate font-print text-[18px] leading-7 text-graphite dark:text-paper">{children}</div>
      </div>
      {action}
    </div>
  )
}

// A student who came here to ask the community something goes back to it once
// signed in. The note outlives the trip to Google.
const RETURN_KEY = 'sms-ask-return'
function askWaiting(user) {
  try {
    if (!user) {
      if (sessionStorage.getItem('sms-ask') || feedDraftWaiting()) sessionStorage.setItem(RETURN_KEY, '1')
      return false
    }
    const waiting = sessionStorage.getItem(RETURN_KEY) && (sessionStorage.getItem('sms-ask') || feedDraftWaiting())
    sessionStorage.removeItem(RETURN_KEY)
    return Boolean(waiting)
  } catch {
    return false
  }
}

export default function Account() {
  const { t } = useT()
  const { ready, user, username, avatar } = useAccount()
  const navigate = useNavigate()
  useEffect(() => {
    if (ready && askWaiting(user)) navigate('/community', { replace: true })
  }, [ready, user, navigate])
  // Ready before the form is sent.
  useEffect(() => {
    if (hasSupabase) loadSupabase().catch(() => {})
  }, [])
  const photoInput = useRef(null)
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [editingPassword, setEditingPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [keptHere, setKeptHere] = useState(false)

  async function google() {
    setBusy(true)
    setError('')
    try {
      // On success the browser navigates to Google, so the button stays busy.
      await signInWithGoogle()
    } catch (err) {
      setError(errorText(err, t))
      setBusy(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'signup') await signUp(form.username, form.password)
      else await signIn(form.username, form.password)
      setForm({ username: '', password: '' })
      setKeptHere(false)
    } catch (err) {
      setError(errorText(err, t))
    } finally {
      setBusy(false)
    }
  }

  async function leave() {
    setBusy(true)
    setError('')
    try {
      setKeptHere(!(await signOut()))
    } finally {
      setBusy(false)
      setPasswordNotice('')
      setEditing(false)
      setEditingPassword(false)
    }
  }

  async function rename(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await updateUsername(draft)
      setEditing(false)
    } catch (err) {
      setError(errorText(err, t))
    } finally {
      setBusy(false)
    }
  }

  async function pickPhoto(event) {
    const file = event.target.files?.[0]
    // Cleared so choosing the same file again still fires onChange.
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      await setAvatar(file)
    } catch (err) {
      setError(errorText(err, t))
    } finally {
      setBusy(false)
    }
  }

  async function removePhoto() {
    setBusy(true)
    setError('')
    try {
      await removeAvatar()
    } catch (err) {
      setError(errorText(err, t))
    } finally {
      setBusy(false)
    }
  }

  function openPassword() {
    setEditingPassword(true)
    setNewPassword('')
    setConfirmPassword('')
    setPasswordNotice('')
    setError('')
  }

  async function savePassword(event) {
    event.preventDefault()
    // Enter can submit the form even with the button disabled, so the pair is
    // checked here too rather than trusting the button state.
    if (newPassword.length < 8 || newPassword !== confirmPassword) {
      setError(t('account_passwordMismatch'))
      return
    }
    setBusy(true)
    setError('')
    try {
      await setPassword(newPassword)
      setNewPassword('')
      setConfirmPassword('')
      setEditingPassword(false)
      setPasswordNotice(t('account_passwordSaved'))
    } catch (err) {
      setError(errorText(err, t))
    } finally {
      setBusy(false)
    }
  }

  if (!hasSupabase) return <AccountGate art={<CoverFan names={['English', 'Moral Education', 'Economics']} />} />
  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />

  const provider = user?.app_metadata?.provider || 'email'
  const viaGoogle = provider === 'google'
  // Supabase adds an email identity when a Google account sets its first
  // password; the metadata flag covers the case where it only updates the hash.
  const hasPassword =
    user?.user_metadata?.has_password === true ||
    (user?.identities || []).some((identity) => identity.provider === 'email')
  const strength = passwordStrength(newPassword)
  const mismatch = confirmPassword !== '' && confirmPassword !== newPassword
  const readyToSave = newPassword.length >= 8 && confirmPassword === newPassword

  if (!user) {
    return (
      <div className="page-in page-container grid items-center gap-10 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div className="order-2 lg:order-1">
          <h1 className="title-page">{t('account_title')}</h1>
          <ul className="mt-8 grid gap-4">
            {BENEFITS.map(({ icon: Icon, label, tint }) => (
              <li key={label} className="flex items-center gap-4">
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-graphite text-graphite ${tint}`}>
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <span className="font-print text-[19px] leading-6 text-graphite dark:text-paper">{t(label)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="sheet order-1 p-5 sm:p-6 lg:order-2">
          {keptHere && (
            <p role="status" className="mb-4 rounded-xl bg-highlight-yellow/50 px-3.5 py-2.5 font-print text-[16.5px] leading-6 text-graphite dark:bg-highlight-yellow/15 dark:text-paper">
              {t('account_keptHere')}
            </p>
          )}
          <button type="button" onClick={google} disabled={busy} data-testid="google-auth" className="tap btn btn-quiet w-full">
            <GoogleIcon />
            {t('account_google')}
          </button>

          <div className="my-4 flex items-center gap-3" aria-hidden="true">
            <span className="h-0.5 flex-1 bg-graphite/10 dark:bg-paper/10" />
            <span className={MICRO}>{t('account_divider')}</span>
            <span className="h-0.5 flex-1 bg-graphite/10 dark:bg-paper/10" />
          </div>

          <form onSubmit={submit} className="grid gap-4">
            <Field
              label={t(mode === 'signup' ? 'account_username' : 'account_usernameOrEmail')}
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
            />
            <Field
              label={t('account_password')}
              name="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
            {mode === 'signup' && <p className={MICRO}>{t('account_hint')}</p>}
            <ErrorNote>{error}</ErrorNote>
            <button type="submit" disabled={busy} data-testid="account-submit" className={`${BUTTON_PRIMARY} w-full`}>
              {t(busy ? 'account_working' : mode === 'signup' ? 'account_create' : 'account_signIn')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signup' ? 'signin' : 'signup')
                setError('')
              }}
              className="tap min-h-10 font-print text-[16.5px] text-graphite underline-offset-4 hover:underline dark:text-paper"
            >
              {t(mode === 'signup' ? 'account_switchToSignIn' : 'account_switchToCreate')}
            </button>
          </form>
        </div>
      </div>
    )
  }

  const closePassword = () => {
    setEditingPassword(false)
    setNewPassword('')
    setConfirmPassword('')
    setError('')
  }

  return (
    <div className="page-in">
      <header className="page-container flex flex-wrap items-center gap-5 pt-6 sm:pt-9">
        <Avatar name={username || ''} src={avatar ? avatarUrl(avatar) : ''} className="h-24 w-24 text-[56px]" />
        <div className="min-w-0">
          <h1 className="title-page break-words">{username || t('account')}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              ref={photoInput}
              type="file"
              accept={AVATAR_ACCEPT}
              aria-label={t(avatar ? 'account_photoChange' : 'account_photoAdd')}
              className="sr-only"
              onChange={pickPhoto}
              disabled={busy}
            />
            <button type="button" onClick={() => photoInput.current?.click()} disabled={busy} title={t('account_photoHint')} className={BUTTON_QUIET}>
              <Camera className="h-4 w-4" aria-hidden="true" />
              {t(avatar ? 'account_photoChange' : 'account_photoAdd')}
            </button>
            {avatar && (
              <button type="button" onClick={removePhoto} disabled={busy} className={BUTTON_QUIET}>
                {t('account_photoRemove')}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="page-container grid gap-5 pb-14 pt-7 lg:grid-cols-2 lg:items-start">
        <div className="grid gap-5">
          <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {LINKS.map(({ to, label, icon: Icon, tint }) => (
              <li key={to}>
                <Link to={to} className="tap sheet sheet-link grid justify-items-center gap-2.5 p-4 text-center">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl border-2 border-graphite text-graphite ${tint}`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="font-print text-[16.5px] leading-5 text-graphite dark:text-paper">{t(label)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <FriendsCard />
        </div>

        <section aria-label={t('account_profile')} className="sheet divide-y-2 divide-graphite/10 dark:divide-paper/10">
          {editing ? (
            <form onSubmit={rename} className="grid gap-3 p-5">
              <Field
                label={t('account_username')}
                name="new-username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                required
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <p className={MICRO}>{t('account_hint')}</p>
              <div className="flex gap-2">
                <button type="submit" disabled={busy} className="tap btn btn-sm btn-primary">
                  {t(busy ? 'account_working' : 'account_save')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false)
                    setError('')
                  }}
                  className={BUTTON_QUIET}
                >
                  {t('account_cancel')}
                </button>
              </div>
            </form>
          ) : (
            <Row
              label={t('account_username')}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setDraft(username || '')
                    setEditing(true)
                    setError('')
                  }}
                  className={BUTTON_QUIET}
                >
                  {t('account_changeUsername')}
                </button>
              }
            >
              {username}
            </Row>
          )}

          {viaGoogle && (
            <Row label={t('account_methodGoogle')}>
              <span className="inline-flex max-w-full items-center gap-2">
                <span className="truncate">{user.email}</span>
                {user.email_confirmed_at && <ShieldCheck className="good h-5 w-5 shrink-0" aria-label={t('account_verified')} />}
              </span>
            </Row>
          )}

          {editingPassword ? (
            <form onSubmit={savePassword} className="grid gap-3 p-5">
              <Field
                label={t('account_newPassword')}
                name="new-password"
                type="password"
                autoComplete="new-password"
                autoFocus
                required
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
              <div className="flex items-center gap-3">
                <span className="flex flex-1 gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((segment) => (
                    <span
                      key={segment}
                      className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
                        segment < strength.score ? STRENGTH_BAR[strength.score] : 'bg-graphite/10 dark:bg-paper/15'
                      }`}
                    />
                  ))}
                </span>
                <span aria-live="polite" className={MICRO}>
                  {t(`passwordStrength${strength.score}`)}
                </span>
              </div>
              <Field
                label={t('account_confirmPassword')}
                aria-invalid={mismatch}
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
              {mismatch && <p className="font-print text-[16px] bad">{t('account_passwordMismatch')}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={busy || !readyToSave} className="tap btn btn-sm btn-primary">
                  {t(busy ? 'account_working' : 'account_save')}
                </button>
                <button type="button" onClick={closePassword} className={BUTTON_QUIET}>
                  {t('account_cancel')}
                </button>
              </div>
            </form>
          ) : (
            <Row
              label={t('account_password')}
              action={
                <button type="button" onClick={openPassword} className={BUTTON_QUIET}>
                  {t(hasPassword ? 'account_changePassword' : 'account_addPassword')}
                </button>
              }
            >
              {passwordNotice ? (
                <span role="status" className="good">
                  {passwordNotice}
                </span>
              ) : hasPassword ? (
                <span aria-label={t('account_passwordSet')}>••••••••</span>
              ) : (
                <span className="whitespace-normal">{t('account_passwordWhy')}</span>
              )}
            </Row>
          )}

          {error && (
            <div className="p-5">
              <ErrorNote>{error}</ErrorNote>
            </div>
          )}

          <div className="p-5">
            <button type="button" onClick={leave} disabled={busy} className="tap btn btn-sm btn-quiet btn-danger">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t(busy ? 'account_working' : 'account_signOut')}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
