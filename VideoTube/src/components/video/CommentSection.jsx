import { useEffect, useMemo, useRef, useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronRight,
  Edit2,
  Loader2,
  MessageSquare,
  Send,
  ThumbsUp,
  Trash2,
  X,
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
import { formatCount, formatRelativeTime } from '../../utils/format'
import { LIMITS, validateCommentContent } from '../../utils/validation'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Skeleton } from '../ui/Skeleton'

function CommentComposer({
  user,
  value,
  onChange,
  onSubmit,
  isPending,
  compact = false,
}) {
  const [focused, setFocused] = useState(false)
  const textareaRef = useRef(null)
  const showActions = focused || value.trim().length > 0 || value.length > 0

  const handleInputChange = (e) => {
    onChange(e.target.value)
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`
    }
  }

  const handleCancel = () => {
    onChange('')
    setFocused(false)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.blur()
    }
  }

  const handleFormSubmit = (e) => {
    onSubmit(e)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  return (
    <form onSubmit={handleFormSubmit} className="flex items-start gap-3">
      <Avatar
        src={user?.avatar?.url}
        name={user?.fullname || user?.username}
        size={compact ? 'sm' : 'md'}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <textarea
          ref={textareaRef}
          rows={1}
          maxLength={LIMITS.commentContent.max}
          value={value}
          onFocus={() => setFocused(true)}
          onChange={handleInputChange}
          placeholder="Add a comment..."
          aria-label="Add a comment"
          className="w-full resize-none border-b border-white/15 bg-transparent px-1 py-1.5 text-base leading-snug text-white placeholder-zinc-500 outline-none transition focus:border-violet-400 sm:text-sm"
        />

        {showActions && (
          <div className="mt-2 flex items-center justify-between gap-2">
            <span
              className={`text-[11px] ${
                value.length > LIMITS.commentContent.max - 80
                  ? 'text-amber-300'
                  : 'text-zinc-500'
              }`}
            >
              {value.length}/{LIMITS.commentContent.max}
            </span>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                className="h-8 rounded-full px-3 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                loading={isPending}
                disabled={!value.trim()}
                className="h-8 rounded-full px-3.5 text-xs"
              >
                <Send className="h-3 w-3" />
                Comment
              </Button>
            </div>
          </div>
        )}
      </div>
    </form>
  )
}

function CommentItem({
  comment,
  currentUserId,
  isEditing,
  editContent,
  onEditContentChange,
  onStartEdit,
  onCancelEdit,
  onSubmitEdit,
  editPending,
  onRequestDelete,
  onToggleLike,
  likingId,
  onNavigateProfile,
}) {
  const owner = comment.owner
  const isOwner = Boolean(owner?._id && currentUserId && owner._id === currentUserId)

  return (
    <div className="flex gap-3">
      <Link
        to={owner?.username ? `/c/${owner.username}` : '#'}
        onClick={onNavigateProfile}
        className="shrink-0"
      >
        <Avatar
          src={owner?.avatar?.url}
          name={owner?.fullname || owner?.username}
          size="sm"
          className="mt-0.5 sm:h-9 sm:w-9"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <Link
            to={owner?.username ? `/c/${owner.username}` : '#'}
            onClick={onNavigateProfile}
            className="truncate text-xs font-semibold text-zinc-100 hover:text-violet-300 sm:text-sm"
          >
            {owner?.fullname || owner?.username || 'User'}
          </Link>
          {owner?.username && (
            <span className="truncate text-[11px] text-zinc-500 sm:text-xs">
              @{owner.username}
            </span>
          )}
          <span className="text-[11px] text-zinc-500 sm:text-xs">
            • {formatRelativeTime(comment.createdAt)}
          </span>
        </div>

        {isEditing ? (
          <form
            onSubmit={(e) => onSubmitEdit(e, comment._id)}
            className="mt-2 space-y-2"
          >
            <textarea
              rows={2}
              maxLength={LIMITS.commentContent.max}
              value={editContent}
              onChange={(e) => onEditContentChange(e.target.value)}
              className="w-full rounded-xl border border-violet-500/40 bg-zinc-950 px-3 py-2 text-base text-white outline-none sm:text-sm"
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                size="sm"
                loading={editPending}
                className="h-8 rounded-full px-3.5 text-xs"
              >
                Save
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onCancelEdit}
                className="h-8 rounded-full px-3 text-xs"
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-200">
            {comment.content}
          </p>
        )}

        <div className="mt-1.5 flex items-center gap-2">
          <button
            type="button"
            disabled={likingId === comment._id}
            onClick={() => onToggleLike(comment)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition ${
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
                onClick={() => onStartEdit(comment)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(comment._id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-300"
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
}

export function CommentSection({ videoId, totalComment = 0 }) {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [newContent, setNewContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const [likingId, setLikingId] = useState(null)
  const [sortBy, setSortBy] = useState('newest')
  const [sheetOpen, setSheetOpen] = useState(false)

  const sheetScrollRef = useRef(null)
  const dragStartYRef = useRef(null)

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

  const desktopSentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    enabled: !sheetOpen,
  })

  const sheetSentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    enabled: sheetOpen,
    rootRef: sheetScrollRef,
  })

  const rawComments = useMemo(() => {
    const all = data?.pages?.flatMap((page) => page?.data?.comments || []) ?? []
    const seen = new Set()
    return all.filter((item) => {
      if (!item?._id || seen.has(item._id)) return false
      seen.add(item._id)
      return true
    })
  }, [data])

  const comments = useMemo(() => {
    if (sortBy === 'top') {
      return [...rawComments].sort((a, b) => {
        const diff = (b.totalCommentLike ?? 0) - (a.totalCommentLike ?? 0)
        if (diff !== 0) return diff
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
    }
    return rawComments
  }, [rawComments, sortBy])

  // Manage body scroll lock, Escape key, and desktop resize for the mobile bottom sheet
  useEffect(() => {
    if (!sheetOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !deleteTargetId) {
        setSheetOpen(false)
      }
    }

    const mediaQuery = window.matchMedia('(min-width: 1280px)')
    const handleMediaChange = (e) => {
      if (e.matches) setSheetOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    mediaQuery.addEventListener('change', handleMediaChange)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      mediaQuery.removeEventListener('change', handleMediaChange)
    }
  }, [sheetOpen, deleteTargetId])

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

  const handleTouchStart = (e) => {
    dragStartYRef.current = e.touches[0]?.clientY ?? null
  }

  const handleTouchEnd = (e) => {
    if (dragStartYRef.current === null) return
    const endY = e.changedTouches[0]?.clientY ?? dragStartYRef.current
    if (endY - dragStartYRef.current > 70) {
      setSheetOpen(false)
    }
    dragStartYRef.current = null
  }

  const sortControls = (
    <div className="flex items-center gap-1 rounded-full border border-white/10 bg-zinc-900/80 p-0.5">
      {[
        { key: 'newest', label: 'Newest' },
        { key: 'top', label: 'Top' },
      ].map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => setSortBy(opt.key)}
          className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition ${
            sortBy === opt.key
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )

  const renderCommentList = (sentinelRef, onNavigateProfile) => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      )
    }

    if (isError) {
      return (
        <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-4 text-center">
          <p className="text-sm text-zinc-300">
            {getApiErrorMessage(error, 'Failed to load comments.')}
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </div>
      )
    }

    if (comments.length === 0) {
      return (
        <p className="py-6 text-center text-sm text-zinc-400">
          No comments yet. Start the conversation!
        </p>
      )
    }

    return (
      <div className="space-y-5">
        {comments.map((comment) => (
          <CommentItem
            key={comment._id}
            comment={comment}
            currentUserId={user?._id}
            isEditing={editingId === comment._id}
            editContent={editContent}
            onEditContentChange={setEditContent}
            onStartEdit={(c) => {
              setEditingId(c._id)
              setEditContent(c.content)
            }}
            onCancelEdit={() => setEditingId(null)}
            onSubmitEdit={handleEditSubmit}
            editPending={editMutation.isPending}
            onRequestDelete={(id) => setDeleteTargetId(id)}
            onToggleLike={handleToggleCommentLike}
            likingId={likingId}
            onNavigateProfile={onNavigateProfile}
          />
        ))}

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
    )
  }

  const previewComment = rawComments[0]

  return (
    <>
      {/* Mobile & Tablet: Compact Comments Preview Card */}
      <div className="xl:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-expanded={sheetOpen}
          aria-label={`Open comments (${totalComment})`}
          className="w-full cursor-pointer rounded-2xl border border-white/10 bg-zinc-900/65 p-3.5 text-left transition hover:border-white/20 hover:bg-zinc-900/85 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Comments</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-zinc-300">
                {formatCount(totalComment)}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-zinc-400" />
          </div>

          <div className="mt-2.5">
            {isLoading ? (
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-6 w-6 shrink-0 rounded-full" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
            ) : previewComment ? (
              <div className="flex items-start gap-2.5">
                <Avatar
                  src={previewComment.owner?.avatar?.url}
                  name={
                    previewComment.owner?.fullname ||
                    previewComment.owner?.username
                  }
                  size="xs"
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs leading-relaxed text-zinc-300">
                    <span className="mr-1.5 font-semibold text-zinc-100">
                      {previewComment.owner?.username
                        ? `@${previewComment.owner.username}`
                        : previewComment.owner?.fullname || 'User'}
                    </span>
                    {previewComment.content}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-zinc-400">
                No comments yet. Tap to add a comment...
              </p>
            )}
          </div>
        </button>
      </div>

      {/* Mobile & Tablet: Retractable Comments Bottom Sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <div
            className="fixed inset-0 z-[60] flex items-end justify-center xl:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Comments"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSheetOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />

            {/* Bottom Sheet */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 flex h-[82dvh] max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-white/10 bg-[#0d0d16] shadow-2xl"
            >
              {/* Drag Handle + Header */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="shrink-0 border-b border-white/10 px-4 pt-2.5 pb-3"
              >
                <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">Comments</h2>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-zinc-300">
                      {formatCount(totalComment)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {sortControls}
                    <button
                      type="button"
                      onClick={() => setSheetOpen(false)}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/10 hover:text-white"
                      aria-label="Close comments"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Scrollable Comments List */}
              <div
                ref={sheetScrollRef}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4"
              >
                {renderCommentList(sheetSentinelRef, () => setSheetOpen(false))}
              </div>

              {/* Bottom-Pinned Minimalist Composer */}
              <div className="shrink-0 border-t border-white/10 bg-[#0b0b13]/95 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <CommentComposer
                  user={user}
                  value={newContent}
                  onChange={setNewContent}
                  onSubmit={handleAddSubmit}
                  isPending={addMutation.isPending}
                  compact
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop: Inline Comments Section */}
      <section className="hidden space-y-5 pt-2 xl:block">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5 text-violet-400" />
            <h2 className="text-lg font-bold text-white">
              {formatCount(totalComment)} Comment{totalComment === 1 ? '' : 's'}
            </h2>
          </div>
          {sortControls}
        </div>

        <CommentComposer
          user={user}
          value={newContent}
          onChange={setNewContent}
          onSubmit={handleAddSubmit}
          isPending={addMutation.isPending}
        />

        <div className="pt-1">{renderCommentList(desktopSentinelRef)}</div>
      </section>

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => deleteMutation.mutate(deleteTargetId)}
        loading={deleteMutation.isPending}
        title="Delete comment"
        description="Are you sure you want to delete this comment? This action cannot be undone."
        confirmText="Delete"
        zIndexClass="z-[70]"
      />
    </>
  )
}
