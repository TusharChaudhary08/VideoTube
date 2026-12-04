import { Compass, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page Not Found — VideoTube')
  const { isAuthenticated } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="rounded-3xl border border-white/10 bg-zinc-900/60 px-8 py-12 shadow-2xl backdrop-blur-xl sm:px-12">
        <p className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-6xl font-extrabold text-transparent">
          404
        </p>
        <h1 className="mt-3 text-2xl font-bold text-white">Page not found</h1>
        <p className="mt-2 max-w-sm text-sm text-zinc-400">
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to={isAuthenticated ? '/feed' : '/'}>
            <Button>
              {isAuthenticated ? (
                <>
                  <Compass className="h-4 w-4" />
                  Back to Feed
                </>
              ) : (
                <>
                  <Home className="h-4 w-4" />
                  Back Home
                </>
              )}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
