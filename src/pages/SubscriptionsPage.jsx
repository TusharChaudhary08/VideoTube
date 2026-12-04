import { useMemo, useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  BellOff,
  Compass,
  Loader2,
  UserCheck,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  getApiErrorMessage,
  getChannelSubscribers,
  getSubscribedChannels,
  toggleSubscription,
} from '../api'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Skeleton'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'
import { useToast } from '../hooks/useToast'
import { formatDateTime } from '../utils/format'

export function SubscriptionsPage() {
  useDocumentTitle('Subscriptions — VideoTube')
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const userId = user?._id

  const [tab, setTab] = useState('following')

  // Channels I follow: GET /subscriptions/u/:subscriberId (own userId)
  const followingQuery = useInfiniteQuery({
    queryKey: ['subscriptions', 'following', userId, { limit: 20 }],
    queryFn: ({ pageParam }) =>
      getSubscribedChannels(userId, {
        cursor: pageParam || undefined,
        limit: 20,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage?.data?.hasNextPage ? lastPage.data.nextCursor : undefined,
    enabled: Boolean(userId && tab === 'following'),
  })

  // My subscribers: GET /subscriptions/c/:channelId (own userId only)
  const subscribersQuery = useInfiniteQuery({
    queryKey: ['subscriptions', 'subscribers', userId, { limit: 20 }],
    queryFn: ({ pageParam }) =>
      getChannelSubscribers(userId, {
        cursor: pageParam || undefined,
        limit: 20,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage?.data?.hasNextPage ? lastPage.data.nextCursor : undefined,
    enabled: Boolean(userId && tab === 'subscribers'),
  })

  const followingSentinel = useInfiniteScroll({
    hasNextPage: followingQuery.hasNextPage,
    isFetchingNextPage: followingQuery.isFetchingNextPage,
    fetchNextPage: followingQuery.fetchNextPage,
    enabled: tab === 'following',
  })

  const subscribersSentinel = useInfiniteScroll({
    hasNextPage: subscribersQuery.hasNextPage,
    isFetchingNextPage: subscribersQuery.isFetchingNextPage,
    fetchNextPage: subscribersQuery.fetchNextPage,
    enabled: tab === 'subscribers',
  })

  const channels = useMemo(
    () =>
      followingQuery.data?.pages?.flatMap(
        (page) => page?.data?.channels || []
      ) ?? [],
    [followingQuery.data]
  )

  const subscribers = useMemo(
    () =>
      subscribersQuery.data?.pages?.flatMap(
        (page) => page?.data?.subscribers || []
      ) ?? [],
    [subscribersQuery.data]
  )

  const followingTotal =
    followingQuery.data?.pages?.[0]?.data?.totalCount ?? channels.length
  const subscribersTotal =
    subscribersQuery.data?.pages?.[0]?.data?.totalCount ?? subscribers.length

  const unsubscribeMutation = useMutation({
    mutationFn: (channelId) => toggleSubscription(channelId),
    onSuccess: () => {
      toast.success('Unsubscribed')
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['channel'] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to unsubscribe'))
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-300 ring-1 ring-white/10">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Subscriptions</h1>
          <p className="text-sm text-zinc-400">
            Channels you follow and your own channel&apos;s subscribers.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setTab('following')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            tab === 'following'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Channels I Follow
          {followingQuery.data && (
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">
              {followingTotal}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('subscribers')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            tab === 'subscribers'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" />
          My Subscribers
          {subscribersQuery.data && (
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">
              {subscribersTotal}
            </span>
          )}
        </button>
      </div>

      {tab === 'following' ? (
        followingQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : followingQuery.isError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Could not load subscriptions"
            description={getApiErrorMessage(
              followingQuery.error,
              'Failed to fetch subscribed channels.'
            )}
            action={
              <Button
                variant="secondary"
                onClick={() => followingQuery.refetch()}
              >
                Retry
              </Button>
            }
          />
        ) : channels.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title="Not following any channels yet"
            description="Subscribe to creators on VideoTube to see them here."
            action={
              <Link to="/feed">
                <Button>
                  <Compass className="h-4 w-4" />
                  Discover Creators
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {channels.map((ch) => (
                <div
                  key={ch._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/50 p-4 transition hover:border-violet-500/35"
                >
                  <Link
                    to={`/c/${ch.username}`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <Avatar
                      src={ch.avatar?.url}
                      name={ch.fullname || ch.username}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white hover:text-violet-300">
                        {ch.fullname}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        @{ch.username}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        Since {formatDateTime(ch.createdAt)}
                      </p>
                    </div>
                  </Link>

                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={unsubscribeMutation.isPending}
                    onClick={() => unsubscribeMutation.mutate(ch.channelId)}
                  >
                    <BellOff className="h-3.5 w-3.5" />
                    Unsubscribe
                  </Button>
                </div>
              ))}
            </div>

            {followingQuery.hasNextPage && (
              <div ref={followingSentinel} className="flex justify-center py-4">
                {followingQuery.isFetchingNextPage ? (
                  <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => followingQuery.fetchNextPage()}
                  >
                    Load more
                  </Button>
                )}
              </div>
            )}
          </div>
        )
      ) : subscribersQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : subscribersQuery.isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Could not load subscribers"
          description={getApiErrorMessage(
            subscribersQuery.error,
            'Failed to fetch your subscribers.'
          )}
          action={
            <Button
              variant="secondary"
              onClick={() => subscribersQuery.refetch()}
            >
              Retry
            </Button>
          }
        />
      ) : subscribers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No subscribers yet"
          description="Share your videos and channel to grow your audience."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subscribers.map((sub) => (
              <Link
                key={sub._id}
                to={`/c/${sub.username}`}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-900/50 p-4 transition hover:border-violet-500/35 hover:bg-zinc-900/80"
              >
                <Avatar
                  src={sub.avatar?.url}
                  name={sub.fullname || sub.username}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {sub.fullname}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    @{sub.username}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    Subscribed {formatDateTime(sub.createdAt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {subscribersQuery.hasNextPage && (
            <div ref={subscribersSentinel} className="flex justify-center py-4">
              {subscribersQuery.isFetchingNextPage ? (
                <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => subscribersQuery.fetchNextPage()}
                >
                  Load more
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
