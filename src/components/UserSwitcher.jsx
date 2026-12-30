import { useUser } from '../context/UserContext.jsx'

export default function UserSwitcher() {
  const { users, userId, setUserId, error } = useUser()

  if (error) return <p role="alert">{error}</p>
  if (!users.length) return <p role="status">Loading users…</p>

  return (
    <label>
      Active user{' '}
      <select value={userId} onChange={e => setUserId(e.target.value)}>
        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
      </select>
    </label>
  )
}