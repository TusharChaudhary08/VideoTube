import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Bell,
  BellOff,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  getApiErrorMessage,
  getChannelProfile,
  getVideos,
  toggleSubscription,
  watchVideo,
} from '../api'
import { SaveToPlaylistModal } from '../components/playlist/SaveToPlaylistModal'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { WatchPageSkeleton } from '../components/ui/Skeleton'
import { CommentSection } from '../components/video/CommentSection'
import { VideoCard } from '../components/video/VideoCard'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useLikedVideos } from '../hooks/useLikedVideos'
import { useToast } from '../hooks/useToast'
import { formatCount, formatDateTime } from '../utils/format'

export function WatchPage() {
  const { videoId } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { isVideoLiked, toggleLike, isPending: isLikePending } = useLikedVideos()

  const [descExpanded, setDescExpanded] = useState(false)
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false)

  // Fetch once per video visit; prevent StrictMode / window-focus / mutation refetches from inflating view counts
  const {
    data: watchData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['video', 'watch', videoId],
    queryFn: () => watchVideo(videoId),
    enabled: Boolean(videoId),
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  })

  const video = watchData?.data?.fetchedVideo
  const totalLikes = watchData?.data?.totalLikes ?? 0
  const totalComment = watchData?.data?.totalComment ?? 0

  useDocumentTitle(video?.title ? `${video.title} — VideoTube` : 'Watch — VideoTube')

  const owner = typeof video?.owner === 'object' ? video.owner : null
  const ownerId = owner?._id || (typeof video?.owner === 'string' ? video.owner : null)
  const ownerUsername = owner?.username
  const isOwnVideo = Boolean(user?._id && ownerId && user._id === ownerId)

  const { data: channelData } = useQuery({
    queryKey: ['channel', ownerUsername],
    queryFn: () => getChannelProfile(ownerUsername),
    enabled: Boolean(ownerUsername),
    staleTime: 60 * 1000,
  })

  const channelProfile = channelData?.data
  const isSubscribed = Boolean(channelProfile?.isSubscribed)
  const subscriberCount = channelProfile?.subscriberCount ?? 0

  const { data: relatedData } = useQuery({
    queryKey: ['videos', 'upNext', videoId],
    queryFn: () => getVideos({ limit: 8, sortBy: 'createdAt', sortType: 'desc' }),
    enabled: Boolean(videoId),
    staleTime: 60 * 1000,
  })

  const relatedVideos = (relatedData?.data?.videos || []).filter(
    (v) => v._id !== videoId
  )

  const subscribeMutation = useMutation({
    mutationFn: () => toggleSubscription(ownerId),
    onSuccess: () => {
      queryClient.setQueryData(['channel', ownerUsername], (old) => {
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
      toast.success(isSubscribed ? 'Unsubscribed' : 'Subscribed!')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update subscription'))
    },
  })

  if (isLoading) {
    return <WatchPageSkeleton />
  }

  if (isError || !video) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Video unavailable"
        description={getApiErrorMessage(
          error,
          'This video could not be found or is unpublished.'
        )}
        action={
          <Link to="/feed">
            <Button variant="secondary">Back to Feed</Button>
          </Link>
        }
      />
    )
  }

  const liked = isVideoLiked(video._id)

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Main column */}
      <div className="space-y-5 lg:col-span-2">
        {/* Video Player */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
          <video
            key={video.videoFile?.url}
            src={video.videoFile?.url}
            poster={video.thumbnail?.url}
            controls
            playsInline
            className="aspect-video w-full bg-black"
          />
        </div>

        {/* Title & Actions */}
        <div>
          <h1 className="text-xl font-bold leading-snug text-white sm:text-2xl">
            {video.title}
          </h1>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Channel Info + Subscribe */}
            <div className="flex items-center gap-3">
              <Link to={ownerUsername ? `/c/${ownerUsername}` : '#'}>
                <Avatar
                  src={owner?.avatar?.url}
                  name={owner?.fullname || ownerUsername}
                  size="lg"
                />
              </Link>
              <div className="min-w-0">
                <Link
                  to={ownerUsername ? `/c/${ownerUsername}` : '#'}
                  className="block truncate text-sm font-semibold text-white hover:text-violet-300"
                >
                  {owner?.fullname || ownerUsername || 'Creator'}
                </Link>
                <p className="text-xs text-zinc-400">
                  {formatCount(subscriberCount)} subscriber
                  {subscriberCount === 1 ? '' : 's'}
                </p>
              </div>

              {!isOwnVideo && ownerId && (
                <Button
                  size="sm"
                  variant={isSubscribed ? 'secondary' : 'primary'}
                  loading={subscribeMutation.isPending}
                  onClick={() => subscribeMutation.mutate()}
                  className="ml-2"
                >
                  {isSubscribed ? (
                    <>
                      <BellOff className="h-3.5 w-3.5" />
                      Subscribed
                    </>
                  ) : (
                    <>
                      <Bell className="h-3.5 w-3.5" />
                      Subscribe
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Like & Save to Playlist */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={liked ? 'outline' : 'secondary'}
                size="sm"
                disabled={isLikePending(video._id)}
                onClick={() => toggleLike(video._id)}
              >
                <ThumbsUp
                  className={`h-4 w-4 ${liked ? 'fill-violet-400 text-violet-300' : ''}`}
                />
                <span>{formatCount(totalLikes)}</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPlaylistModalOpen(true)}
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>Save</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Description Card */}
        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
          <div className="mb-2 flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-300">
            <span>{formatCount(video.views)} views</span>
            <span>•</span>
            <span>Published {formatDateTime(video.createdAt)}</span>
          </div>
          <p
            className={`whitespace-pre-wrap text-sm leading-relaxed text-zinc-300 ${
              descExpanded ? '' : 'line-clamp-3'
            }`}
          >
            {video.description}
          </p>
          {video.description && video.description.length > 160 && (
            <button
              type="button"
              onClick={() => setDescExpanded((prev) => !prev)}
              className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-violet-400 hover:text-violet-300"
            >
              {descExpanded ? (
                <>
                  Show less <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Show more <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Comments */}
        <CommentSection videoId={video._id} totalComment={totalComment} />
      </div>

      {/* Sidebar: Up Next */}
      <aside className="space-y-4">
        <h2 className="text-base font-semibold text-white">Up next</h2>
        {relatedVideos.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-zinc-900/40 p-4 text-sm text-zinc-400">
            No more videos available right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {relatedVideos.slice(0, 6).map((item, idx) => (
              <VideoCard key={item._id} video={item} index={idx} />
            ))}
          </div>
        )}
      </aside>

      <SaveToPlaylistModal
        isOpen={playlistModalOpen}
        onClose={() => setPlaylistModalOpen(false)}
        videoId={video._id}
      />
    </div>
  )
}
