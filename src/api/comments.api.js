import { apiClient } from './client'

/** GET /comments/:videoId (Auth, cursor paginated) */
export async function getVideoComments(videoId, params = {}) {
  const res = await apiClient.get(`/comments/${videoId}`, { params })
  return res.data
}

/** POST /comments/:videoId (Auth) */
export async function addComment(videoId, payload) {
  const res = await apiClient.post(`/comments/${videoId}`, payload)
  return res.data
}

/** PATCH /comments/c/:commentId (Auth, owner-only) */
export async function updateComment(commentId, payload) {
  const res = await apiClient.patch(`/comments/c/${commentId}`, payload)
  return res.data
}

/** DELETE /comments/c/:commentId (Auth, owner-only) */
export async function deleteComment(commentId) {
  const res = await apiClient.delete(`/comments/c/${commentId}`)
  return res.data
}
