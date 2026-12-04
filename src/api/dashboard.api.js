import { apiClient } from './client'

/** GET /dashboard/stats (Auth, own channel) */
export async function getChannelStats() {
  const res = await apiClient.get('/dashboard/stats')
  return res.data
}

/** GET /dashboard/videos (Auth, own channel, includes drafts, cursor paginated) */
export async function getChannelVideos(params = {}) {
  const res = await apiClient.get('/dashboard/videos', { params })
  return res.data
}
