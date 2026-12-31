import { useUser } from '../context/UserContext.jsx'
import './UserSwitcher.css'

export default function UserSwitcher() {
  const {
    users,
    user,
    userId,
    setUserId,
    error,
    retryUsers,
  } = useUser()

  if (!users.length) {
    return (
      <header className="user-header">
        {error ? (
          <div className="user-load-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={retryUsers}>
              Try again
            </button>
          </div>
        ) : (
          <p role="status">Loading users…</p>
        )}
      </header>
    )
  }

  return (
    <header className="user-header">
      {error && (
        <div className="user-load-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={retryUsers}>
            Retry
          </button>
        </div>
      )}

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