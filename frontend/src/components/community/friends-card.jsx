import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swords, UserPlus, X } from 'lucide-react'
import { useAccount } from '../../lib/account'
import { loadLeaderboard, rankLeaderboard } from '../../lib/explanations'
import { supabase } from '../../lib/supabase'
import { useFriends } from '../../lib/use-friends'
import { useT } from '../../lib/i18n'
import Avatar from '../ui/avatar'

// The same private list as on the account page, with each friend's community
// points and a way to challenge them.
export default function FriendsCard() {
  const { t } = useT()
  const { ready, user } = useAccount()
  const { friends, busy, error, add, remove } = useFriends(user?.id)
  const [name, setName] = useState('')
  const [points, setPoints] = useState({})

  useEffect(() => {
    if (!user) return undefined
    let live = true
    loadLeaderboard().then((rows) => {
      if (!live) return
      setPoints(Object.fromEntries(rankLeaderboard(rows, rows.length).map((row) => [row.username, row.points])))
    })
    return () => {
      live = false
    }
  }, [user])

  return (
    <section
      aria-labelledby="friends-title"
      className="sheet p-5"
    >
      <h2 id="friends-title" className="title-section">
        {t('account_friends')}
        {friends?.length > 0 && (
          <span className="ml-2 tabular-nums opacity-50">{friends.length}</span>
        )}
      </h2>

      {!supabase || (ready && !user) ? (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <span className="flex" aria-hidden="true">
            {['A', 'M', 'S'].map((letter) => (
              <span key={letter} className="-mr-2">
                <Avatar name={letter} />
              </span>
            ))}
          </span>
          {supabase ? (
            <Link to="/account" className="tap btn btn-quiet ml-2">
              {t('friends_signIn')}
            </Link>
          ) : (
            <p className="ml-2 small-print">{t('account_notConfigured')}</p>
          )}
        </div>
      ) : (
        <>
          <form
            className="mt-3 flex gap-2"
            onSubmit={async (event) => {
              event.preventDefault()
              if (await add(name)) setName('')
            }}
          >
            <input
              aria-label={t('account_friendAdd')}
              name="friend-username"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              maxLength={20}
              required
              placeholder={t('account_friendPlaceholder')}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-w-0 flex-1 field"
            />
            <button
              type="submit"
              disabled={busy || !user}
              className="tap shrink-0 btn btn-quiet"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {t('friends_add')}
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-2 font-print text-[16px] bad">
              {error}
            </p>
          )}

          {friends?.length ? (
            <ul className="mt-4 grid max-h-72 gap-3 overflow-y-auto">
              {friends.map((friend) => (
                <li key={friend.id} className="flex items-center gap-3">
                  <Avatar name={friend.username} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-print text-[17.5px] leading-6 text-graphite dark:text-paper">
                      {friend.username}
                    </span>
                    <span className="block small-print">
                      {t('friends_points', { n: points[friend.username] || 0 })}
                    </span>
                  </span>
                  <Link
                    to={`/challenges?with=${encodeURIComponent(friend.username)}`}
                    aria-label={t('friends_challengeName', { name: friend.username })}
                    className="tap shrink-0 btn btn-sm btn-quiet"
                  >
                    <Swords className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">{t('friends_challenge')}</span>
                  </Link>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => remove(friend)}
                    aria-label={`${t('account_friendRemove')} ${friend.username}`}
                    title={t('account_friendRemove')}
                    className="tap grid h-9 w-9 shrink-0 place-items-center text-graphite-muted hover:text-doodle-red dark:text-paper/50"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            friends === null && <p className="mt-3 small-print">{t('account_friendLoading')}</p>
          )}
          <p className="mt-3 small-print">{t('account_friendHint')}</p>
        </>
      )}
    </section>
  )
}
