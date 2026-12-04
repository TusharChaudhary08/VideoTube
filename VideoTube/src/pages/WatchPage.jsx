import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Bell,
  BellOff,
  BookmarkPlus,
  Share2,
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
import { VideoDetailsModal } from '../components/video/VideoDetailsModal'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useLikedVideos } from '../hooks/useLikedVideos'
import { useToast } from '../hooks/useToast'
import {
  formatCount,
  formatDuration,
  formatRelativeTime,
} from '../utils/format'

function DesktopUpNextCard({ video }) {
  const owner = typeof video?.owner === 'object' ? video.owner : null
  const channelUsername = owner?.username

  return (
    <article className="group flex gap-3 rounded-xl p-1.5 transition hover:bg-white/[0.04]">
      <Link
        to={`/watch/${video._id}`}
        className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-xl bg-zinc-950"
      >
        {video.thumbnail?.url ? (
          <img
            src={video.thumbnail.url}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-xs text-zinc-500">
            No thumbnail
          </div>
        )}
        <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-sm">
          {formatDuration(video.duration)}
        </span>
      </Link>

      <div className="min-w-0 flex-1 py-0.5">
        <Link to={`/watch/${video._id}`}>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100 transition group-hover:text-violet-300">
            {video.title}
          </h3>
        </Link>
        {channelUsername && (
          <Link
            to={`/c/${channelUsername}`}
            className="mt-1 block truncate text-xs text-zinc-400 transition hover:text-zinc-200"
          >
            {owner?.fullname || `@${channelUsername}`}
          </Link>
        )}
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
          <span>{formatCount(video.views)} views</span>
          {video.createdAt && (
            <>
              <span>•</span>
              <span>{formatRelativeTime(video.createdAt)}</span>
            </>
          )}
        </p>
      </div>
    </article>
  )
}

export function WatchPage() {
  const { videoId } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { isVideoLiked, toggleLike, isPending: isLikePending } = useLikedVideos()

  const [detailsOpen, setDetailsOpen] = useState(false)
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
    queryFn: () => getVideos({ limit: 10, sortBy: 'createdAt', sortType: 'desc' }),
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

  const handleShare = async () => {
    const shareUrl = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({
          title: video?.title || 'VideoTube',
          url: shareUrl,
        })
        return
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
        toast.success('Link copied to clipboard')
        return
      }
    } catch (err) {
      if (err?.name === 'AbortError') return
    }
    toast.info('Copy link from your browser address bar to share')
  }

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
  const descriptionSnippet = (video.description || '').replace(/\s+/g, ' ').trim()

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-7 2xl:grid-cols-[minmax(0,1fr)_400px]">
      {/* Primary Column */}
      <div className="min-w-0 space-y-4">
        {/* Video Player */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl sm:rounded-2xl">
          <video
            key={video.videoFile?.url}
            src={video.videoFile?.url}
            poster={video.thumbnail?.url}
            controls
            playsInline
            className="aspect-video w-full bg-black"
          />
        </div>

        {/* Clickable Title & Compact Metadata Trigger */}
        <button
          type="button"
          onClick={() => setDetailsOpen(true)}
          aria-expanded={detailsOpen}
          aria-label="Open video description and details"
          className="group -mx-1.5 w-[calc(100%+0.75rem)] cursor-pointer rounded-xl px-1.5 py-1 text-left transition hover:bg-white/[0.04]"
        >
          <h1 className="break-words text-lg font-bold leading-snug text-white sm:text-xl xl:text-[22px]">
            {video.title}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
            <span className="font-medium text-zinc-300">
              {formatCount(video.views)} views
            </span>
            <span>•</span>
            <span>{formatRelativeTime(video.createdAt)}</span>
            {descriptionSnippet && (
              <>
                <span className="hidden sm:inline">•</span>
                <span className="line-clamp-1 max-w-full text-zinc-400 sm:max-w-md">
                  {descriptionSnippet}
                </span>
              </>
            )}
            <span className="shrink-0 font-semibold text-violet-400 group-hover:text-violet-300">
              ...more
            </span>
          </div>
        </button>

        {/* Channel Information & Symmetrical Actions */}
        <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
          {/* Channel + Subscribe */}
          <div className="flex min-w-0 items-center justify-between gap-3 md:justify-start">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                to={ownerUsername ? `/c/${ownerUsername}` : '#'}
                className="shrink-0"
              >
                <Avatar
                  src={owner?.avatar?.url}
                  name={owner?.fullname || ownerUsername}
                  size="md"
                  className="h-10 w-10"
                />
              </Link>
              <div className="min-w-0">
                <Link
                  to={ownerUsername ? `/c/${ownerUsername}` : '#'}
                  className="block truncate text-sm font-semibold text-white hover:text-violet-300 sm:text-base"
                >
                  {owner?.fullname || ownerUsername || 'Creator'}
                </Link>
                <p className="truncate text-xs text-zinc-400">
                  {formatCount(subscriberCount)} subscriber
                  {subscriberCount === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            {!isOwnVideo && ownerId && (
              <Button
                size="sm"
                variant={isSubscribed ? 'secondary' : 'primary'}
                loading={subscribeMutation.isPending}
                onClick={() => subscribeMutation.mutate()}
                className="h-9 shrink-0 rounded-full px-4 text-xs font-semibold"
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

          {/* Symmetrical Action Pills */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5 md:shrink-0 md:pb-0">
            <button
              type="button"
              disabled={isLikePending(video._id)}
              onClick={() => toggleLike(video._id)}
              aria-pressed={liked}
              className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                liked
                  ? 'border-violet-500/45 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
                  : 'border-white/10 bg-zinc-900/80 text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <ThumbsUp
                className={`h-4 w-4 ${liked ? 'fill-violet-400 text-violet-300' : ''}`}
              />
              <span>{formatCount(totalLikes)}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/80 px-3.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={() => setPlaylistModalOpen(true)}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/80 px-3.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              <BookmarkPlus className="h-4 w-4" />
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Comments (Preview + Bottom Sheet on mobile/tablet, Inline on desktop) */}
        <CommentSection videoId={video._id} totalComment={totalComment} />
      </div>

      {/* Up Next / Recommended Videos */}
      <aside className="min-w-0 space-y-3.5">
        <h2 className="text-base font-semibold text-white">Up next</h2>
        {relatedVideos.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-zinc-900/40 p-4 text-sm text-zinc-400">
            No more videos available right now.
          </p>
        ) : (
          <>
            {/* Mobile & Tablet Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:hidden">
              {relatedVideos.slice(0, 6).map((item, idx) => (
                <VideoCard key={item._id} video={item} index={idx} />
              ))}
            </div>

            {/* Desktop Sidebar List */}
            <div className="hidden xl:flex xl:flex-col xl:gap-2">
              {relatedVideos.slice(0, 8).map((item) => (
                <DesktopUpNextCard key={item._id} video={item} />
              ))}
            </div>
          </>
        )}
      </aside>

      <VideoDetailsModal
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        video={video}
        owner={owner}
        totalLikes={totalLikes}
      />

      <SaveToPlaylistModal
        isOpen={playlistModalOpen}
        onClose={() => setPlaylistModalOpen(false)}
        videoId={video._id}
      />
    </div>
  )
}
