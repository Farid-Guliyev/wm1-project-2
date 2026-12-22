// Keep the full response so callers can read pagination as well as data.
export async function api(path, { method = 'GET', userId, body, signal } = {}) {
  const headers = {}
  if (userId) headers['X-User-Id'] = userId
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
    signal,
  })

  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}))
    throw Object.assign(new Error(error?.message ?? `API error (${response.status})`), {
      status: response.status,
      code: error?.code,
      details: error?.details,
    })
  }
  return response.json()
}
