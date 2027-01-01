import { Link } from 'react-router'
import { useUser } from '../context/UserContext.jsx'
import { money, statusLabels } from '../transactions/model.js'

export function Status({ rental }) {
  return (
    <span className="rental-status">
      {statusLabels[rental.status]}
      {rental.overdue && <strong>Overdue</strong>}
      {rental.expired && <strong>Expired</strong>}
    </span>
  )
}

export function TransactionList({ transactions, userId, empty }) {
  const { users } = useUser()
  if (!transactions.length) return <p className="empty-rentals">{empty}</p>

  return (
    <ul className="rental-list">
      {transactions.map(t => {
        const lending = t.providerId === userId
        const otherId = lending ? t.consumerId : t.providerId
        const name = users.find(u => u.id === otherId)?.name
        const { startDate, endDate } = t.requestDetails
        return (
          <li key={t.id}>
            <Link to={`/transactions/${t.id}`}>
              <span>
                <b>{t.listingSnapshot.title}</b>
                <small>{lending ? 'To' : 'From'} {name ?? otherId} · {startDate}{endDate !== startDate && ` – ${endDate}`}</small>
              </span>
              <Status rental={t} />
              <span>{money(t.totalPrice)}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
