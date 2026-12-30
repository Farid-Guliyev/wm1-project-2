import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client.js'

const UserContext = createContext(null)
const KEY = 'campusshare:userId'

export function UserProvider({ children }) {
  const [users, setUsers] = useState([])
  const [userId, setUserId] = useState(() => localStorage.getItem(KEY) ?? 'usr-001')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    api('/users', { signal: controller.signal })
      .then(({ data }) => setUsers(data))
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => localStorage.setItem(KEY, userId), [userId])

  const user = users.find(u => u.id === userId) ?? null

  return (
    <UserContext value={{ users, user, userId, setUserId, error }}>
      {children}
    </UserContext>
  )
}

export const useUser = () => useContext(UserContext)