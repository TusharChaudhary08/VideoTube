import { useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, Play, Sparkles, User } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'

export function LoginPage() {
  useDocumentTitle('Sign In — VideoTube')
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/feed'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedId = identifier.trim()
    if (!trimmedId) {
      toast.error('Please enter your username or email.')
      return
    }
    if (!password) {
      toast.error('Please enter your password.')
      return
    }

    const credentials = trimmedId.includes('@')
      ? { email: trimmedId.toLowerCase(), password }
      : { username: trimmedId.toLowerCase(), password }

    setLoading(true)
    try {
      await login(credentials)
      toast.success('Welcome back!')
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to sign in'))
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async () => {
    setDemoLoading(true)
    try {
      await login({ username: 'tech_aarav', password: 'TechAarav#2026' })
      toast.success('Signed in with demo account!')
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Demo login failed'))
    } finally {
      setDemoLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Link to="/" className="mb-8 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/25">
          <Play className="h-5 w-5 fill-white text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">
          VideoTube
        </span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Sign in</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Access your feed, playlists, and creator studio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-identifier"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Username or Email
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="tushar or tushar@example.com"
                className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/70 pr-3.5 pl-10 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/70 pr-11 pl-10 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            loading={loading}
            disabled={demoLoading}
            className="w-full"
            size="lg"
          >
            Sign In
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-zinc-500">OR</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <Button
          variant="outline"
          size="lg"
          className="w-full"
          loading={demoLoading}
          disabled={loading}
          onClick={handleDemoLogin}
        >
          <Sparkles className="h-4 w-4" />
          Try demo account
        </Button>

        <p className="mt-6 text-center text-sm text-zinc-400">
          New to VideoTube?{' '}
          <Link
            to="/register"
            className="font-medium text-violet-400 hover:text-violet-300"
          >
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
