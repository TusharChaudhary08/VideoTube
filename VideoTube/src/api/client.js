import axios from 'axios'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '../utils/storage'

const API_BASE_URL = import.meta.env.VITE_API_URL

const PUBLIC_AUTH_EXCLUDED_PATHS = [
  '/users/register',
  '/users/login',
  '/users/refresh-token',
]

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
})

let authFailureHandler = null
let activeRefreshPromise = null

export function setAuthFailureHandler(handler) {
  authFailureHandler = handler
}

export function getApiErrorMessage(error, fallback = 'Something went wrong') {
  return error?.response?.data?.message || error?.message || fallback
}

function isAuthExcludedUrl(url = '') {
  return PUBLIC_AUTH_EXCLUDED_PATHS.some((path) => url.includes(path))
}

/**
 * Shared single-flight token refresh.
 * Never retries itself; clears tokens and invokes authFailureHandler on failure.
 */
export async function performTokenRefresh() {
  if (activeRefreshPromise) {
    return activeRefreshPromise
  }

  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    clearTokens()
    authFailureHandler?.()
    return Promise.reject(new Error('No refresh token available'))
  }

  activeRefreshPromise = axios
    .post(
      `${API_BASE_URL}/users/refresh-token`,
      { refreshToken },
      { withCredentials: false }
    )
    .then((response) => {
      const payload = response.data?.data
      if (!payload?.accessToken || !payload?.refreshToken) {
        throw new Error('Invalid refresh token response')
      }
      setTokens({
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
      })
      return payload
    })
    .catch((err) => {
      clearTokens()
      authFailureHandler?.()
      throw err
    })
    .finally(() => {
      activeRefreshPromise = null
    })

  return activeRefreshPromise
}

apiClient.interceptors.request.use(
  (config) => {
    const url = config.url || ''
    if (!isAuthExcludedUrl(url)) {
      const token = getAccessToken()
      if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status
    const url = originalRequest?.url || ''

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthExcludedUrl(url)
    ) {
      originalRequest._retry = true
      try {
        const tokens = await performTokenRefresh()
        originalRequest.headers = originalRequest.headers || {}
        originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)
