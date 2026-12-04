import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  Camera,
  ImagePlus,
  KeyRound,
  LogOut,
  Mail,
  Save,
  Settings as SettingsIcon,
  ShieldAlert,
  Trash2,
  User,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  changeAvatar,
  changeCoverImage,
  changeEmail,
  changeFullname,
  changePassword,
  deleteAccount,
  getApiErrorMessage,
} from '../api'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import {
  LIMITS,
  validateEmail,
  validateFullname,
  validateImageFile,
  validatePassword,
} from '../utils/validation'

export function SettingsPage() {
  useDocumentTitle('Account Settings — VideoTube')
  const { user, setUser, logout, clearLocalSession } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [fullname, setFullname] = useState(user?.fullname || '')
  const [email, setEmail] = useState(user?.email || '')

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [avatarPreview, setAvatarPreview] = useState('')
  const [coverPreview, setCoverPreview] = useState('')

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
      if (coverPreview) URL.revokeObjectURL(coverPreview)
    }
  }, [avatarPreview, coverPreview])

  const fullnameMutation = useMutation({
    mutationFn: (payload) => changeFullname(payload),
    onSuccess: (res) => {
      if (res?.data) setUser(res.data)
      toast.success('Full name updated')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update full name'))
    },
  })

  const emailMutation = useMutation({
    mutationFn: (payload) => changeEmail(payload),
    onSuccess: (res) => {
      if (res?.data) setUser(res.data)
      toast.success('Email updated')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update email'))
    },
  })

  const avatarMutation = useMutation({
    mutationFn: (formData) => changeAvatar(formData),
    onSuccess: (res) => {
      if (res?.data) setUser(res.data)
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
      setAvatarPreview('')
      toast.success('Avatar updated')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update avatar'))
    },
  })

  const coverMutation = useMutation({
    mutationFn: (formData) => changeCoverImage(formData),
    onSuccess: (res) => {
      if (res?.data) setUser(res.data)
      if (coverPreview) URL.revokeObjectURL(coverPreview)
      setCoverPreview('')
      toast.success('Cover image updated')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update cover image'))
    },
  })

  const passwordMutation = useMutation({
    mutationFn: (payload) => changePassword(payload),
    onSuccess: () => {
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Password changed successfully')
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to change password'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (payload) => deleteAccount(payload),
    onSuccess: () => {
      setDeleteModalOpen(false)
      clearLocalSession()
      toast.success('Account permanently deleted')
      navigate('/', { replace: true })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete account'))
    },
  })

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImageFile(file, 'Avatar', true)
    if (err) {
      toast.error(err)
      e.target.value = ''
      return
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    setAvatarPreview(URL.createObjectURL(file))
    const formData = new FormData()
    formData.append('avatar', file)
    avatarMutation.mutate(formData)
  }

  const handleCoverUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImageFile(file, 'Cover image', true)
    if (err) {
      toast.error(err)
      e.target.value = ''
      return
    }
    if (coverPreview) URL.revokeObjectURL(coverPreview)
    setCoverPreview(URL.createObjectURL(file))
    const formData = new FormData()
    formData.append('coverImage', file)
    coverMutation.mutate(formData)
  }

  const handleFullnameSubmit = (e) => {
    e.preventDefault()
    const trimmed = fullname.trim()
    const err = validateFullname(trimmed)
    if (err) {
      toast.error(err)
      return
    }
    fullnameMutation.mutate({ fullname: trimmed })
  }

  const handleEmailSubmit = (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    const err = validateEmail(trimmed)
    if (err) {
      toast.error(err)
      return
    }
    emailMutation.mutate({ email: trimmed })
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    if (!oldPassword) {
      toast.error('Current password is required.')
      return
    }
    const err = validatePassword(newPassword, 'New password')
    if (err) {
      toast.error(err)
      return
    }
    if (newPassword === oldPassword) {
      toast.error('New password must be different from your current password.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.')
      return
    }
    passwordMutation.mutate({ oldPassword, newPassword })
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const handleDeleteSubmit = (e) => {
    e.preventDefault()
    if (!deletePassword) {
      toast.error('Please enter your password to confirm account deletion.')
      return
    }
    deleteMutation.mutate({ password: deletePassword })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-300 ring-1 ring-white/10">
          <SettingsIcon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Account Settings</h1>
          <p className="text-sm text-zinc-400">
            Manage your profile images, personal details, and security.
          </p>
        </div>
      </div>

      {/* Avatar & Cover Image */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60">
        <div className="relative h-36 w-full bg-gradient-to-r from-violet-950/70 via-zinc-900 to-blue-950/70 sm:h-44">
          {(coverPreview || user?.coverImage?.url) && (
            <img
              src={coverPreview || user.coverImage.url}
              alt="Cover"
              className="h-full w-full object-cover"
            />
          )}
          <label className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-black/70 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black">
            <ImagePlus className="h-4 w-4 text-violet-300" />
            <span>
              {coverMutation.isPending ? 'Uploading...' : 'Change Cover'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={coverMutation.isPending}
              onChange={handleCoverUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar
                src={avatarPreview || user?.avatar?.url}
                name={user?.fullname || user?.username}
                size="xl"
              />
              <label
                className="absolute -right-1 -bottom-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-violet-600 text-white shadow-lg transition hover:bg-violet-500"
                title="Change avatar"
              >
                <Camera className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={avatarMutation.isPending}
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <p className="text-lg font-semibold text-white">
                {user?.fullname}
              </p>
              <p className="text-sm text-zinc-400">@{user?.username}</p>
              {avatarMutation.isPending && (
                <p className="mt-1 text-xs text-violet-300">
                  Updating avatar...
                </p>
              )}
            </div>
          </div>

          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </section>

      {/* Profile Info Forms */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Full Name */}
        <form
          onSubmit={handleFullnameSubmit}
          className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-5"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <User className="h-4 w-4 text-violet-400" />
            <h2>Full Name</h2>
          </div>
          <div>
            <input
              type="text"
              maxLength={LIMITS.fullname.max}
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              placeholder="Your full name"
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
            <p className="mt-1 text-[11px] text-zinc-500">1–50 characters</p>
          </div>
          <Button type="submit" size="sm" loading={fullnameMutation.isPending}>
            <Save className="h-4 w-4" />
            Update Name
          </Button>
        </form>

        {/* Email */}
        <form
          onSubmit={handleEmailSubmit}
          className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-5"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Mail className="h-4 w-4 text-blue-400" />
            <h2>Email Address</h2>
          </div>
          <div>
            <input
              type="email"
              maxLength={LIMITS.email.max}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@site.com"
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              Valid email address up to 254 characters
            </p>
          </div>
          <Button type="submit" size="sm" loading={emailMutation.isPending}>
            <Save className="h-4 w-4" />
            Update Email
          </Button>
        </form>
      </div>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-6"
      >
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <KeyRound className="h-4 w-4 text-violet-400" />
          <h2>Change Password</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Current Password
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              New Password
            </label>
            <input
              type="password"
              maxLength={LIMITS.password.max}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Confirm New Password
            </label>
            <input
              type="password"
              maxLength={LIMITS.password.max}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <Button type="submit" size="sm" loading={passwordMutation.isPending}>
          Update Password
        </Button>
      </form>

      {/* Danger Zone */}
      <section className="rounded-2xl border border-rose-500/25 bg-rose-950/15 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <h2 className="text-base font-semibold text-rose-200">
                Delete Account
              </h2>
              <p className="mt-1 text-xs text-rose-300/80">
                Permanently delete your account, videos, comments, likes,
                playlists, and subscriptions. This action cannot be undone.
              </p>
            </div>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setDeletePassword('')
              setDeleteModalOpen(true)
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </Button>
        </div>
      </section>

      {/* Delete Account Password Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm account deletion"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleDeleteSubmit} className="space-y-4">
          <p className="text-sm text-zinc-300">
            This will permanently delete your account and all uploaded media.
            Enter your password to confirm.
          </p>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Password
            </label>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your password"
              className="h-10 w-full rounded-xl border border-rose-500/30 bg-zinc-950 px-3.5 text-sm text-white outline-none focus:border-rose-500"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              loading={deleteMutation.isPending}
            >
              Permanently Delete
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
