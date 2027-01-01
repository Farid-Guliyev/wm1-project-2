import { useUser } from '../context/UserContext.jsx'
import { useAllPages } from './useAllPages.js'

export function useTransactions() {
  const { user, error: userError } = useUser()
  const { data, error, loading, refresh } = useAllPages('/transactions', user?.id)

  return {
    user,
    transactions: data,
    incoming: data.filter(t => t.providerId === user.id),
    outgoing: data.filter(t => t.consumerId === user.id),
    loading,
    error: userError || error,
    refresh,
  }
}
