import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  getApiErrorMessage,
  getCurrentUser,
  loginUser,
  logoutUser,
  performTokenRefresh,
  registerUser,
  setAuthFailureHandler,
} from '../api'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '../utils/storage'
import { AuthContext } from './contexts'
import { useToast } from '../hooks/useToast'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const queryClient = useQueryClient()
  const toast = useToast()

  const clearLocalSession = useCallback(() => {
    clearTokens()
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearLocalSession()
    })
    return () => setAuthFailureHandler(null)
  }, [clearLocalSession])

  useEffect(() => {
    let active = true

    async function bootstrapAuth() {
      const accessToken = getAccessToken()
      const refreshToken = getRefreshToken()

      if (!accessToken && !refreshToken) {
        if (active) setIsLoading(false)
        return
      }

      try {
        // Support startup when only a refresh token is available
        if (!accessToken && refreshToken) {
          await performTokenRefresh()
        }
        const res = await getCurrentUser()
        if (active) {
          setUser(res.data || null)
        }
      } catch {
        if (active) {
          clearLocalSession()
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    bootstrapAuth()
    return () => {
      active = false
    }
  }, [clearLocalSession])

  const login = useCallback(
    async (credentials) => {
      const res = await loginUser(credentials)
      const { user: loggedInUser, accessToken, refreshToken } = res.data || {}
      setTokens({ accessToken, refreshToken })
      setUser(loggedInUser)
      queryClient.clear()
      return res
    },
    [queryClient]
  )

  const registerAndLogin = useCallback(
    async (formData, loginCredentials) => {
      await registerUser(formData)
      return login(loginCredentials)
    },
    [login]
  )

  const logout = useCallback(async () => {
    try {
      await logoutUser()
      toast.success('Logged out successfully')
    } catch (error) {
      toast.info(getApiErrorMessage(error, 'Signed out locally'))
    } finally {
      clearLocalSession()
    }
  }, [clearLocalSession, toast])

  const refreshUser = useCallback(async () => {
    const res = await getCurrentUser()
    setUser(res.data || null)
    return res.data
  }, [])

  const value = useMemo(
    () => ({
      user,
      setUser,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      registerAndLogin,
      logout,
      clearLocalSession,
      refreshUser,
    }),
    [
      user,
      isLoading,
      login,
      registerAndLogin,
      logout,
      clearLocalSession,
      refreshUser,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
