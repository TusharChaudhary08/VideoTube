import { useState } from 'react'
import { Clapperboard, Home, ListVideo, Upload, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

const MOBILE_TABS = [
  { to: '/feed', icon: Home, label: 'Home' },
  { to: '/subscriptions', icon: Users, label: 'Subs' },
  { to: '/studio/upload', icon: Upload, label: 'Upload' },
  { to: '/playlists', icon: ListVideo, label: 'Playlists' },
  { to: '/studio', icon: Clapperboard, label: 'Studio' },
]

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen((prev) => !prev)
    } else {
      setCollapsed((prev) => !prev)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onToggleSidebar={handleToggleSidebar} />
      <div className="flex flex-1">
        <Sidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <main className="min-w-0 flex-1 px-4 pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:pb-10">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#090910]/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center gap-1 px-1.5 py-1.5">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/studio'}
                className={({ isActive }) =>
                  `group relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] leading-none font-medium tracking-tight transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-b from-violet-500/20 to-blue-500/15 text-white ring-1 ring-violet-500/30'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-transform duration-150 ${
                        isActive ? 'text-violet-300' : 'group-hover:scale-105'
                      }`}
                    />
                    <span className="truncate">{tab.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
