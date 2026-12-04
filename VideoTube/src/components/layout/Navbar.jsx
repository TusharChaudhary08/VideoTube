import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Clapperboard,
  LogOut,
  Menu,
  Play,
  Search,
  Settings,
  Upload,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { LIMITS } from '../../utils/validation'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'

function SearchBar({ initialQuery }) {
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState(initialQuery)

  const handleSearch = (e) => {
    e.preventDefault()
    const trimmed = searchText.trim().slice(0, LIMITS.searchQuery.max)
    if (trimmed) {
      navigate(`/feed?query=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/feed')
    }
  }

  const handleClearSearch = () => {
    setSearchText('')
    if (initialQuery) {
      navigate('/feed')
    }
  }

  return (
    <form
      onSubmit={handleSearch}
      className="flex max-w-md flex-1 items-center sm:max-w-lg"
    >
      <div className="relative flex w-full items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          value={searchText}
          maxLength={LIMITS.searchQuery.max}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search videos..."
          className="h-10 w-full rounded-xl border border-white/10 bg-zinc-900/80 pr-16 pl-10 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
        />
        {searchText && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute right-10 rounded-md p-1 text-zinc-400 hover:text-white"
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

export function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const urlQuery = searchParams.get('query') || ''
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    setLoggingOut(true)
    setMenuOpen(false)
    await logout()
    setLoggingOut(false)
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#090910]/80 backdrop-blur-xl">
      <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-zinc-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Toggle navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/feed" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/25">
              <Play className="h-4 w-4 fill-white text-white" />
            </div>
            <span className="hidden bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-lg font-bold tracking-tight text-transparent sm:inline">
              VideoTube
            </span>
          </Link>
        </div>

        <SearchBar key={urlQuery} initialQuery={urlQuery} />

        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/studio/upload">
            <Button size="sm" variant="outline" className="hidden sm:inline-flex">
              <Upload className="h-4 w-4" />
              <span>Upload</span>
            </Button>
            <Button
              size="icon"
              variant="outline"
              className="sm:hidden"
              aria-label="Upload video"
            >
              <Upload className="h-4 w-4" />
            </Button>
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex cursor-pointer items-center gap-2 rounded-full p-0.5 ring-2 ring-transparent transition hover:ring-violet-500/50"
              aria-label="Account menu"
            >
              <Avatar
                src={user?.avatar?.url}
                name={user?.fullname || user?.username}
                size="md"
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 p-1.5 shadow-2xl backdrop-blur-xl">
                <div className="border-b border-white/10 px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-white">
                    {user?.fullname}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    @{user?.username}
                  </p>
                </div>

                <div className="py-1">
                  <Link
                    to={`/c/${user?.username}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                  >
                    <User className="h-4 w-4 text-violet-400" />
                    Your Channel
                  </Link>
                  <Link
                    to="/studio"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                  >
                    <Clapperboard className="h-4 w-4 text-blue-400" />
                    Creator Studio
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                  >
                    <Settings className="h-4 w-4 text-zinc-400" />
                    Settings
                  </Link>
                </div>

                <div className="border-t border-white/10 pt-1">
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-300 transition hover:bg-rose-500/15"
                  >
                    <LogOut className="h-4 w-4" />
                    {loggingOut ? 'Signing out...' : 'Sign out'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
