import { useEffect, useState } from 'react'
import { useT } from './i18n'
import { errorText } from './said-error'
import { addFriend, listFriends, removeFriend } from './friends'

// One account's friends list, shared by the account and community pages.
// `friends` is null while it loads.
export function useFriends(ownerId) {
  const { t } = useT()
  const [friends, setFriends] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setFriends(null)
    setError(null)
    if (!ownerId) return undefined
    let live = true
    listFriends(ownerId)
      .then((list) => live && setFriends(list))
      .catch((err) => {
        if (!live) return
        setFriends([])
        setError(err)
      })
    return () => {
      live = false
    }
  }, [ownerId])

  async function run(action) {
    setBusy(true)
    setError(null)
    try {
      await action()
      return true
    } catch (err) {
      setError(err)
      return false
    } finally {
      setBusy(false)
    }
  }

  return {
    friends,
    busy,
    error: error ? errorText(error, t) : '',
    add: (name) =>
      run(async () => {
        const friend = await addFriend(ownerId, name)
        setFriends((list) => [...(list || []), friend])
      }),
    remove: (friend) =>
      run(async () => {
        await removeFriend(ownerId, friend.id)
        setFriends((list) => (list || []).filter((item) => item.id !== friend.id))
      }),
  }
}
