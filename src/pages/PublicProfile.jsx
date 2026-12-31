import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getPublicProfile } from '../api/users.js'

export default function PublicProfile() {
  const { id } = useParams()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError('')
    setProfile(null)

    getPublicProfile(id, controller.signal)
      .then(({ data }) => {
        setProfile(data)
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [id])

  if (loading) {
    return <p role="status">Loading profile…</p>
  }

  if (error) {
    return (
      <main className="starter">
        <h1>Profile unavailable</h1>
        <p role="alert">{error}</p>
        <Link to="/">Back to CampusShare</Link>
      </main>
    )
  }

  if (!profile) return null

  return (
    <main className="starter">
      <h1>Public Profile</h1>

      <section className="public-profile">
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={`${profile.name}'s avatar`}
            className="user-avatar"
          />
        ) : (
          <div className="user-avatar-placeholder">
            {profile.name?.charAt(0).toUpperCase() || '?'}
          </div>
        )}

        <h2>{profile.name}</h2>

        <p>
          <strong>Roles:</strong>{' '}
          {profile.roles?.join(', ') || 'Not specified'}
        </p>

        <p>
          <strong>Location:</strong>{' '}
          {profile.location || 'Not specified'}
        </p>

        <p>
          <strong>University:</strong>{' '}
          {profile.attributes?.universityAffiliation || 'Not specified'}
        </p>

        <p>
          <strong>Collection location:</strong>{' '}
          {profile.attributes?.collectionLocation || 'Not specified'}
        </p>
      </section>

      <Link to="/">Back to CampusShare</Link>
    </main>
  )
}