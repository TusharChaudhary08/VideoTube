import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Edit3,
  ListVideo,
  Plus,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  createPlaylist,
  deletePlaylist,
  getApiErrorMessage,
  getUserPlaylists,
  updatePlaylist,
} from '../api'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { Skeleton } from '../components/ui/Skeleton'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { formatRelativeTime } from '../utils/format'
import {
  LIMITS,
  validatePlaylistDescription,
  validatePlaylistName,
} from '../utils/validation'

export function PlaylistsPage() {
  useDocumentTitle('Playlists — VideoTube')
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const userId = user?._id

  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['playlists', 'user', userId],
    queryFn: () => getUserPlaylists(userId),
    enabled: Boolean(userId),
  })

  const playlists = Array.isArray(data?.data) ? data.data : []

  const createMutation = useMutation({
    mutationFn: (payload) => createPlaylist(payload),
    onSuccess: () => {
      toast.success('Playlist created')
      setCreateOpen(false)
      setName('')
      setDescription('')
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', userId] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create playlist'))
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ playlistId, payload }) => updatePlaylist(playlistId, payload),
    onSuccess: (_, variables) => {
      toast.success('Playlist updated')
      setEditTarget(null)
      setName('')
      setDescription('')
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', userId] })
      queryClient.invalidateQueries({
        queryKey: ['playlist', variables.playlistId],
      })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update playlist'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (playlistId) => deletePlaylist(playlistId),
    onSuccess: () => {
      toast.success('Playlist deleted')
      setDeleteTarget(null)
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', userId] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete playlist'))
    },
  })

  const openCreateModal = () => {
    setName('')
    setDescription('')
    setCreateOpen(true)
  }

  const openEditModal = (playlist) => {
    setName(playlist.name || '')
    setDescription(playlist.description || '')
    setEditTarget(playlist)
  }

  const handleCreateSubmit = (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedDesc = description.trim()
    const err =
      validatePlaylistName(trimmedName) ||
      validatePlaylistDescription(trimmedDesc)
    if (err) {
      toast.error(err)
      return
    }
    createMutation.mutate({ name: trimmedName, description: trimmedDesc })
  }

  const handleEditSubmit = (e) => {
    e.preventDefault()
    if (!editTarget) return

    const trimmedName = name.trim()
    const trimmedDesc = description.trim()
    const nameChanged = trimmedName !== (editTarget.name || '')
    const descChanged = trimmedDesc !== (editTarget.description || '')

    if (!nameChanged && !descChanged) {
      toast.error('Please update at least one field.')
      return
    }

    if (nameChanged) {
      const err = validatePlaylistName(trimmedName)
      if (err) {
        toast.error(err)
        return
      }
    }
    if (descChanged) {
      const err = validatePlaylistDescription(trimmedDesc)
      if (err) {
        toast.error(err)
        return
      }
    }

    const payload = {}
    if (nameChanged) payload.name = trimmedName
    if (descChanged) payload.description = trimmedDesc
    updateMutation.mutate({ playlistId: editTarget._id, payload })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-300 ring-1 ring-white/10">
            <ListVideo className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Your Playlists</h1>
            <p className="text-sm text-zinc-400">
              Organize and curate collections of videos.
            </p>
          </div>
        </div>

        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          New Playlist
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Could not load playlists"
          description={getApiErrorMessage(error, 'Failed to fetch playlists.')}
          action={
            <Button variant="secondary" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : playlists.length === 0 ? (
        <EmptyState
          icon={ListVideo}
          title="No playlists yet"
          description="Create a playlist to save and organize your favorite videos."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Create Playlist
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {playlists.map((playlist) => {
            const videos = Array.isArray(playlist.videos)
              ? playlist.videos
              : []
            const firstThumb =
              typeof videos[0] === 'object' ? videos[0]?.thumbnail?.url : ''

            return (
              <div
                key={playlist._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 transition hover:border-violet-500/40 hover:bg-zinc-900/80"
              >
                <Link
                  to={`/playlists/${playlist._id}`}
                  className="relative aspect-video w-full overflow-hidden bg-zinc-950"
                >
                  {firstThumb ? (
                    <img
                      src={firstThumb}
                      alt={playlist.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950/60 to-blue-950/50">
                      <ListVideo className="h-10 w-10 text-violet-300/60" />
                    </div>
                  )}
                  <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-black/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    {videos.length} video{videos.length === 1 ? '' : 's'}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <Link to={`/playlists/${playlist._id}`}>
                      <h2 className="line-clamp-1 text-base font-semibold text-white group-hover:text-violet-300">
                        {playlist.name}
                      </h2>
                    </Link>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                      {playlist.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-[11px] text-zinc-500">
                      Updated {formatRelativeTime(playlist.updatedAt)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(playlist)}
                        aria-label="Edit playlist"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(playlist)}
                        className="text-rose-400 hover:bg-rose-500/15 hover:text-rose-300"
                        aria-label="Delete playlist"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Playlist Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create playlist"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <label className="font-medium text-zinc-300">
                Name <span className="text-rose-400">*</span>
              </label>
              <span className="text-zinc-500">
                {name.length}/{LIMITS.playlistName.max}
              </span>
            </div>
            <input
              type="text"
              maxLength={LIMITS.playlistName.max}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Watch Later"
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <label className="font-medium text-zinc-300">
                Description <span className="text-rose-400">*</span>
              </label>
              <span className="text-zinc-500">
                {description.length}/{LIMITS.playlistDescription.max}
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={LIMITS.playlistDescription.max}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this playlist about?"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              Create Playlist
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Playlist Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit playlist"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <label className="font-medium text-zinc-300">Name</label>
              <span className="text-zinc-500">
                {name.length}/{LIMITS.playlistName.max}
              </span>
            </div>
            <input
              type="text"
              maxLength={LIMITS.playlistName.max}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <label className="font-medium text-zinc-300">Description</label>
              <span className="text-zinc-500">
                {description.length}/{LIMITS.playlistDescription.max}
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={LIMITS.playlistDescription.max}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={updateMutation.isPending}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        loading={deleteMutation.isPending}
        title="Delete playlist"
        description={`Delete "${deleteTarget?.name}"? The videos themselves will not be deleted.`}
        confirmText="Delete Playlist"
      />
    </div>
  )
}
