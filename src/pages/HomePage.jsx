import { useMemo, useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { ArrowDownUp, SearchX, Upload } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getApiErrorMessage, getVideos } from '../api'
import { Button } from '../components/ui/Button'
import { VideoGrid } from '../components/video/VideoGrid'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const SORT_FIELDS = [
  { value: 'createdAt', label: 'Date' },
  { value: 'views', label: 'Views' },
  { value: 'title', label: 'Title' },
  { value: 'duration', label: 'Duration' },
]

export function HomePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = (searchParams.get('query') || '').trim()

  const [sortBy, setSortBy] = useState('createdAt')
  const [sortType, setSortType] = useState('desc')

  useDocumentTitle(
    query ? `Search: ${query} — VideoTube` : 'Home Feed — VideoTube'
  )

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
    queryKey: ['videos', 'feed', { query, sortBy, sortType, limit: 12 }],
    queryFn: ({ pageParam }) =>
      getVideos({
        cursor: pageParam || undefined,
        limit: 12,
        query: query || undefined,
        sortBy,
        sortType,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage?.data?.hasNextPage ? lastPage.data.nextCursor : undefined,
  })

  const videos = useMemo(
    () =>
      data?.pages?.flatMap((page) => page?.data?.videos || []) ?? [],
    [data]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {query ? `Results for "${query}"` : 'Discover Videos'}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {query
              ? 'Showing matching published videos.'
              : 'Latest published videos across VideoTube.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {query && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/feed')}
            >
              <SearchX className="h-4 w-4" />
              Clear search
            </Button>
          )}

          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-zinc-900/70 p-1">
            {SORT_FIELDS.map((field) => (
              <button
                key={field.value}
                type="button"
                onClick={() => setSortBy(field.value)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  sortBy === field.value
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {field.label}
              </button>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setSortType((prev) => (prev === 'desc' ? 'asc' : 'desc'))
            }
            title="Toggle sort direction"
          >
            <ArrowDownUp className="h-3.5 w-3.5" />
            <span>{sortType === 'desc' ? 'Desc' : 'Asc'}</span>
          </Button>
        </div>
      </div>

      <VideoGrid
        videos={videos}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getApiErrorMessage(error, 'Failed to load video feed.')}
        onRetry={refetch}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        emptyTitle={query ? 'No matching videos' : 'No videos published yet'}
        emptyDescription={
          query
            ? `No published videos matched "${query}".`
            : 'Be the first to upload and publish a video!'
        }
        emptyAction={
          query ? (
            <Button variant="secondary" onClick={() => navigate('/feed')}>
              Reset search
            </Button>
          ) : (
            <Link to="/studio/upload">
              <Button>
                <Upload className="h-4 w-4" />
                Upload Video
              </Button>
            </Link>
          )
        }
      />
    </div>
  )
}
