import { useEffect, useState } from 'react'
import { useUser } from '../context/UserContext.jsx'
import { getMyProfile, updateMyProfile } from '../api/users.js'

export default function MyProfile() {
  const { userId, updateUser } = useUser()

  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [collectionLocation, setCollectionLocation] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError('')
    setMessage('')

    getMyProfile(userId, controller.signal)
      .then(({ data }) => {
        setProfile(data)
        setName(data.name ?? '')
        setCollectionLocation(
          data.attributes?.collectionLocation ?? ''
        )
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [userId])

  async function handleSubmit(event) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const { data } = await updateMyProfile(userId, {
        name,
        attributes: { collectionLocation },
      })

    setProfile(data)
    setName(data.name ?? '')
    setCollectionLocation(
    data.attributes?.collectionLocation ?? ''
    )

    updateUser(data)

    setMessage('Profile updated successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p role="status">Loading profile…</p>
  if (error && !profile) return <p role="alert">{error}</p>
  if (!profile) return null

  return (
    <main className="starter">
      <h1>My Profile</h1>

      <section>
        <p><strong>Location:</strong> {profile.location || 'Not specified'}</p>
        <p>
          <strong>Roles:</strong> {profile.roles?.join(', ') || 'None'}
        </p>
        <p>
          <strong>University:</strong>{' '}
          {profile.attributes?.universityAffiliation || 'Not specified'}
        </p>
      </section>

      <form onSubmit={handleSubmit}>
        <h2>Edit profile</h2>

        <label>
          Name
          <input
            value={name}
            onChange={event => setName(event.target.value)}
            required
          />
        </label>

        <label>
          Collection location
          <input
            value={collectionLocation}
            onChange={event => setCollectionLocation(event.target.value)}
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}