import { useEffect, useState } from 'react'
import { addFriend, listFriends, removeFriend } from './friends'

// One account's friends list, shared by the account and community pages.
// `friends` is null while it loads.
export function useFriends(ownerId) {
  const [friends, setFriends] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setFriends(null)
    setError('')
    if (!ownerId) return undefined
    let live = true
    listFriends(ownerId)
      .then((list) => live && setFriends(list))
      .catch((err) => {
        if (!live) return
        setFriends([])
        setError(err.message)
      })
    return () => {
      live = false
    }
  }, [ownerId])

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  return {
    friends,
    busy,
    error,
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
