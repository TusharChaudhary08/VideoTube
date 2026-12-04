import { useMemo } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { Compass, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage, getLikedVideos } from '../api'
import { Button } from '../components/ui/Button'
import { VideoGrid } from '../components/video/VideoGrid'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useLikedVideos } from '../hooks/useLikedVideos'

export function LikedVideosPage() {
  useDocumentTitle('Liked Videos — VideoTube')
  const { user } = useAuth()
  const { syncIdsFromItems } = useLikedVideos()
  const userId = user?._id

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['likedVideos', userId, { limit: 12 }],
    queryFn: async ({ pageParam }) => {
      const res = await getLikedVideos({
        cursor: pageParam || undefined,
        limit: 12,
      })
      syncIdsFromItems(res?.data?.likedVideos || [])
      return res
    },
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage?.data?.hasNextPage ? lastPage.data.nextCursor : undefined,
    enabled: Boolean(userId),
  })

  const videos = useMemo(
    () =>
      data?.pages
        ?.flatMap((page) => page?.data?.likedVideos || [])
        .map((item) => item?.video)
        .filter(Boolean) ?? [],
    [data]
  )

  const totalCount = data?.pages?.[0]?.data?.totalCount ?? videos.length

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 to-violet-500/20 text-rose-300 ring-1 ring-white/10">
          <Heart className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Liked Videos</h1>
          <p className="text-sm text-zinc-400">
            {totalCount} video{totalCount === 1 ? '' : 's'} you&apos;ve liked
          </p>
        </div>
      </div>

      <VideoGrid
        videos={videos}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getApiErrorMessage(error, 'Failed to load liked videos.')}
        onRetry={refetch}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        emptyTitle="No liked videos yet"
        emptyDescription="Videos you like will appear here for quick access."
        emptyAction={
          <Link to="/feed">
            <Button>
              <Compass className="h-4 w-4" />
              Browse Feed
            </Button>
          </Link>
        }
      />
    </div>
  )
}
