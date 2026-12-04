import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  formatCount,
  formatDateTime,
  formatDuration,
} from '../../utils/format'
import { Avatar } from '../ui/Avatar'

export function VideoDetailsModal({
  isOpen,
  onClose,
  video,
  owner,
  totalLikes = 0,
}) {
  const dragStartYRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  const handleTouchStart = (e) => {
    dragStartYRef.current = e.touches[0]?.clientY ?? null
  }

  const handleTouchEnd = (e) => {
    if (dragStartYRef.current === null) return
    const endY = e.changedTouches[0]?.clientY ?? dragStartYRef.current
    if (endY - dragStartYRef.current > 70) {
      onClose?.()
    }
    dragStartYRef.current = null
  }

  if (!video) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center xl:items-center xl:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Video description and details"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Bottom sheet on mobile/tablet, centered dialog on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative z-10 flex max-h-[84dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#0d0d16] shadow-2xl xl:max-h-[82vh] xl:max-w-xl xl:rounded-2xl"
          >
            {/* Drag handle + Header */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="shrink-0 border-b border-white/10 px-4 pt-2.5 pb-3 sm:px-5"
            >
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20 xl:hidden" />
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-white sm:text-lg">
                  Description
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close description"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-5">
              <h3 className="text-base font-semibold leading-snug text-white sm:text-lg">
                {video.title}
              </h3>

              {owner && (
                <Link
                  to={owner.username ? `/c/${owner.username}` : '#'}
                  onClick={onClose}
                  className="inline-flex items-center gap-2.5 rounded-xl py-1 pr-2 transition hover:bg-white/[0.04]"
                >
                  <Avatar
                    src={owner.avatar?.url}
                    name={owner.fullname || owner.username}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100">
                      {owner.fullname || `@${owner.username}`}
                    </p>
                    {owner.username && (
                      <p className="truncate text-xs text-zinc-400">
                        @{owner.username}
                      </p>
                    )}
                  </div>
                </Link>
              )}

              {/* Metadata Stats */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 px-3 py-2.5 text-center">
                  <p className="text-sm font-bold text-white sm:text-base">
                    {formatCount(totalLikes)}
                  </p>
                  <p className="text-[11px] text-zinc-400">Likes</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 px-3 py-2.5 text-center">
                  <p className="text-sm font-bold text-white sm:text-base">
                    {formatCount(video.views)}
                  </p>
                  <p className="text-[11px] text-zinc-400">Views</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 px-3 py-2.5 text-center">
                  <p className="text-sm font-bold text-white sm:text-base">
                    {formatDateTime(video.createdAt)}
                  </p>
                  <p className="text-[11px] text-zinc-400">Published</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 px-3 py-2.5 text-center">
                  <p className="text-sm font-bold text-white sm:text-base">
                    {formatDuration(video.duration)}
                  </p>
                  <p className="text-[11px] text-zinc-400">Duration</p>
                </div>
              </div>

              {/* Complete Un-truncated Description */}
              <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-4">
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-200">
                  {video.description || 'No description provided.'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
