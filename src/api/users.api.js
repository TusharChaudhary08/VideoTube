import { apiClient, performTokenRefresh } from './client'

/** POST /users/register (Public, multipart/form-data) */
export async function registerUser(formData) {
  const res = await apiClient.post('/users/register', formData)
  return res.data
}

/** POST /users/login (Public, JSON) */
export async function loginUser(credentials) {
  const res = await apiClient.post('/users/login', credentials)
  return res.data
}

/** POST /users/logout (Auth) */
export async function logoutUser() {
  const res = await apiClient.post('/users/logout')
  return res.data
}

/** POST /users/refresh-token (Public, JSON { refreshToken }) */
export async function refreshAccessToken() {
  return performTokenRefresh()
}

/** GET /users/get-current-user (Auth) */
export async function getCurrentUser() {
  const res = await apiClient.get('/users/get-current-user')
  return res.data
}

/** POST /users/change-password (Auth) */
export async function changePassword(payload) {
  const res = await apiClient.post('/users/change-password', payload)
  return res.data
}

/** PATCH /users/change-fullname (Auth) */
export async function changeFullname(payload) {
  const res = await apiClient.patch('/users/change-fullname', payload)
  return res.data
}

/** PATCH /users/change-email (Auth) */
export async function changeEmail(payload) {
  const res = await apiClient.patch('/users/change-email', payload)
  return res.data
}

/** PATCH /users/change-avatar (Auth, multipart/form-data) */
export async function changeAvatar(formData) {
  const res = await apiClient.patch('/users/change-avatar', formData)
  return res.data
}

/** PATCH /users/change-cover-image (Auth, multipart/form-data) */
export async function changeCoverImage(formData) {
  const res = await apiClient.patch('/users/change-cover-image', formData)
  return res.data
}

/** GET /users/c/:username (Auth) */
export async function getChannelProfile(username) {
  const res = await apiClient.get(`/users/c/${encodeURIComponent(username)}`)
  return res.data
}

/** GET /users/get-watch-history (Auth) */
export async function getWatchHistory() {
  const res = await apiClient.get('/users/get-watch-history')
  return res.data
}

/** DELETE /users/delete-account (Auth) */
export async function deleteAccount(payload) {
  const res = await apiClient.delete('/users/delete-account', { data: payload })
  return res.data
}
