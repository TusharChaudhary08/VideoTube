import { AlertTriangle, Loader2 } from 'lucide-react'
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { VideoGridSkeleton } from '../ui/Skeleton'
import { VideoCard } from './VideoCard'

export function VideoGrid({
  videos = [],
  isLoading = false,
  isError = false,
  errorMessage = 'Failed to load videos.',
  onRetry,
  hasNextPage = false,
  isFetchingNextPage = false,
  fetchNextPage,
  emptyTitle = 'No videos found',
  emptyDescription = 'Try adjusting your search or check back later.',
  emptyAction = null,
}) {
  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  if (isLoading) {
    return <VideoGridSkeleton count={8} />
  }

  if (isError) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Could not load videos"
        description={errorMessage}
        action={
          onRetry ? (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          ) : null
        }
      />
    )
  }

  if (videos.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((video, idx) => (
          <VideoCard key={video._id} video={video} index={idx % 12} />
        ))}
      </div>

      {hasNextPage && (
        <div
          ref={sentinelRef}
          className="flex items-center justify-center py-4"
        >
          {isFetchingNextPage ? (
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
              <span>Loading more videos...</span>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fetchNextPage?.()}
            >
              Load more
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
