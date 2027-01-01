import { useSearchParams } from 'react-router'
import { useTransactions } from '../hooks/useTransactions.js'
import { TransactionList } from '../components/TransactionList.jsx'
import './Transactions.css'

export default function Transactions() {
  const [params, setParams] = useSearchParams()
  const { user, incoming, outgoing, loading, error, refresh } = useTransactions()
  const provider = user?.roles.includes('provider')
  const showIncoming = provider && params.get('view') !== 'outgoing'

  if (error) return <p role="alert">{error} <button onClick={refresh}>Retry</button></p>
  if (loading) return <p role="status">Loading rentals…</p>

  return (
    <main className="rentals">
      <h1>Transactions</h1>
      <div className="rental-tabs">
        {provider && (
          <button aria-pressed={showIncoming} onClick={() => setParams({ view: 'incoming' })}>
            Incoming ({incoming.length})
          </button>
        )}
        <button aria-pressed={!showIncoming} onClick={() => setParams({ view: 'outgoing' })}>
          Outgoing ({outgoing.length})
        </button>
        <button onClick={refresh}>Refresh</button>
      </div>
      <TransactionList transactions={showIncoming ? incoming : outgoing}
        userId={user.id} empty="No requests here yet." />
    </main>
  )
}
