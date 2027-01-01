import { useEffect, useState } from 'react'
import { getAllPages } from '../api/transactions.js'

export function useAllPages(path, userId) {
  const [result, setResult] = useState(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    const { signal } = controller
    getAllPages(path, userId, signal)
      .then(data => {
        if (!signal.aborted) setResult({ path, userId, version, data })
      })
      .catch(error => {
        if (!signal.aborted) setResult({ path, userId, version, error: error.message })
      })
    return () => controller.abort()
  }, [path, userId, version])

  // Never show a previous account's rentals, even while the next request starts.
  const current = result?.path === path && result.userId === userId && result.version === version
  return {
    data: current ? result.data ?? [] : [],
    error: current ? result.error : null,
    loading: !current,
    refresh: () => setVersion(v => v + 1),
  }
}
