function getHttpErrorMessage(status, apiMessage) {
  // Keep meaningful messages returned by the backend.
  if (apiMessage && !/^API error \(\d+\)$/.test(apiMessage)) {
    return apiMessage
  }

  switch (status) {
    case 400:
      return 'The request could not be processed. Please check your input and try again.'
    case 401:
      return 'Your user identity could not be verified. Please try switching accounts.'
    case 403:
      return "You don't have permission to perform this action."
    case 404:
      return 'The requested resource could not be found.'
    case 409:
      return 'This action conflicts with the current data. Please refresh and try again.'
    case 429:
      return 'Too many requests. Please wait a moment and try again.'
    case 500:
    case 502:
    case 503:
      return 'The CampusShare server is temporarily unavailable. Please try again in a moment.'
    case 504:
      return 'The server took too long to respond. Please try again.'
    default:
      return `Something went wrong while communicating with the server (HTTP ${status}). Please try again.`
  }
}

// Keep the full response so callers can read pagination as well as data.
export async function api(path, { method = 'GET', userId, body, signal } = {}) {
  const headers = {}

  if (userId) headers['X-User-Id'] = userId
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response

  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err

    throw new Error(
      'Unable to connect to the CampusShare server. Check your connection and make sure the API is running.'
    )
  }

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    const apiMessage = result.error?.message

    throw Object.assign(
      new Error(getHttpErrorMessage(response.status, apiMessage)),
      {
        status: response.status,
        code: result.error?.code,
        details: result.error?.details,
      }
    )
  }

  return result
}