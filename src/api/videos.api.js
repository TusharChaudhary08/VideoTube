import { apiClient } from './client'

/** GET /videos (Auth, cursor paginated) */
export async function getVideos(params = {}) {
  const res = await apiClient.get('/videos', { params })
  return res.data
}

/** POST /videos (Auth, multipart/form-data with optional upload progress) */
export async function publishVideo(formData, onUploadProgress) {
  const res = await apiClient.post('/videos', formData, {
    onUploadProgress,
  })
  return res.data
}

/** GET /videos/:videoId (Auth, owner-only, includes drafts, no view increment) */
export async function getVideoById(videoId) {
  const res = await apiClient.get(`/videos/${videoId}`)
  return res.data
}

/** GET /videos/watch/:videoId (Auth, published videos, increments view & history) */
export async function watchVideo(videoId) {
  const res = await apiClient.get(`/videos/watch/${videoId}`)
  return res.data
}

/** PATCH /videos/:videoId (Auth, owner-only, FormData or JSON) */
export async function updateVideo(videoId, payload) {
  const res = await apiClient.patch(`/videos/${videoId}`, payload)
  return res.data
}

/** DELETE /videos/:videoId (Auth, owner-only) */
export async function deleteVideo(videoId) {
  const res = await apiClient.delete(`/videos/${videoId}`)
  return res.data
}

/** PATCH /videos/toggle/publish/:videoId (Auth, owner-only) */
export async function togglePublishStatus(videoId) {
  const res = await apiClient.patch(`/videos/toggle/publish/${videoId}`)
  return res.data
}
