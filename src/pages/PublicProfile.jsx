import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import { getPublicProfile } from '../api/users.js'
import './PublicProfile.css'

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
    <main className="public-profile-page">
        <Link to="/" className="profile-back-link">
        ← Back to CampusShare
        </Link>

        <section className="public-profile-card">
        <header className="public-profile-header">
            {profile.avatarUrl ? (
            <img
                src={profile.avatarUrl}
                alt={`${profile.name}'s avatar`}
                className="public-profile-avatar"
            />
            ) : (
            <div className="public-profile-avatar-placeholder">
                {profile.name?.charAt(0).toUpperCase() || '?'}
            </div>
            )}

            <div className="public-profile-heading">
            <h1>{profile.name}</h1>

            <div className="public-profile-roles">
                {profile.roles?.map(role => (
                <span key={role} className="public-profile-role">
                    {role}
                </span>
                ))}
            </div>
            </div>
        </header>

        <div className="public-profile-details">
            <h2>Profile information</h2>

            <div className="public-profile-detail">
            <span className="public-profile-detail-label">Location</span>
            <span className="public-profile-detail-value">
                {profile.location || 'Not specified'}
            </span>
            </div>

            <div className="public-profile-detail">
            <span className="public-profile-detail-label">University</span>
            <span className="public-profile-detail-value">
                {profile.attributes?.universityAffiliation || 'Not specified'}
            </span>
            </div>

            <div className="public-profile-detail">
            <span className="public-profile-detail-label">
                Collection location
            </span>
            <span className="public-profile-detail-value">
                {profile.attributes?.collectionLocation || 'Not specified'}
            </span>
            </div>
        </div>
        </section>
    </main>
    )
}