import { apiClient } from './client'

/** POST /playlist (Auth) */
export async function createPlaylist(payload) {
  const res = await apiClient.post('/playlist', payload)
  return res.data
}

/** GET /playlist/:playlistId (Auth) */
export async function getPlaylistById(playlistId) {
  const res = await apiClient.get(`/playlist/${playlistId}`)
  return res.data
}

/** GET /playlist/user/:userId (Auth) */
export async function getUserPlaylists(userId) {
  const res = await apiClient.get(`/playlist/user/${userId}`)
  return res.data
}

/** PATCH /playlist/:playlistId (Auth, owner-only) */
export async function updatePlaylist(playlistId, payload) {
  const res = await apiClient.patch(`/playlist/${playlistId}`, payload)
  return res.data
}

/** DELETE /playlist/:playlistId (Auth, owner-only) */
export async function deletePlaylist(playlistId) {
  const res = await apiClient.delete(`/playlist/${playlistId}`)
  return res.data
}

/** PATCH /playlist/add/:videoId/:playlistId (Auth, owner-only) */
export async function addVideoToPlaylist(videoId, playlistId) {
  const res = await apiClient.patch(`/playlist/add/${videoId}/${playlistId}`)
  return res.data
}

/** PATCH /playlist/remove/:videoId/:playlistId (Auth, owner-only) */
export async function removeVideoFromPlaylist(videoId, playlistId) {
  const res = await apiClient.patch(`/playlist/remove/${videoId}/${playlistId}`)
  return res.data
}
