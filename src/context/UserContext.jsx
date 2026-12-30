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
    if (all.size === before) break // no new users left
  }

  return [...all.values()]
}

export function UserProvider({ children }) {
  const [users, setUsers] = useState([])
  const [userId, setUserId] = useState(() => localStorage.getItem(KEY) ?? 'usr-001')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetchAllUsers(controller.signal)
        .then(setUsers)
        .catch(err => {
            if (!controller.signal.aborted) setError(err.message)
        })
    return () => controller.abort()
  }, [])

  useEffect(() => localStorage.setItem(KEY, userId), [userId])

  useEffect(() => {
    if (users.length && !users.some(u => u.id === userId)) {
        setUserId(users[0].id)
    }
  }, [users, userId])


  function updateUser(updatedUser) {
    setUsers(currentUsers =>
      currentUsers.map(user =>
        user.id === updatedUser.id ? updatedUser : user
      )
    )
  }

  const user = users.find(u => u.id === userId) ?? null

  return (
    <UserContext value={{
      users,
      user,
      userId,
      setUserId,
      error,
      updateUser
    }}>
      {children}
    </UserContext>
  )
}

export const useUser = () => useContext(UserContext)