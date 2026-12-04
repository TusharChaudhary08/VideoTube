import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Compass, History } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage, getWatchHistory } from '../api'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { VideoGridSkeleton } from '../components/ui/Skeleton'
import { VideoCard } from '../components/video/VideoCard'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatRelativeTime } from '../utils/format'

export function HistoryPage() {
  useDocumentTitle('Watch History — VideoTube')

  // GET /users/get-watch-history returns an array directly (no pagination metadata)
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['watchHistory'],
    queryFn: getWatchHistory,
  })

  const history = Array.isArray(data?.data) ? data.data : []

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-blue-300 ring-1 ring-white/10">
          <History className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Watch History</h1>
          <p className="text-sm text-zinc-400">
            Recently watched published videos (retained for 30 days).
          </p>
        </div>
      </div>

      {isLoading ? (
        <VideoGridSkeleton count={8} />
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Could not load watch history"
          description={getApiErrorMessage(error, 'Failed to fetch history.')}
          action={
            <Button variant="secondary" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : history.length === 0 ? (
        <EmptyState
          icon={History}
          title="Your watch history is empty"
          description="Videos you watch will show up here."
          action={
            <Link to="/feed">
              <Button>
                <Compass className="h-4 w-4" />
                Explore Videos
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {history.map((video, idx) => (
            <VideoCard
              key={`${video._id}-${video.watchedAt || idx}`}
              video={video}
              index={idx % 12}
              badge={
                video.watchedAt ? (
                  <span className="absolute top-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
                    Watched {formatRelativeTime(video.watchedAt)}
                  </span>
                ) : null
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
