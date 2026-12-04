import { useMemo, useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Edit2,
  Loader2,
  MessageSquare,
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  addComment,
  deleteComment,
  getApiErrorMessage,
  getVideoComments,
  toggleCommentLike,
  updateComment,
} from '../../api'
import { useAuth } from '../../hooks/useAuth'
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll'
import { useToast } from '../../hooks/useToast'
import { formatRelativeTime } from '../../utils/format'
import { LIMITS, validateCommentContent } from '../../utils/validation'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Skeleton } from '../ui/Skeleton'

export function CommentSection({ videoId, totalComment = 0 }) {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [newContent, setNewContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const [likingId, setLikingId] = useState(null)

  const {
    data,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['comments', videoId, { limit: 10 }],
    queryFn: ({ pageParam }) =>
      getVideoComments(videoId, {
        cursor: pageParam || undefined,
        limit: 10,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage?.data?.hasNextPage ? lastPage.data.nextCursor : undefined,
    enabled: Boolean(videoId),
  })

  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  const comments = useMemo(
    () => data?.pages?.flatMap((page) => page?.data?.comments || []) ?? [],
    [data]
  )

  const updateWatchCommentCount = (delta) => {
    queryClient.setQueryData(['video', 'watch', videoId], (old) => {
      if (!old?.data) return old
      return {
        ...old,
        data: {
          ...old.data,
          totalComment: Math.max(0, (old.data.totalComment ?? 0) + delta),
        },
      }
    })
  }

  const addMutation = useMutation({
    mutationFn: (content) => addComment(videoId, { content }),
    onSuccess: () => {
      setNewContent('')
      updateWatchCommentCount(1)
      queryClient.invalidateQueries({ queryKey: ['comments', videoId] })
      toast.success('Comment posted')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to post comment'))
    },
  })

  const editMutation = useMutation({
    mutationFn: ({ commentId, content }) => updateComment(commentId, { content }),
    onSuccess: () => {
      setEditingId(null)
      setEditContent('')
      queryClient.invalidateQueries({ queryKey: ['comments', videoId] })
      toast.success('Comment updated')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update comment'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (commentId) => deleteComment(commentId),
    onSuccess: () => {
      setDeleteTargetId(null)
      updateWatchCommentCount(-1)
      queryClient.invalidateQueries({ queryKey: ['comments', videoId] })
      toast.success('Comment deleted')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete comment'))
    },
  })

  const handleAddSubmit = (e) => {
    e.preventDefault()
    const trimmed = newContent.trim()
    const err = validateCommentContent(trimmed)
    if (err) {
      toast.error(err)
      return
    }
    addMutation.mutate(trimmed)
  }

  const handleEditSubmit = (e, commentId) => {
    e.preventDefault()
    const trimmed = editContent.trim()
    const err = validateCommentContent(trimmed)
    if (err) {
      toast.error(err)
      return
    }
    editMutation.mutate({ commentId, content: trimmed })
  }

  const handleToggleCommentLike = async (comment) => {
    if (likingId) return
    setLikingId(comment._id)
    try {
      const res = await toggleCommentLike(comment._id)
      const serverLikes = res?.data?.totalCommentLikes
      queryClient.setQueryData(['comments', videoId, { limit: 10 }], (old) => {
        if (!old?.pages) return old
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: {
              ...page.data,
              comments: (page.data?.comments || []).map((c) => {
                if (c._id !== comment._id) return c
                const nextLiked = !c.isLiked
                return {
                  ...c,
                  isLiked: nextLiked,
                  totalCommentLike:
                    typeof serverLikes === 'number'
                      ? serverLikes
                      : Math.max(0, (c.totalCommentLike ?? 0) + (nextLiked ? 1 : -1)),
                }
              }),
            },
          })),
        }
      })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to like comment'))
    } finally {
      setLikingId(null)
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5">
      <div className="mb-5 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-violet-400" />
        <h2 className="text-lg font-semibold text-white">
          Comments ({totalComment})
        </h2>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleAddSubmit} className="mb-6 flex gap-3">
        <Avatar
          src={user?.avatar?.url}
          name={user?.fullname || user?.username}
          size="md"
        />
        <div className="flex-1 space-y-2">
          <textarea
            rows={2}
            maxLength={LIMITS.commentContent.max}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Add a comment..."
            className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">
              {newContent.length}/{LIMITS.commentContent.max}
            </span>
            <Button
              type="submit"
              size="sm"
              loading={addMutation.isPending}
              disabled={!newContent.trim()}
            >
              <Send className="h-3.5 w-3.5" />
              Comment
            </Button>
          </div>
        </div>
      </form>

      {/* Comments List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-400">
          No comments yet. Start the conversation!
        </p>
      ) : (
        <div className="space-y-5">
          {comments.map((comment) => {
            const owner = comment.owner
            const isOwner = owner?._id && user?._id && owner._id === user._id
            const isEditing = editingId === comment._id

            return (
              <div key={comment._id} className="flex gap-3">
                <Link to={owner?.username ? `/c/${owner.username}` : '#'}>
                  <Avatar
                    src={owner?.avatar?.url}
                    name={owner?.fullname || owner?.username}
                    size="md"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={owner?.username ? `/c/${owner.username}` : '#'}
                      className="text-sm font-semibold text-zinc-100 hover:text-violet-300"
                    >
                      {owner?.fullname || owner?.username || 'User'}
                    </Link>
                    {owner?.username && (
                      <span className="text-xs text-zinc-500">
                        @{owner.username}
                      </span>
                    )}
                    <span className="text-xs text-zinc-500">
                      • {formatRelativeTime(comment.createdAt)}
                    </span>
                  </div>

                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleEditSubmit(e, comment._id)}
                      className="mt-2 space-y-2"
                    >
                      <textarea
                        rows={2}
                        maxLength={LIMITS.commentContent.max}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full rounded-xl border border-violet-500/40 bg-zinc-950 px-3 py-2 text-sm text-white outline-none"
                      />
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          size="sm"
                          loading={editMutation.isPending}
                        >
                          Save
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-200">
                      {comment.content}
                    </p>
                  )}

                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      disabled={likingId === comment._id}
                      onClick={() => handleToggleCommentLike(comment)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs transition ${
                        comment.isLiked
                          ? 'bg-violet-500/20 text-violet-300'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                      }`}
                    >
                      <ThumbsUp
                        className={`h-3.5 w-3.5 ${
                          comment.isLiked ? 'fill-violet-400' : ''
                        }`}
                      />
                      <span>{comment.totalCommentLike ?? 0}</span>
                    </button>

                    {isOwner && !isEditing && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(comment._id)
                            setEditContent(comment.content)
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTargetId(comment._id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {hasNextPage && (
            <div ref={sentinelRef} className="flex justify-center py-2">
              {isFetchingNextPage ? (
                <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fetchNextPage()}
                >
                  Load more comments
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => deleteMutation.mutate(deleteTargetId)}
        loading={deleteMutation.isPending}
        title="Delete comment"
        description="Are you sure you want to delete this comment? This action cannot be undone."
        confirmText="Delete"
      />
    </section>
  )
}
