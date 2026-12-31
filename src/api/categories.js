import { api } from './client.js'

export async function getCategories(signal) {
  return api('/categories', { signal })
}