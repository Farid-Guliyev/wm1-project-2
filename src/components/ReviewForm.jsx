import { useEffect, useState } from 'react'
import { api } from '../api/client.js'

export default function ReviewForm({ transaction, userId }) {
  const canReview = transaction.status === 'completed' && transaction.consumerId === userId
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!canReview) return
    const controller = new AbortController()
    setDraft(null)
    setError('')
    api(`/reviews?transactionId=${encodeURIComponent(transaction.id)}`, {
      userId, signal: controller.signal,
    })
      .then(({ data }) => setDraft(data[0] ?? { rating: '', comment: '' }))
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message)
      })
    return () => controller.abort()
  }, [canReview, transaction.id, userId, reload])

  if (!canReview) return null
  if (!draft) {
    return error
      ? <p role="alert">{error} <button onClick={() => setReload(reload + 1)}>Retry</button></p>
      : <p role="status">Loading your review…</p>
  }

  async function save(event) {
    event.preventDefault()
    if (saving) return
    setMessage('')
    const rating = Number(draft.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError('Choose a rating from 1 to 5.')
      return
    }
    setError('')
    setSaving(true)
    try {
      const body = { rating, comment: draft.comment?.trim() || '' }
      const { data } = draft.id
        ? await api(`/reviews/${draft.id}`, { method: 'PATCH', userId, body })
        : await api('/reviews', { method: 'POST', userId, body: { ...body, transactionId: transaction.id } })
      setDraft(data)
      setMessage('Review saved.')
    } catch (err) {
      if (err.code === 'DUPLICATE_REVIEW') {
        setMessage('You already reviewed this rental. You can edit your saved review below.')
        setReload(reload + 1)
      } else {
        setError(err.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="review-form" onSubmit={save} onChange={() => setMessage('')}>
      <h2>Your review</h2>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      <label>
        Rating
        <select required disabled={saving} value={draft.rating}
          onChange={e => setDraft({ ...draft, rating: e.target.value })}>
          <option value="">Choose a rating</option>
          {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} / 5</option>)}
        </select>
      </label>
      <label>
        Comment (optional)
        <textarea rows={3} maxLength={2000} disabled={saving} value={draft.comment ?? ''}
          onChange={e => setDraft({ ...draft, comment: e.target.value })} />
      </label>
      <button disabled={saving}>{saving ? 'Saving…' : draft.id ? 'Update review' : 'Submit review'}</button>
    </form>
  )
}
