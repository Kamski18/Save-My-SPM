import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LogIn,
  LogOut,
  ChartNoAxesColumn,
  Swords,
  Upload,
  BookmarkCheck,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react'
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
import { addFriend, listFriends, removeFriend } from '../lib/friends'
import { passwordStrength } from '../lib/password'
import { hasSupabase } from '../lib/supabase'
import SectionLabel from '../components/ui/section-label'
import NotConfigured from '../components/ui/not-configured'
import { PageDoodles } from '../components/ui/doodles'
import { useT } from '../lib/i18n'


// label and body are locale keys.
const LINKS = [
  { to: '/analysis', label: 'analysis_overline', body: 'account_linkAnalysis', icon: ChartNoAxesColumn },
  { to: '/challenges', label: 'challenges_overline', body: 'account_linkChallenges', icon: Swords },
  { to: '/community', label: 'community_overline', body: 'account_linkCommunity', icon: Upload },
]

const BENEFITS = [
  { icon: BookmarkCheck, label: 'account_benefit1', body: 'account_benefit1Body' },
  { icon: ChartNoAxesColumn, label: 'account_benefit2', body: 'account_benefit2Body' },
  { icon: Swords, label: 'account_benefit3', body: 'account_benefit3Body' },
]

const BUTTON_PRIMARY =
  'tap inline-flex h-11 items-center justify-center gap-2 border border-graphite bg-graphite px-5 text-[13.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light'
const BUTTON_QUIET =
  'tap inline-flex h-9 items-center justify-center border border-rule px-3 text-[13.5px] font-semibold text-graphite-soft transition-colors hover:border-graphite hover:text-graphite disabled:opacity-60 dark:border-rule-dark dark:text-paper/60 dark:hover:border-paper/40 dark:hover:text-paper'
const MICRO = 'text-[12.5px] font-print text-graphite-muted dark:text-paper/45'
// The meter's four segments, weak to strong. Zero means "too short" and stays
// grey rather than red, so an empty field is not shouting at anyone.
const STRENGTH_BAR = [
  '',
  'bg-red-500 dark:bg-red-400',
  'bg-amber-500 dark:bg-amber-400',
  'bg-school dark:bg-school-light',
  'bg-emerald-600 dark:bg-emerald-400',
]
const STRENGTH_TEXT = [
  'text-graphite-muted dark:text-paper/45',
  'text-red-600 dark:text-red-400',
  'text-amber-600 dark:text-amber-400',
  'text-school dark:text-school-light',
  'text-emerald-700 dark:text-emerald-300',
]

const INPUT_CLASS =
  'h-11 w-full border border-rule bg-surface-light px-3 text-sm text-graphite outline-none transition-colors focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper dark:focus:border-school-light'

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
    <p
      role="alert"
      className="border border-red-500/30 bg-red-50 px-3 py-2 text-[13.5px] text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300"
    >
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
    <div className="grid gap-1.5 px-5 py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
      <div className={MICRO}>{label}</div>
      <div className="min-w-0 text-[14.5px] text-graphite dark:text-paper">{children}</div>
      {action}
    </div>
  )
}

export default function Account() {
  const { t } = useT()
  const { ready, user, username, avatar } = useAccount()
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
  const [friends, setFriends] = useState(null)
  const [friendName, setFriendName] = useState('')
  const [friendBusy, setFriendBusy] = useState(false)
  const [friendError, setFriendError] = useState('')

  const ownerId = user?.id
  useEffect(() => {
    if (!ownerId) return undefined
    let live = true
    listFriends(ownerId)
      .then((list) => live && setFriends(list))
      .catch((err) => {
        if (!live) return
        setFriends([])
        setFriendError(err.message)
      })
    return () => {
      live = false
    }
  }, [ownerId])

  async function google() {
    setBusy(true)
    setError('')
    try {
      // On success the browser navigates to Google, so the button stays busy.
      await signInWithGoogle()
    } catch (err) {
      setError(err.message)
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
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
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
      setError(err.message)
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
      setError(err.message)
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
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function submitFriend(event) {
    event.preventDefault()
    setFriendBusy(true)
    setFriendError('')
    try {
      const friend = await addFriend(ownerId, friendName)
      setFriends((list) => [...(list || []), friend])
      setFriendName('')
    } catch (err) {
      setFriendError(err.message)
    } finally {
      setFriendBusy(false)
    }
  }

  async function dropFriend(friend) {
    setFriendBusy(true)
    setFriendError('')
    try {
      await removeFriend(ownerId, friend.id)
      setFriends((list) => (list || []).filter((item) => item.id !== friend.id))
    } catch (err) {
      setFriendError(err.message)
    } finally {
      setFriendBusy(false)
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
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (!hasSupabase) {
    return <NotConfigured overline={t('account_overline')} title={t('account_notConfigured')} lead={t('account_notConfiguredLead')} />
  }

  if (!ready) {
    return (
      <div className="page-container page-pad" aria-busy="true">
        <div className="h-10 w-48 animate-pulse rounded bg-rule dark:bg-rule-dark" />
      </div>
    )
  }

  const provider = user?.app_metadata?.provider || 'email'
  const viaGoogle = provider === 'google'
  const initial = (username || '?').slice(0, 1).toUpperCase()
  // Supabase adds an email identity when a Google account sets its first
  // password; the metadata flag covers the case where it only updates the hash.
  const hasPassword =
    user?.user_metadata?.has_password === true ||
    (user?.identities || []).some((identity) => identity.provider === 'email')
  const strength = passwordStrength(newPassword)
  const mismatch = confirmPassword !== '' && confirmPassword !== newPassword
  const readyToSave = newPassword.length >= 8 && confirmPassword === newPassword

  return (
    <div className="page-in">
      <header className="border-b border-rule dark:border-rule-dark">
        <div className="page-container page-pad-hero relative">
          <PageDoodles />
          <SectionLabel>{t('account_overline')}</SectionLabel>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
            {user ? username || t('account_overline') : t('account_title')}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite-soft dark:text-paper/60">
            {user ? t('account_signedInLead') : t('account_lead')}
          </p>
        </div>
      </header>

      <div className="page-container page-pad">
        {user ? (
          <>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <section>
              <SectionLabel>{t('account_profile')}</SectionLabel>

              <div className="mt-4 divide-y divide-rule border border-rule dark:divide-rule-dark dark:border-rule-dark">
                <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="h-12 w-12 shrink-0 overflow-hidden border border-rule bg-graphite dark:border-rule-dark dark:bg-paper">
                    {avatar ? (
                      <img
                        src={avatarUrl(avatar)}
                        alt=""
                        width="48"
                        height="48"
                        className="h-12 w-12 object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="grid h-12 w-12 place-items-center font-serif text-xl leading-none text-paper dark:text-graphite"
                      >
                        {initial}
                      </span>
                    )}
                  </div>
                  {editing ? (
                    <form onSubmit={rename} className="min-w-0 flex-1">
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
                      <p className="mt-1.5 text-[12.5px] leading-4 text-graphite-muted dark:text-paper/45">
                        {t('account_hint')}
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="submit"
                          disabled={busy}
                          className="tap inline-flex h-9 items-center justify-center border border-graphite bg-graphite px-4 text-[13.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
                        >
                          {busy ? t('account_working') : t('account_save')}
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
                    <>
                      <div className="min-w-0 flex-1">
                        <div className={MICRO}>{t('account_username')}</div>
                        <div className="truncate font-serif text-xl leading-tight text-graphite dark:text-paper">
                          {username}
                        </div>
                        <p className="mt-1 text-[12.5px] leading-4 text-graphite-muted dark:text-paper/40">
                          {t('account_photoHint')}
                        </p>
                      </div>
                      {/* Full-width row on a phone; the buttons sat beside the
                          name on small screens and squeezed the photo hint down
                          to three words a line. */}
                      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                        <input
                          ref={photoInput}
                          type="file"
                          accept={AVATAR_ACCEPT}
                          aria-label={avatar ? t('account_photoChange') : t('account_photoAdd')}
                          className="sr-only"
                          onChange={pickPhoto}
                          disabled={busy}
                        />
                        <button
                          type="button"
                          onClick={() => photoInput.current?.click()}
                          disabled={busy}
                          className={BUTTON_QUIET}
                        >
                          {avatar ? t('account_photoChange') : t('account_photoAdd')}
                        </button>
                        {avatar && (
                          <button type="button" onClick={removePhoto} disabled={busy} className={BUTTON_QUIET}>
                            {t('account_photoRemove')}
                          </button>
                        )}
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
                      </div>
                    </>
                  )}
                </div>

                <Row label={t('account_method')}>
                  <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold">{viaGoogle ? t('account_methodGoogle') : t('account_methodPassword')}</span>
                    {viaGoogle ? (
                      <>
                        {user.email && <span className="text-graphite-soft dark:text-paper/55">{user.email}</span>}
                        {user.email_confirmed_at && (
                          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-school dark:text-school-light">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            {t('account_verified')}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-[13.5px] text-graphite-soft dark:text-paper/55">
                        {t('account_methodPasswordHint')}
                      </span>
                    )}
                  </span>
                </Row>

                <div className="grid gap-3 px-5 py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-4">
                  <div className={MICRO}>{t('account_password')}</div>

                  {editingPassword ? (
                    <form onSubmit={savePassword} className="min-w-0">
                      <input
                        aria-label={t('account_newPassword')}
                        className={INPUT_CLASS}
                        name="new-password"
                        type="password"
                        autoComplete="new-password"
                        autoFocus
                        required
                        minLength={8}
                        placeholder={t('account_newPassword')}
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                      />

                      <div className="mt-2 flex items-center gap-2">
                        <span className="flex flex-1 gap-1" aria-hidden="true">
                          {[0, 1, 2, 3].map((segment) => (
                            <span
                              key={segment}
                              className={`h-1 flex-1 transition-colors duration-200 ${
                                segment < strength.score ? STRENGTH_BAR[strength.score] : 'bg-rule/70 dark:bg-rule-dark'
                              }`}
                            />
                          ))}
                        </span>
                        <span
                          aria-live="polite"
                          className={`w-20 shrink-0 whitespace-nowrap text-right text-[13.5px] font-print ${STRENGTH_TEXT[strength.score]}`}
                        >
                          {t(`passwordStrength${strength.score}`)}
                        </span>
                      </div>

                      <input
                        aria-label={t('account_confirmPassword')}
                        aria-invalid={mismatch}
                        className={`mt-3 ${INPUT_CLASS} ${mismatch ? 'border-red-500/60 dark:border-red-400/50' : ''}`}
                        name="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder={t('account_confirmPassword')}
                        required
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                      />

                      {mismatch && (
                        <p className="mt-1 text-[12.5px] leading-4 text-red-600 dark:text-red-400">
                          {t('account_passwordMismatch')}
                        </p>
                      )}

                      <p className="mt-1.5 text-[12.5px] leading-4 text-graphite-muted dark:text-paper/45">
                        {t('account_passwordHint')}
                      </p>

                      <div className="mt-2 flex gap-2">
                        <button
                          type="submit"
                          disabled={busy || !readyToSave}
                          className="tap inline-flex h-9 items-center justify-center border border-graphite bg-graphite px-4 text-[13.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
                        >
                          {busy ? t('account_working') : t('account_save')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPassword(false)
                            setNewPassword('')
                            setConfirmPassword('')
                            setError('')
                          }}
                          className={BUTTON_QUIET}
                        >
                          {t('account_cancel')}
                        </button>
                      </div>
                    </form>
                  ) : hasPassword ? (
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-school dark:text-school-light">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('account_passwordSet')}
                        </span>
                        <p className="mt-1 text-[13.5px] leading-5 text-graphite-soft dark:text-paper/55">
                          {viaGoogle ? t('account_passwordSetHint') : t('account_passwordSetHintUsername')}
                        </p>
                        {passwordNotice && (
                          <p className="mt-1 text-[12.5px] font-semibold text-school dark:text-school-light">
                            {passwordNotice}
                          </p>
                        )}
                      </div>
                      <button type="button" onClick={openPassword} className={BUTTON_QUIET}>
                        {t('account_changePassword')}
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p className="max-w-xl text-[13.5px] leading-5 text-graphite-soft dark:text-paper/60">
                        {t('account_passwordWhy')}
                      </p>
                      <button type="button" onClick={openPassword} className={`${BUTTON_QUIET} mt-2`}>
                        {t('account_addPassword')}
                      </button>
                    </div>
                  )}
                </div>

                <Row
                  label={t('account_session')}
                  action={
                    <button
                      type="button"
                      onClick={() => signOut()}
                      className="tap inline-flex h-9 items-center justify-center gap-2 border border-rule px-3 text-[13.5px] font-semibold text-graphite transition-colors hover:border-red-500/50 hover:text-red-600 dark:border-rule-dark dark:text-paper/75 dark:hover:border-red-400/40 dark:hover:text-red-400"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('account_signOut')}
                    </button>
                  }
                >
                  <span className="text-[13.5px] text-graphite-soft dark:text-paper/55">{t('account_sessionHint')}</span>
                </Row>
              </div>

              {error && (
                <div className="mt-3">
                  <ErrorNote>{error}</ErrorNote>
                </div>
              )}
            </section>

            <section>
              <SectionLabel>{t('account_study')}</SectionLabel>
              <div className="mt-4 divide-y divide-rule border border-rule dark:divide-rule-dark dark:border-rule-dark">
                {LINKS.map(({ to, label, body, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className="group flex items-start gap-3 p-4 transition-colors hover:bg-school-50 dark:hover:bg-white/[0.04]"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] font-semibold text-graphite dark:text-paper">{t(label)}</span>
                      <span className="mt-0.5 block text-[12.5px] leading-5 text-graphite-soft dark:text-paper/55">
                        {t(body)}
                      </span>
                    </span>
                    <ArrowRight
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-graphite-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none dark:text-paper/35"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <section className="mt-10">
            <SectionLabel>{t('account_friends')}</SectionLabel>

            <form
              onSubmit={submitFriend}
              className="mt-4 flex flex-wrap items-end gap-2 border border-rule p-5 dark:border-rule-dark"
            >
              <label className="min-w-0 flex-1">
                <span className={MICRO}>{t('account_friendAdd')}</span>
                <input
                  name="friend-username"
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={20}
                  placeholder={t('account_friendPlaceholder')}
                  value={friendName}
                  onChange={(event) => setFriendName(event.target.value)}
                  className={`mt-1.5 ${INPUT_CLASS}`}
                  required
                />
              </label>
              <button type="submit" disabled={friendBusy} className={BUTTON_PRIMARY}>
                {friendBusy ? t('account_working') : t('account_friendSubmit')}
              </button>
            </form>

            <p className="mt-2 text-[12.5px] leading-4 text-graphite-muted dark:text-paper/45">{t('account_friendHint')}</p>

            {friendError && (
              <div className="mt-3">
                <ErrorNote>{friendError}</ErrorNote>
              </div>
            )}

            {friends?.length ? (
              <ul className="mt-3 divide-y divide-rule border border-rule dark:divide-rule-dark dark:border-rule-dark">
                {friends.map((friend) => (
                  <li key={friend.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span className="truncate text-[14.5px] font-semibold text-graphite dark:text-paper">
                      {friend.username}
                    </span>
                    <button
                      type="button"
                      onClick={() => dropFriend(friend)}
                      disabled={friendBusy}
                      aria-label={`${t('account_friendRemove')} ${friend.username}`}
                      className={BUTTON_QUIET}
                    >
                      {t('account_friendRemove')}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[13.5px] leading-6 text-graphite-soft dark:text-paper/55">
                {friends === null ? t('account_friendLoading') : t('account_friendEmpty')}
              </p>
            )}
          </section>
          </>
        ) : (
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
            <div className="order-2 lg:order-1">
              <SectionLabel>{t('account_benefits')}</SectionLabel>
              <ul className="mt-5 space-y-6">
                {BENEFITS.map(({ icon: Icon, label, body }) => (
                  <li key={label} className="flex gap-3.5 border-t border-rule pt-5 first:border-0 first:pt-0 dark:border-rule-dark">
                    <span className="grid h-9 w-9 shrink-0 place-items-center border border-rule text-school dark:border-rule-dark dark:text-school-light">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-graphite dark:text-paper">{t(label)}</div>
                      <p className="mt-1 max-w-xl text-[13.5px] leading-5 text-graphite-soft dark:text-paper/55">{t(body)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="order-1 lg:order-2">
              <div className="border border-rule bg-surface-light p-5 dark:border-rule-dark dark:bg-surface-dark">
                <button
                  type="button"
                  onClick={google}
                  disabled={busy}
                  data-testid="google-auth"
                  className="tap inline-flex h-11 w-full items-center justify-center gap-2.5 border border-graphite bg-surface-light px-4 text-[13.5px] font-semibold text-graphite transition-colors hover:border-school hover:bg-school-50 disabled:opacity-60 dark:border-paper/25 dark:bg-surface-dark dark:text-paper dark:hover:border-school-light dark:hover:bg-white/[0.06]"
                >
                  <GoogleIcon />
                  {t('account_google')}
                </button>

                <div className="my-5 flex items-center gap-3" aria-hidden="true">
                  <span className="h-px flex-1 bg-rule dark:bg-rule-dark" />
                  <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
                    {t('account_divider')}
                  </span>
                  <span className="h-px flex-1 bg-rule dark:bg-rule-dark" />
                </div>

                <form onSubmit={submit} className="space-y-4">
                  <Field
                    label={mode === 'signup' ? t('account_username') : t('account_usernameOrEmail')}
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
                  <p className="text-[12.5px] leading-4 text-graphite-muted dark:text-paper/45">{t('account_hint')}</p>

                  <ErrorNote>{error}</ErrorNote>

                  <button type="submit" disabled={busy} data-testid="account-submit" className={`${BUTTON_PRIMARY} w-full`}>
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    {busy ? t('account_working') : mode === 'signup' ? t('account_create') : t('account_signIn')}
                  </button>

                  <p className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setMode(mode === 'signup' ? 'signin' : 'signup')
                        setError('')
                      }}
                      className="text-[13.5px] font-semibold text-school underline-offset-4 hover:underline dark:text-school-light"
                    >
                      {mode === 'signup' ? t('account_switchToSignIn') : t('account_switchToCreate')}
                    </button>
                  </p>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
