import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { LIMITS } from '../../utils/validation'

function useVideoSearch(initialQuery, { onSubmitted } = {}) {
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState(initialQuery)

  const submitSearch = (e) => {
    e.preventDefault()
    const trimmed = searchText.trim().slice(0, LIMITS.searchQuery.max)
    if (trimmed) {
      navigate(`/feed?query=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/feed')
    }
    onSubmitted?.()
  }

  const clearSearch = ({ navigateOnClear = false } = {}) => {
    setSearchText('')
    if (navigateOnClear && initialQuery) {
      navigate('/feed')
    }
  }

  return {
    searchText,
    setSearchText,
    submitSearch,
    clearSearch,
  }
}

export function DesktopSearchBar({ initialQuery }) {
  const { searchText, setSearchText, submitSearch, clearSearch } =
    useVideoSearch(initialQuery)

  return (
    <form
      onSubmit={submitSearch}
      className="hidden flex-1 items-center justify-center md:flex"
    >
      <div className="relative flex w-full max-w-sm items-center lg:max-w-lg">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
        <input
          type="search"
          enterKeyHint="search"
          value={searchText}
          maxLength={LIMITS.searchQuery.max}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search videos..."
          aria-label="Search videos"
          className="h-10 w-full rounded-xl border border-white/10 bg-zinc-900/80 pr-16 pl-10 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
        />
        {searchText && (
          <button
            type="button"
            onClick={() => clearSearch({ navigateOnClear: true })}
            className="absolute right-10 cursor-pointer rounded-md p-1 text-zinc-400 transition hover:text-white"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/5 text-zinc-300 transition hover:bg-violet-600 hover:text-white"
          aria-label="Submit search"
        >
          <Search className="h-3.5 w-3.5" />
        </button>
      </div>
    </form>
  )
}

export function MobileSearchOverlay({ isOpen, onClose, initialQuery }) {
  const inputRef = useRef(null)
  const { searchText, setSearchText, submitSearch, clearSearch } =
    useVideoSearch(initialQuery, { onSubmitted: onClose })

  const handleClose = () => {
    setSearchText(initialQuery)
    onClose()
  }

  // Lock background scroll and listen for Escape + desktop breakpoint changes
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchText(initialQuery)
        onClose()
      }
    }

    const mediaQuery = window.matchMedia('(min-width: 768px)')
    const handleMediaChange = (e) => {
      if (e.matches) {
        setSearchText(initialQuery)
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    mediaQuery.addEventListener('change', handleMediaChange)

    // Focus input reliably when overlay mounts
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true })
    }, 30)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      mediaQuery.removeEventListener('change', handleMediaChange)
      window.clearTimeout(focusTimer)
    }
  }, [isOpen, onClose, initialQuery, setSearchText])

  const handleClearInput = () => {
    clearSearch({ navigateOnClear: false })
    inputRef.current?.focus({ preventScroll: true })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Search videos"
        >
          {/* Dimmed backdrop blocking background interaction */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Top-anchored search panel that remains accessible when mobile keyboard opens */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative z-10 max-h-[100dvh] w-full overflow-y-auto border-b border-white/10 bg-[#0b0b14]/95 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3.5 shadow-2xl shadow-black/70 backdrop-blur-xl"
          >
            <form onSubmit={submitSearch} className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white active:scale-95"
                aria-label="Close search"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div className="relative flex min-w-0 flex-1 items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
                <input
                  ref={inputRef}
                  type="search"
                  enterKeyHint="search"
                  autoFocus
                  value={searchText}
                  maxLength={LIMITS.searchQuery.max}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search videos..."
                  aria-label="Search query"
                  className="h-11 w-full rounded-xl border border-violet-500/40 bg-zinc-900/90 pr-10 pl-10 text-base text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/25"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={handleClearInput}
                    className="absolute right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                    aria-label="Clear search text"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 text-sm font-medium text-white shadow-lg shadow-violet-600/20 transition hover:from-violet-500 hover:to-blue-500 active:scale-95"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs text-zinc-400">
              <span className="truncate">
                {initialQuery
                  ? `Active search: "${initialQuery}"`
                  : 'Search titles and descriptions'}
              </span>
              {initialQuery && (
                <button
                  type="button"
                  onClick={() => {
                    clearSearch({ navigateOnClear: true })
                    onClose()
                  }}
                  className="shrink-0 cursor-pointer font-medium text-violet-400 transition hover:text-violet-300"
                >
                  Reset filter
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
