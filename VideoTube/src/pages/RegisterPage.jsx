import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Camera,
  Eye,
  EyeOff,
  ImagePlus,
  Play,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import {
  LIMITS,
  validateEmail,
  validateFullname,
  validateImageFile,
  validatePassword,
  validateUsername,
} from '../utils/validation'

export function RegisterPage() {
  useDocumentTitle('Create Account — VideoTube')
  const { registerAndLogin } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [fullname, setFullname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
      if (coverPreview) URL.revokeObjectURL(coverPreview)
    }
  }, [avatarPreview, coverPreview])

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImageFile(file, 'Avatar', true)
    if (err) {
      toast.error(err)
      e.target.value = ''
      return
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImageFile(file, 'Cover image', false)
    if (err) {
      toast.error(err)
      e.target.value = ''
      return
    }
    if (coverPreview) URL.revokeObjectURL(coverPreview)
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const clearCover = () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview)
    setCoverFile(null)
    setCoverPreview('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const normalizedUsername = username.trim().toLowerCase()
    const trimmedFullname = fullname.trim()
    const trimmedEmail = email.trim()

    const errors = [
      validateUsername(normalizedUsername),
      validateFullname(trimmedFullname),
      validateEmail(trimmedEmail),
      validatePassword(password),
      validateImageFile(avatarFile, 'Avatar', true),
      validateImageFile(coverFile, 'Cover image', false),
    ].filter(Boolean)

    if (errors.length > 0) {
      toast.error(errors[0])
      return
    }

    const formData = new FormData()
    formData.append('username', normalizedUsername)
    formData.append('fullname', trimmedFullname)
    formData.append('email', trimmedEmail)
    formData.append('password', password)
    formData.append('avatar', avatarFile)
    if (coverFile) {
      formData.append('coverImage', coverFile)
    }

    setLoading(true)
    try {
      await registerAndLogin(formData, {
        username: normalizedUsername,
        password,
      })
      toast.success('Account created and signed in!')
      navigate('/feed', { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link to="/" className="mb-6 flex items-center gap-2.5">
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
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Create account</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Set up your VideoTube profile and start sharing.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cover image (optional) & Avatar (required) */}
          <div className="space-y-3">
            <div className="relative h-28 w-full overflow-hidden rounded-xl border border-dashed border-white/15 bg-zinc-950/60">
              {coverPreview ? (
                <>
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearCover}
                    className="absolute top-2 right-2 rounded-lg bg-black/70 p-1 text-white hover:bg-black"
                    aria-label="Remove cover image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200">
                  <ImagePlus className="h-5 w-5 text-violet-400" />
                  <span>Cover Image (optional, up to 100 MB)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleCoverChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="flex items-center gap-4">
              <label className="group relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-violet-400/50 bg-zinc-950/80 transition hover:border-violet-400">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="h-6 w-6 text-violet-400" />
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
              <div className="text-xs text-zinc-400">
                <p className="font-medium text-zinc-200">
                  Avatar <span className="text-rose-400">*</span>
                </p>
                <p>Required. JPEG, PNG, WebP or GIF (max 100 MB).</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-username"
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Username <span className="text-rose-400">*</span>
              </label>
              <input
                id="reg-username"
                type="text"
                maxLength={LIMITS.username.max}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                placeholder="tushar_dev"
                className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                3–30 chars: a-z, 0-9, _
              </p>
            </div>

            <div>
              <label
                htmlFor="reg-fullname"
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Full Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="reg-fullname"
                type="text"
                maxLength={LIMITS.fullname.max}
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                placeholder="Tushar Chaudhary"
                className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
              />
              <p className="mt-1 text-[11px] text-zinc-500">1–50 characters</p>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Email <span className="text-rose-400">*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              maxLength={LIMITS.email.max}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@site.com"
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Password <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                maxLength={LIMITS.password.max}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 pr-11 pl-3.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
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
            <p className="mt-1 text-[11px] text-zinc-500">8–72 characters</p>
          </div>

          <Button type="submit" loading={loading} size="lg" className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-violet-400 hover:text-violet-300"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
