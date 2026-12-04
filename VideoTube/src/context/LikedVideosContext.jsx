import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getApiErrorMessage, getLikedVideos, toggleVideoLike } from '../api'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { LikedVideosContext } from './contexts'

export function LikedVideosProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const toast = useToast()
  const userId = user?._id || null

  const [extraState, setExtraState] = useState({ userId: null, ids: new Set() })
  const [overrideState, setOverrideState] = useState({
    userId: null,
    map: new Map(),
  })
  const [pendingIds, setPendingIds] = useState(() => new Set())

  // Load GET /likes/videos once upon authentication (single request, no eager full-pagination download)
  const { data, isLoading } = useQuery({
    queryKey: ['likedVideosSeed', userId],
    queryFn: () => getLikedVideos({ limit: 100 }),
    enabled: Boolean(isAuthenticated && userId),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  })

  // Clear TanStack Query liked-videos cache when auth clears
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      queryClient.removeQueries({ queryKey: ['likedVideosSeed'] })
      queryClient.removeQueries({ queryKey: ['likedVideos'] })
    }
  }, [isAuthenticated, userId, queryClient])

  const likedIds = useMemo(() => {
    if (!isAuthenticated || !userId) return new Set()
    const next = new Set()

    const seedItems = data?.data?.likedVideos
    if (Array.isArray(seedItems)) {
      for (const item of seedItems) {
        const id = item?.video?._id
        if (id) next.add(id)
      }
    }

    if (extraState.userId === userId) {
      for (const id of extraState.ids) {
        next.add(id)
      }
    }

    if (overrideState.userId === userId) {
      for (const [id, liked] of overrideState.map.entries()) {
        if (liked) next.add(id)
        else next.delete(id)
      }
    }

    return next
  }, [isAuthenticated, userId, data, extraState, overrideState])

  const syncIdsFromItems = useCallback(
    (items = []) => {
      if (!userId || !Array.isArray(items) || items.length === 0) return
      setExtraState((prev) => {
        const base = prev.userId === userId ? prev.ids : new Set()
        const next = new Set(base)
        let changed = prev.userId !== userId
        for (const item of items) {
          const id = item?.video?._id
          if (id && !next.has(id)) {
            next.add(id)
            changed = true
          }
        }
        return changed ? { userId, ids: next } : prev
      })
    },
    [userId]
  )

  const isVideoLiked = useCallback(
    (videoId) => Boolean(videoId && likedIds.has(videoId)),
    [likedIds]
  )

  const toggleLike = useCallback(
    async (videoId) => {
      if (!videoId || !userId || pendingIds.has(videoId)) return null

      const wasLiked = likedIds.has(videoId)
      const prevHasOverride =
        overrideState.userId === userId && overrideState.map.has(videoId)
      const prevOverrideValue = prevHasOverride
        ? overrideState.map.get(videoId)
        : undefined
      const prevWatchData = queryClient.getQueryData(['video', 'watch', videoId])

      setPendingIds((prev) => new Set(prev).add(videoId))

      // Optimistic Set update
      setOverrideState((prev) => {
        const nextMap = new Map(prev.userId === userId ? prev.map : [])
        nextMap.set(videoId, !wasLiked)
        return { userId, map: nextMap }
      })

      // Optimistic WatchPage totalLikes update (without refetching GET /videos/watch/:videoId)
      if (prevWatchData?.data) {
        queryClient.setQueryData(['video', 'watch', videoId], (old) => {
          if (!old?.data) return old
          const currentLikes = old.data.totalLikes ?? 0
          return {
            ...old,
            data: {
              ...old.data,
              totalLikes: Math.max(0, currentLikes + (wasLiked ? -1 : 1)),
            },
          }
        })
      }

      try {
        const res = await toggleVideoLike(videoId)
        const serverTotalLikes = res?.data?.totalLikes

        if (typeof serverTotalLikes === 'number') {
          queryClient.setQueryData(['video', 'watch', videoId], (old) => {
            if (!old?.data) return old
            return {
              ...old,
              data: {
                ...old.data,
                totalLikes: serverTotalLikes,
              },
            }
          })
        }

        // Synchronize TanStack Query caches
        queryClient.invalidateQueries({ queryKey: ['likedVideos', userId] })
        queryClient.invalidateQueries({ queryKey: ['likedVideosSeed', userId] })
        return res
      } catch (error) {
        // Rollback optimistic updates on failure
        setOverrideState((prev) => {
          const nextMap = new Map(prev.userId === userId ? prev.map : [])
          if (prevHasOverride) {
            nextMap.set(videoId, prevOverrideValue)
          } else {
            nextMap.delete(videoId)
          }
          return { userId, map: nextMap }
        })
        if (prevWatchData) {
          queryClient.setQueryData(['video', 'watch', videoId], prevWatchData)
        }
        toast.error(getApiErrorMessage(error, 'Failed to update like status'))
        return null
      } finally {
        setPendingIds((prev) => {
          const next = new Set(prev)
          next.delete(videoId)
          return next
        })
      }
    },
    [likedIds, overrideState, pendingIds, queryClient, toast, userId]
  )

  const value = useMemo(
    () => ({
      likedIds,
      isLoading,
      isVideoLiked,
      isPending: (videoId) => pendingIds.has(videoId),
      toggleLike,
      syncIdsFromItems,
    }),
    [likedIds, isLoading, isVideoLiked, pendingIds, toggleLike, syncIdsFromItems]
  )

  return (
    <LikedVideosContext.Provider value={value}>
      {children}
    </LikedVideosContext.Provider>
  )
}
