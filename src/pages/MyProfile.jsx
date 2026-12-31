import { useEffect, useState } from 'react'

import { useUser } from '../context/UserContext.jsx'
import { getMyProfile, updateMyProfile } from '../api/users.js'
import './MyProfile.css'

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
    setProfile(null)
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
    <main className="my-profile-page">
        <section className="my-profile-card">
        <header className="my-profile-header">
            {profile.avatarUrl ? (
            <img
                src={profile.avatarUrl}
                alt={`${profile.name}'s avatar`}
                className="my-profile-avatar"
            />
            ) : (
            <div className="my-profile-avatar-placeholder">
                {profile.name?.charAt(0).toUpperCase() || '?'}
            </div>
            )}

            <div className="my-profile-heading">
            <h1>{profile.name}</h1>

            <div className="my-profile-roles">
                {profile.roles?.map(role => (
                <span key={role} className="my-profile-role">
                    {role}
                </span>
                ))}
            </div>
            </div>
        </header>

        <section className="my-profile-details">
            <h2>Profile information</h2>

            <div className="my-profile-detail">
            <span className="my-profile-detail-label">Location</span>
            <span className="my-profile-detail-value">
                {profile.location || 'Not specified'}
            </span>
            </div>

            <div className="my-profile-detail">
            <span className="my-profile-detail-label">University</span>
            <span className="my-profile-detail-value">
                {profile.attributes?.universityAffiliation || 'Not specified'}
            </span>
            </div>

            <div className="my-profile-detail">
            <span className="my-profile-detail-label">
                Collection location
            </span>
            <span className="my-profile-detail-value">
                {profile.attributes?.collectionLocation || 'Not specified'}
            </span>
            </div>
        </section>

        <section className="my-profile-edit">
            <h2>Edit profile</h2>

            <form className="my-profile-form" onSubmit={handleSubmit}>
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
                onChange={event =>
                    setCollectionLocation(event.target.value)
                }
                />
            </label>

            <button
                type="submit"
                className="my-profile-save-button"
                disabled={saving}
            >
                {saving ? 'Saving…' : 'Save changes'}
            </button>
            </form>

            {message && (
            <p className="my-profile-message my-profile-success" role="status">
                {message}
            </p>
            )}

            {error && (
            <p className="my-profile-message my-profile-error" role="alert">
                {error}
            </p>
            )}
        </section>
        </section>
    </main>
    )
}