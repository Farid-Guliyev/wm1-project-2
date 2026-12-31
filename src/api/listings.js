import { api } from './client.js'

export async function getListings(params = {}, signal) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  })

  const queryString = query.toString()
  const path = queryString
    ? `/listings?${queryString}`
    : '/listings'

  return api(path, { signal })
}