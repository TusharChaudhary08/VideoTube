import { apiClient } from './client'

/** GET /healthcheck (Public) */
export async function checkHealth() {
  const res = await apiClient.get('/healthcheck')
  return res.data
}
