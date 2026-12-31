import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client.js'

const UserContext = createContext(null)
const KEY = 'campusshare:userId'

async function fetchAllUsers(signal) {
  const all = new Map()

  for (let page = 1; ; page++) {
    const { data } = await api(`/users?page=${page}`, { signal })

    const before = all.size
    data.forEach(user => all.set(user.id, user))

    if (all.size === before) break
  }

  return [...all.values()]
}

export function UserProvider({ children }) {
  const [users, setUsers] = useState([])
  const [userId, setUserId] = useState(
    () => localStorage.getItem(KEY) ?? 'usr-001'
  )
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setError('')

    fetchAllUsers(controller.signal)
      .then(setUsers)
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message)
        }
      })

    return () => controller.abort()
  }, [retryCount])

  useEffect(() => {
    localStorage.setItem(KEY, userId)
  }, [userId])

  useEffect(() => {
    if (users.length && !users.some(user => user.id === userId)) {
      setUserId(users[0].id)
    }
  }, [users, userId])

  function retryUsers() {
    setRetryCount(current => current + 1)
  }

  function updateUser(updatedUser) {
    setUsers(currentUsers =>
      currentUsers.map(user =>
        user.id === updatedUser.id ? updatedUser : user
      )
    )
  }

  const user = users.find(user => user.id === userId) ?? null

  return (
    <UserContext.Provider
      value={{
        users,
        user,
        userId,
        setUserId,
        error,
        retryUsers,
        updateUser,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)