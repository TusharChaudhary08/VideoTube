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
        <main className="min-w-0 flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 flex h-16 items-center justify-around border-t border-white/10 bg-[#090910]/90 backdrop-blur-xl lg:hidden"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/studio'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 px-3 py-1 text-[11px] font-medium transition ${
                  isActive ? 'text-violet-400' : 'text-zinc-400 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
