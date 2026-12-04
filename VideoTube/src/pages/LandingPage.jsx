import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Clapperboard,
  Heart,
  ListVideo,
  Play,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { checkHealth } from '../api'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const FEATURES = [
  {
    icon: Upload,
    title: 'Creator Studio & Uploads',
    description:
      'Upload videos up to 100 MB with live progress tracking, thumbnails, drafts, and analytics.',
  },
  {
    icon: ListVideo,
    title: 'Curated Playlists',
    description:
      'Organize favorite videos into custom playlists, reorder your queue, and manage collections.',
  },
  {
    icon: Heart,
    title: 'Engage & Subscribe',
    description:
      'Like videos and comments, join discussions, follow channels, and track your watch history.',
  },
  {
    icon: Clapperboard,
    title: 'Smooth Playback',
    description:
      'Fast cursor-paginated feeds, instant search & sorting, and distraction-free dark cinema UI.',
  },
]

export function LandingPage() {
  useDocumentTitle('VideoTube — Stream, Create & Share')
  const { isAuthenticated } = useAuth()

  const { data: healthData, isError: healthError } = useQuery({
    queryKey: ['healthcheck'],
    queryFn: checkHealth,
    retry: false,
    staleTime: 60 * 1000,
  })

  const apiHealthy = healthData?.data?.status === 'OK'

  return (
    <div className="min-h-screen bg-[#07070c] text-zinc-100">
      {/* Glass Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090910]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/25">
              <Play className="h-4 w-4 fill-white text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              VideoTube
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-300 sm:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiHealthy
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                    : healthError
                      ? 'bg-rose-400'
                      : 'bg-amber-400 animate-pulse'
                }`}
              />
              <span>
                {apiHealthy
                  ? 'API Online'
                  : healthError
                    ? 'API Offline'
                    : 'Checking API...'}
              </span>
            </div>

            {isAuthenticated ? (
              <Link to="/feed">
                <Button size="sm">
                  Go to Feed
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            Modern Video Streaming & Creator Studio
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Share your story with{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
              VideoTube
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Upload HD videos, build playlists, interact in comments, subscribe
            to creators you love, and track channel performance in one sleek
            dark workspace.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {isAuthenticated ? (
              <Link to="/feed">
                <Button size="lg" className="w-full sm:w-auto">
                  Open Video Feed
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button size="lg" className="w-full sm:w-auto">
                    Sign In or Try Demo
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    Create Free Account
                  </Button>
                </Link>
              </>
            )}
          </div>
        </motion.div>

        {/* Feature Cards */}
        <section className="mt-20 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="group rounded-2xl border border-white/10 bg-zinc-900/50 p-6 transition hover:-translate-y-1 hover:border-violet-500/40 hover:bg-zinc-900/80"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/20 to-blue-600/20 text-violet-300 ring-1 ring-white/10 transition group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  {feat.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {feat.description}
                </p>
              </motion.div>
            )
          })}
        </section>

        {/* Security / Demo Banner */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-violet-950/40 via-zinc-900/80 to-blue-950/40 p-6 sm:flex-row sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                Want to explore right away?
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Use the one-click demo account on the sign-in screen to browse
                videos, playlists, and creator analytics instantly.
              </p>
            </div>
          </div>
          <Link to={isAuthenticated ? '/feed' : '/login'} className="shrink-0">
            <Button variant="outline">
              {isAuthenticated ? 'Go to Feed' : 'Go to Login'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}
