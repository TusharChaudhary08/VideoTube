import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Clapperboard,
  Heart,
  History,
  Home,
  ListVideo,
  Settings,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

function NavItem({ to, icon: Icon, label, collapsed, onClick }) {
  return (
    <NavLink
      to={to}
      end={to === '/studio'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
          isActive
            ? 'bg-gradient-to-r from-violet-600/25 to-blue-600/20 text-white ring-1 ring-violet-500/35'
            : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
        } ${collapsed ? 'justify-center px-2' : ''}`
      }
      title={collapsed ? label : undefined}
    >
      <Icon className="h-5 w-5 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </NavLink>
  )
}

export function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { user } = useAuth()

  useEffect(() => {
    if (!mobileOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseMobile?.()
      }
    }

    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const handleMediaChange = (e) => {
      if (e.matches) onCloseMobile?.()
    }

    window.addEventListener('keydown', handleKeyDown)
    mediaQuery.addEventListener('change', handleMediaChange)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      mediaQuery.removeEventListener('change', handleMediaChange)
    }
  }, [mobileOpen, onCloseMobile])

  const mainLinks = [
    { to: '/feed', icon: Home, label: 'Home' },
    { to: '/subscriptions', icon: Users, label: 'Subscriptions' },
  ]

  const libraryLinks = [
    { to: '/liked', icon: Heart, label: 'Liked Videos' },
    { to: '/history', icon: History, label: 'Watch History' },
    { to: '/playlists', icon: ListVideo, label: 'Playlists' },
  ]

  const creatorLinks = [
    { to: '/studio', icon: Clapperboard, label: 'Studio' },
    { to: '/studio/upload', icon: Upload, label: 'Upload Video' },
    ...(user?.username
      ? [{ to: `/c/${user.username}`, icon: UserCheck, label: 'My Channel' }]
      : []),
    { to: '/settings', icon: Settings, label: 'Settings' },
  ]

  const renderLinks = (onItemClick, isCollapsed) => (
    <div className="flex flex-col gap-5">
      <div className="space-y-1">
        {mainLinks.map((item) => (
          <NavItem
            key={item.to}
            {...item}
            collapsed={isCollapsed}
            onClick={onItemClick}
          />
        ))}
      </div>

      <div className="border-t border-white/10 pt-4">
        {!isCollapsed && (
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Library
          </p>
        )}
        <div className="space-y-1">
          {libraryLinks.map((item) => (
            <NavItem
              key={item.to}
              {...item}
              collapsed={isCollapsed}
              onClick={onItemClick}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-white/10 pt-4">
        {!isCollapsed && (
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Creator
          </p>
        )}
        <div className="space-y-1">
          {creatorLinks.map((item) => (
            <NavItem
              key={item.to}
              {...item}
              collapsed={isCollapsed}
              onClick={onItemClick}
            />
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-white/10 bg-[#090910]/60 transition-all duration-200 lg:block ${
          collapsed ? 'w-[74px]' : 'w-60'
        }`}
      >
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto p-3">
          {renderLinks(undefined, collapsed)}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation drawer"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-[100dvh] w-64 max-w-[85vw] flex-col border-r border-white/10 bg-[#0b0b13] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
              <span className="text-base font-bold text-white">VideoTube</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {renderLinks(onCloseMobile, false)}
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
