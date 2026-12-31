import { useUser } from '../context/UserContext.jsx'
import './UserSwitcher.css'

export default function UserSwitcher() {
  const { users, user, userId, setUserId, error } = useUser()

  if (error) return <p role="alert">{error}</p>
  if (!users.length) return <p role="status">Loading users…</p>

  return (
    <header className="user-header">
      <div className="user-identity">
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={`${user.name}'s profile`}
            className="user-avatar"
          />
        ) : (
          <div className="user-avatar-placeholder">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <strong>{user?.name}</strong>

          <div className="user-roles">
            {user?.roles?.map(role => (
              <span className="role-badge" key={role}>
                {role}
              </span>
            ))}
          </div>
        </div>
      </div>

      <label>
        Switch account{' '}
        <select
          value={userId}
          onChange={e => setUserId(e.target.value)}
        >
          {users.map(u => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>
    </header>
  )
}
