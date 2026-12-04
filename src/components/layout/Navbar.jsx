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
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { DesktopSearchBar, MobileSearchOverlay } from './SearchControls'

export function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const urlQuery = searchParams.get('query') || ''
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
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
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#090910]/85 backdrop-blur-xl">
        <div className="flex h-full items-center justify-between gap-2 px-3 sm:gap-4 sm:px-5">
          {/* Left: Navigation toggle & Brand */}
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleSidebar}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-zinc-300 transition hover:bg-white/10 hover:text-white active:scale-95"
              aria-label="Toggle navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              to="/feed"
              className="flex shrink-0 items-center gap-2 sm:gap-2.5"
              aria-label="VideoTube home"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/25">
                <Play className="h-4 w-4 fill-white text-white" />
              </div>
              <span className="bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-[15px] font-bold tracking-tight text-transparent min-[375px]:text-base sm:text-lg">
                VideoTube
              </span>
            </Link>
          </div>

          {/* Center: Tablet & Desktop search bar */}
          <DesktopSearchBar key={urlQuery} initialQuery={urlQuery} />

          {/* Right: Mobile search trigger, Upload, and Account menu */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                setMobileSearchOpen(true)
              }}
              aria-label={urlQuery ? `Search videos (current: ${urlQuery})` : 'Search videos'}
              aria-expanded={mobileSearchOpen}
              className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition active:scale-95 md:hidden ${
                urlQuery
                  ? 'border-violet-500/45 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
                  : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <Link to="/studio/upload" className="hidden shrink-0 lg:inline-flex">
              <Button size="sm" variant="outline" className="h-9">
                <Upload className="h-4 w-4" />
                <span>Upload</span>
              </Button>
            </Link>

            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full p-0.5 ring-2 ring-transparent transition hover:ring-violet-500/50"
                aria-label="Account menu"
                aria-expanded={menuOpen}
              >
                <Avatar
                  src={user?.avatar?.url}
                  name={user?.fullname || user?.username}
                  size="md"
                />
              </button>

              {menuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 p-1.5 shadow-2xl backdrop-blur-xl">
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

      <MobileSearchOverlay
        key={`mobile-search-${urlQuery}`}
        isOpen={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
        initialQuery={urlQuery}
      />
    </>
  )
}
