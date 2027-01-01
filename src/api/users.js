import { api } from './client.js'

export async function getMyProfile(userId, signal) {
  return api('/users/me', { userId, signal })
}

export async function updateMyProfile(userId, updates) {
  return api('/users/me', {
    method: 'PATCH',
    userId,
    body: updates,
  })
}

export async function getPublicProfile(id, signal) {
  return api(`/users/${id}`, { signal })
}