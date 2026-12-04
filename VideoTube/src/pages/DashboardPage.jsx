import { useMemo, useState } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Edit3,
  Eye,
  Film,
  Globe,
  Heart,
  Loader2,
  Lock,
  Trash2,
  Upload,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  deleteVideo,
  getApiErrorMessage,
  getChannelStats,
  getChannelVideos,
  togglePublishStatus,
} from '../api'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Skeleton'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'
import { useToast } from '../hooks/useToast'
import { formatCount, formatDateTime, formatDuration } from '../utils/format'

export function DashboardPage() {
  useDocumentTitle('Creator Studio — VideoTube')
  const toast = useToast()
  const queryClient = useQueryClient()

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [togglingId, setTogglingId] = useState(null)

  const { data: statsRes, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: getChannelStats,
  })

  const stats = statsRes?.data

  const {
    data: videosData,
    isLoading: videosLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['dashboard', 'videos', { limit: 10 }],
    queryFn: ({ pageParam }) =>
      getChannelVideos({
        cursor: pageParam || undefined,
        limit: 10,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage?.data?.hasNextPage ? lastPage.data.nextCursor : undefined,
  })

  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  const videos = useMemo(
    () =>
      videosData?.pages?.flatMap((page) => page?.data?.videos || []) ?? [],
    [videosData]
  )

  const totalCount = videosData?.pages?.[0]?.data?.totalCount ?? videos.length

  const handleTogglePublish = async (video) => {
    if (togglingId) return
    setTogglingId(video._id)
    try {
      const res = await togglePublishStatus(video._id)
      const nextPublished = res?.data?.isPublished
      toast.success(
        nextPublished ? 'Video published' : 'Video moved to drafts'
      )
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'videos'] })
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to toggle publish status'))
    } finally {
      setTogglingId(null)
    }
  }

  const deleteMutation = useMutation({
    mutationFn: (videoId) => deleteVideo(videoId),
    onSuccess: () => {
      setDeleteTarget(null)
      toast.success('Video deleted')
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete video'))
    },
  })

  const statCards = [
    {
      label: 'Total Videos',
      value: stats?.videoStats?.totalVideos ?? 0,
      icon: Film,
      accent: 'from-violet-500/20 to-purple-500/10 text-violet-300',
    },
    {
      label: 'Total Views',
      value: stats?.videoStats?.totalViews ?? 0,
      icon: Eye,
      accent: 'from-blue-500/20 to-cyan-500/10 text-blue-300',
    },
    {
      label: 'Subscribers',
      value: stats?.subscriberStats?.totalSubscribers ?? 0,
      icon: Users,
      accent: 'from-fuchsia-500/20 to-violet-500/10 text-fuchsia-300',
    },
    {
      label: 'Total Likes',
      value: stats?.likeStats?.totalLikes ?? 0,
      icon: Heart,
      accent: 'from-rose-500/20 to-pink-500/10 text-rose-300',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Creator Studio
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track channel performance and manage published videos &amp; drafts.
          </p>
        </div>
        <Link to="/studio/upload">
          <Button>
            <Upload className="h-4 w-4" />
            Upload Video
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">
                  {card.label}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              {statsLoading ? (
                <Skeleton className="mt-3 h-8 w-20" />
              ) : (
                <p className="mt-2 text-3xl font-bold text-white">
                  {formatCount(card.value)}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {/* Channel Videos Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Your Videos ({totalCount})
          </h2>
        </div>

        {videosLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))}
          </div>
        ) : videos.length === 0 ? (
          <EmptyState
            icon={Film}
            title="No videos uploaded yet"
            description="Upload your first video to share it with the VideoTube community."
            action={
              <Link to="/studio/upload">
                <Button>
                  <Upload className="h-4 w-4" />
                  Upload Video
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-white/10 bg-zinc-950/60 text-xs font-semibold text-zinc-400 uppercase">
                  <tr>
                    <th className="px-4 py-3.5">Video</th>
                    <th className="px-4 py-3.5">Visibility</th>
                    <th className="px-4 py-3.5">Views</th>
                    <th className="px-4 py-3.5">Uploaded</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {videos.map((video) => (
                    <tr
                      key={video._id}
                      className="transition hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Link
                            to={
                              video.isPublished
                                ? `/watch/${video._id}`
                                : `/studio/edit/${video._id}`
                            }
                            className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-950"
                          >
                            {video.thumbnail?.url && (
                              <img
                                src={video.thumbnail.url}
                                alt={video.title}
                                className="h-full w-full object-cover"
                              />
                            )}
                            <span className="absolute right-1 bottom-1 rounded bg-black/80 px-1 py-0.5 font-mono text-[10px] text-white">
                              {formatDuration(video.duration)}
                            </span>
                          </Link>
                          <div className="min-w-0 max-w-xs">
                            <Link
                              to={
                                video.isPublished
                                  ? `/watch/${video._id}`
                                  : `/studio/edit/${video._id}`
                              }
                              className="block truncate font-medium text-white hover:text-violet-300"
                            >
                              {video.title}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-zinc-500">
                              {video.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={togglingId === video._id}
                          onClick={() => handleTogglePublish(video)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                            video.isPublished
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                              : 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                          }`}
                          title="Click to toggle publish status"
                        >
                          {togglingId === video._id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : video.isPublished ? (
                            <Globe className="h-3 w-3" />
                          ) : (
                            <Lock className="h-3 w-3" />
                          )}
                          {video.isPublished ? 'Published' : 'Draft'}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-zinc-300">
                        {formatCount(video.views)}
                      </td>

                      <td className="px-4 py-3.5 text-zinc-400">
                        {formatDateTime(video.createdAt)}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link to={`/studio/edit/${video._id}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Edit video"
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(video)}
                            className="text-rose-400 hover:bg-rose-500/15 hover:text-rose-300"
                            aria-label="Delete video"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {hasNextPage && (
              <div
                ref={sentinelRef}
                className="flex justify-center border-t border-white/10 py-4"
              >
                {isFetchingNextPage ? (
                  <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fetchNextPage()}
                  >
                    Load more videos
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        loading={deleteMutation.isPending}
        title="Delete video"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"? All comments, likes, and playlist references will be removed.`}
        confirmText="Delete Video"
      />
    </div>
  )
}
