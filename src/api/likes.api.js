import { apiClient } from './client'

/** POST /likes/toggle/v/:videoId (Auth) */
export async function toggleVideoLike(videoId) {
  const res = await apiClient.post(`/likes/toggle/v/${videoId}`)
  return res.data
}

/** POST /likes/toggle/c/:commentId (Auth) */
export async function toggleCommentLike(commentId) {
  const res = await apiClient.post(`/likes/toggle/c/${commentId}`)
  return res.data
}

/** GET /likes/videos (Auth, cursor paginated) */
export async function getLikedVideos(params = {}) {
  const res = await apiClient.get('/likes/videos', { params })
  return res.data
}
