import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useUser } from '../context/UserContext.jsx'
import { api } from '../api/client.js'
import { changeStatus } from '../api/transactions.js'
import { allowedActions, money, statusLabels, todayInBaku } from '../transactions/model.js'
import ReviewForm from '../components/ReviewForm.jsx'
import { Status } from '../components/TransactionList.jsx'

const labels = {
  confirmed: 'Approve', rejected: 'Reject', withdrawn: 'Withdraw',
  cancelled: 'Cancel rental', in_progress: 'Record collection', completed: 'Mark returned',
}

function Rental({ id, userId, users }) {
  const [rental, setRental] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)
  const name = id => users.find(u => u.id === id)?.name ?? id

  useEffect(() => {
    const controller = new AbortController()
    api(`/transactions/${encodeURIComponent(id)}`, { userId, signal: controller.signal })
      .then(({ data }) => setRental(data))
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.status === 403 ? 'This rental belongs to another account.' : err.message)
        }
      })
    return () => controller.abort()
  }, [id, userId, version])

  function refresh() {
    setRental(null)
    setVersion(v => v + 1)
  }

  async function update(status) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const { data } = await changeStatus(id, status, userId)
      setRental(data)
    } catch (err) {
      const remaining = err.details?.availableQuantity
      setError(err.code === 'INSUFFICIENT_CAPACITY'
        ? `Availability changed. Only ${remaining} of ${rental.quantity} units available for these dates.`
        : err.message)
      // Another user may have confirmed or cancelled since we opened the page.
      refresh()
    } finally {
      setBusy(false)
    }
  }

  if (!rental) return error
    ? <p role="alert">{error} <button onClick={() => { setError(''); refresh() }}>Retry</button></p>
    : <p role="status">Loading rental…</p>

  const { startDate, endDate } = rental.requestDetails
  const actions = allowedActions(rental, userId, todayInBaku())
  return (
    <>
      <h1>{rental.listingSnapshot.title}</h1>
      <Status rental={rental} />
      <dl className="rental-info">
        <dt>Provider</dt><dd>{name(rental.providerId)}</dd>
        <dt>Borrower</dt><dd>{name(rental.consumerId)}</dd>
        <dt>Rental dates</dt><dd>{startDate} – {endDate}</dd>
        <dt>Collection</dt><dd>{rental.listingSnapshot.collectionLocation}</dd>
        <dt>Quantity</dt><dd>{rental.quantity}</dd>
        <dt>Daily rate</dt><dd>{money(rental.unitPrice)} per unit</dd>
        <dt>Locked total</dt><dd><b>{money(rental.totalPrice)}</b></dd>
      </dl>
      {rental.consumerNote && <p>{rental.consumerNote}</p>}
      {rental.status === 'pending' && <p>Equipment is reserved only after approval.</p>}
      {rental.overdue && <p>These units remain in use until the provider records their return.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="rental-actions">
        {actions.map(status => (
          <button key={status} disabled={busy} onClick={() => update(status)}>
            {labels[status]}
          </button>
        ))}
      </div>
      <h2>Status history</h2>
      <ol className="rental-history">
        {rental.statusHistory.map(entry => (
          <li key={entry.status}>
            <b>{statusLabels[entry.status]}</b> · {name(entry.changedBy)}
            <small>{new Date(entry.changedAt).toLocaleString()}</small>
            {entry.reason && <p>{entry.reason}</p>}
          </li>
        ))}
      </ol>
      <ReviewForm transaction={rental} userId={userId} />
    </>
  )
}

export default function TransactionDetails() {
  const { id } = useParams()
  const { userId, users } = useUser()
  return (
    <main className="rentals rental-details">
      <Link to="/transactions">← Transactions</Link>
      <Rental key={id + userId} id={id} userId={userId} users={users} />
    </main>
  )
}
