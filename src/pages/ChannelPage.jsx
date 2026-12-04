import { useMemo, useState } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Bell,
  BellOff,
  Clapperboard,
  Film,
  ListVideo,
  Users,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  getApiErrorMessage,
  getChannelProfile,
  getUserPlaylists,
  getVideos,
  toggleSubscription,
} from '../api'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ChannelSkeleton, Skeleton } from '../components/ui/Skeleton'
import { VideoGrid } from '../components/video/VideoGrid'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { formatCount } from '../utils/format'

export function ChannelPage() {
  const { username } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('videos')

  const {
    data: channelRes,
    isLoading: channelLoading,
    isError: channelError,
    error: channelErrObj,
  } = useQuery({
    queryKey: ['channel', username],
    queryFn: () => getChannelProfile(username),
    enabled: Boolean(username),
    retry: false,
  })

  const channel = channelRes?.data
  const channelId = channel?._id
  const isOwnChannel = Boolean(user?._id && channelId && user._id === channelId)

  useDocumentTitle(
    channel?.fullname
      ? `${channel.fullname} (@${channel.username}) — VideoTube`
      : 'Channel — VideoTube'
  )

  const {
    data: videosData,
    isLoading: videosLoading,
    isError: videosError,
    error: videosErrObj,
    refetch: refetchVideos,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['videos', 'channel', channelId, { limit: 12 }],
    queryFn: ({ pageParam }) =>
      getVideos({
        cursor: pageParam || undefined,
        limit: 12,
        userId: channelId,
        sortBy: 'createdAt',
        sortType: 'desc',
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage?.data?.hasNextPage ? lastPage.data.nextCursor : undefined,
    enabled: Boolean(channelId && activeTab === 'videos'),
  })

  const videos = useMemo(
    () =>
      videosData?.pages?.flatMap((page) => page?.data?.videos || []) ?? [],
    [videosData]
  )

  const { data: playlistsRes, isLoading: playlistsLoading } = useQuery({
    queryKey: ['playlists', 'user', channelId],
    queryFn: () => getUserPlaylists(channelId),
    enabled: Boolean(channelId && activeTab === 'playlists'),
  })

  const playlists = Array.isArray(playlistsRes?.data) ? playlistsRes.data : []

  const subscribeMutation = useMutation({
    mutationFn: () => toggleSubscription(channelId),
    onSuccess: () => {
      queryClient.setQueryData(['channel', username], (old) => {
        if (!old?.data) return old
        const nextSub = !old.data.isSubscribed
        return {
          ...old,
          data: {
            ...old.data,
            isSubscribed: nextSub,
            subscriberCount: Math.max(
              0,
              (old.data.subscriberCount ?? 0) + (nextSub ? 1 : -1)
            ),
          },
        }
      })
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      toast.success(
        channel?.isSubscribed ? 'Unsubscribed' : 'Subscribed to channel!'
      )
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update subscription'))
    },
  })

  if (channelLoading) {
    return <ChannelSkeleton />
  }

  if (channelError || !channel) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Channel not found"
        description={getApiErrorMessage(
          channelErrObj,
          'This channel does not exist.'
        )}
        action={
          <Link to="/feed">
            <Button variant="secondary">Back to Feed</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Cover Image */}
      <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-violet-950/70 via-zinc-900 to-blue-950/70 sm:h-56">
        {channel.coverImage?.url && (
          <img
            src={channel.coverImage.url}
            alt={`${channel.fullname} cover`}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {/* Channel Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar
            src={channel.avatar?.url}
            name={channel.fullname || channel.username}
            size="2xl"
            className="ring-4 ring-[#07070c]"
          />
          <div>
            <h1 className="text-2xl font-bold text-white">
              {channel.fullname}
            </h1>
            <p className="text-sm text-zinc-400">@{channel.username}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span>
                <strong className="text-zinc-200">
                  {formatCount(channel.subscriberCount)}
                </strong>{' '}
                subscriber{channel.subscriberCount === 1 ? '' : 's'}
              </span>
              <span>•</span>
              <span>
                <strong className="text-zinc-200">
                  {formatCount(channel.channelSubscribedToCount)}
                </strong>{' '}
                subscribed
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isOwnChannel ? (
            <>
              <Link to="/studio">
                <Button variant="secondary" size="sm">
                  <Clapperboard className="h-4 w-4" />
                  Manage in Studio
                </Button>
              </Link>
              <Link to="/subscriptions">
                <Button variant="outline" size="sm">
                  <Users className="h-4 w-4" />
                  Subscribers
                </Button>
              </Link>
            </>
          ) : (
            <Button
              variant={channel.isSubscribed ? 'secondary' : 'primary'}
              loading={subscribeMutation.isPending}
              onClick={() => subscribeMutation.mutate()}
            >
              {channel.isSubscribed ? (
                <>
                  <BellOff className="h-4 w-4" />
                  Subscribed
                </>
              ) : (
                <>
                  <Bell className="h-4 w-4" />
                  Subscribe
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('videos')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeTab === 'videos'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Film className="h-4 w-4" />
          Videos
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('playlists')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeTab === 'playlists'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <ListVideo className="h-4 w-4" />
          Playlists
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'videos' ? (
        <VideoGrid
          videos={videos}
          isLoading={videosLoading}
          isError={videosError}
          errorMessage={getApiErrorMessage(
            videosErrObj,
            'Failed to load channel videos.'
          )}
          onRetry={refetchVideos}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          fetchNextPage={fetchNextPage}
          emptyTitle="No published videos"
          emptyDescription={
            isOwnChannel
              ? "You haven't published any videos yet."
              : 'This channel has no published videos yet.'
          }
        />
      ) : playlistsLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <EmptyState
          icon={ListVideo}
          title="No playlists"
          description="This channel hasn't created any playlists yet."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {playlists.map((pl) => {
            const plVideos = Array.isArray(pl.videos) ? pl.videos : []
            const thumb =
              typeof plVideos[0] === 'object' ? plVideos[0]?.thumbnail?.url : ''
            return (
              <Link
                key={pl._id}
                to={`/playlists/${pl._id}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 transition hover:border-violet-500/40 hover:bg-zinc-900/80"
              >
                <div className="relative aspect-video bg-zinc-950">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={pl.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950/60 to-blue-950/50">
                      <ListVideo className="h-9 w-9 text-violet-300/60" />
                    </div>
                  )}
                  <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-black/80 px-2 py-0.5 text-xs font-medium text-white">
                    {plVideos.length} video{plVideos.length === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="truncate font-semibold text-white group-hover:text-violet-300">
                    {pl.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                    {pl.description}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
