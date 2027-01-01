import { api } from './client.js'

export async function getAllPages(path, userId, signal, limit = 20) {
  const rows = []
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({ page, limit })
    const { data, pagination } = await api(`${path}?${query}`, { userId, signal })
    rows.push(...data)
    if (!pagination.hasNextPage) return rows
  }
}

export function changeStatus(id, status, userId) {
  return api(`/transactions/${encodeURIComponent(id)}/status`, {
    method: 'PATCH', userId, body: { status },
  })
}
