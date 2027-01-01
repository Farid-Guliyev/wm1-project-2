import { useState } from 'react'
import { TransactionList } from '../components/TransactionList.jsx'
import { groupRentals, rentalStats } from '../transactions/dashboard.js'
import { useTransactions } from '../hooks/useTransactions.js'
import { money, statusLabels, todayInBaku } from '../transactions/model.js'

function RentalHistory({ history, userId }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('newest')

  const matches = history
    .filter(t => !status || t.status === status)
    .filter(t => t.listingSnapshot.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => {
      if (sort === 'total') return b.totalPrice - a.totalPrice
      const byDate = a.updatedAt.localeCompare(b.updatedAt)
      return sort === 'oldest' ? byDate : -byDate
    })

  return (
    <section>
      <h2>Rental history</h2>
      <div className="history-filters">
        <input type="search" aria-label="Search rental history" placeholder="Search equipment"
          value={query} onChange={e => setQuery(e.target.value)} />
        <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {['completed', 'cancelled', 'withdrawn', 'rejected'].map(value => (
            <option key={value} value={value}>{statusLabels[value]}</option>
          ))}
        </select>
        <select aria-label="Sort history" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="total">Highest total</option>
        </select>
      </div>
      <TransactionList transactions={matches} userId={userId}
        empty={history.length ? 'No rentals match these filters.' : 'No past rentals yet.'} />
    </section>
  )
}

export default function Dashboard() {
  const { transactions, user, loading, error, refresh } = useTransactions()
  if (error) return <p role="alert">{error} <button onClick={refresh}>Retry</button></p>
  if (loading) return <p role="status">Loading dashboard…</p>

  const userId = user.id
  const stats = rentalStats(transactions, userId)
  const { pending, current, upcoming, history } = groupRentals(transactions, userId, todayInBaku())

  return (
    <main className="rentals">
      <div className="dashboard-heading">
        <h1>Dashboard</h1>
        <button onClick={refresh}>Refresh</button>
      </div>
      <dl className="rental-stats">
        <div><dt>Units borrowed</dt><dd>{stats.borrowed}</dd></div>
        <div><dt>Units lent</dt><dd>{stats.lent}</dd></div>
        <div><dt>Overdue returns</dt><dd>{stats.overdue}</dd></div>
        <div><dt>Rental earnings</dt><dd>{money(stats.earnings)}</dd></div>
      </dl>

      <section>
        <h2>Needs your attention</h2>
        <TransactionList transactions={pending} userId={userId} empty="No requests need your attention." />
      </section>
      <section>
        <h2>Current rentals</h2>
        <TransactionList transactions={current} userId={userId} empty="No current rentals." />
      </section>
      <section>
        <h2>Upcoming rentals</h2>
        <TransactionList transactions={upcoming} userId={userId} empty="No upcoming rentals." />
      </section>
      <RentalHistory key={userId} history={history} userId={userId} />
    </main>
  )
}
