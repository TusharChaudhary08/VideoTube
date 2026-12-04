import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  ArrowLeft,
  Edit3,
  ListVideo,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  addVideoToPlaylist,
  deletePlaylist,
  getApiErrorMessage,
  getPlaylistById,
  getVideos,
  removeVideoFromPlaylist,
  updatePlaylist,
} from '../api'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { Skeleton } from '../components/ui/Skeleton'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { formatCount, formatDuration } from '../utils/format'
import {
  LIMITS,
  validatePlaylistDescription,
  validatePlaylistName,
} from '../utils/validation'

export function PlaylistDetailPage() {
  const { playlistId } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [removingId, setRemovingId] = useState(null)
  const [addingId, setAddingId] = useState(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['playlist', playlistId],
    queryFn: () => getPlaylistById(playlistId),
    enabled: Boolean(playlistId),
  })

  const playlist = data?.data
  useDocumentTitle(
    playlist?.name ? `${playlist.name} — VideoTube` : 'Playlist — VideoTube'
  )

  const owner = typeof playlist?.owner === 'object' ? playlist.owner : null
  const ownerId =
    owner?._id || (typeof playlist?.owner === 'string' ? playlist.owner : null)
  const isOwner = Boolean(user?._id && ownerId && user._id === ownerId)
  const videos = Array.isArray(playlist?.videos) ? playlist.videos : []
  const existingIds = new Set(videos.map((v) => v?._id).filter(Boolean))

  const { data: browseVideosData, isLoading: browseLoading } = useQuery({
    queryKey: ['videos', 'playlistPicker', searchTerm],
    queryFn: () =>
      getVideos({
        limit: 20,
        query: searchTerm.trim() || undefined,
        sortBy: 'createdAt',
        sortType: 'desc',
      }),
    enabled: Boolean(addModalOpen),
  })

  const browseVideos = browseVideosData?.data?.videos || []

  const updateMutation = useMutation({
    mutationFn: (payload) => updatePlaylist(playlistId, payload),
    onSuccess: () => {
      toast.success('Playlist updated')
      setEditOpen(false)
      queryClient.invalidateQueries({ queryKey: ['playlist', playlistId] })
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', user?._id] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update playlist'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deletePlaylist(playlistId),
    onSuccess: () => {
      toast.success('Playlist deleted')
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', user?._id] })
      navigate('/playlists', { replace: true })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete playlist'))
    },
  })

  const handleRemoveVideo = async (videoId) => {
    if (removingId) return
    setRemovingId(videoId)
    try {
      await removeVideoFromPlaylist(videoId, playlistId)
      toast.success('Removed from playlist')
      queryClient.invalidateQueries({ queryKey: ['playlist', playlistId] })
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', user?._id] })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to remove video'))
    } finally {
      setRemovingId(null)
    }
  }

  const handleAddVideo = async (videoId) => {
    if (addingId) return
    if (videos.length >= 100) {
      toast.error('Playlists can hold up to 100 videos.')
      return
    }
    setAddingId(videoId)
    try {
      await addVideoToPlaylist(videoId, playlistId)
      toast.success('Added to playlist')
      queryClient.invalidateQueries({ queryKey: ['playlist', playlistId] })
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', user?._id] })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to add video'))
    } finally {
      setAddingId(null)
    }
  }

  const openEdit = () => {
    setName(playlist?.name || '')
    setDescription(playlist?.description || '')
    setEditOpen(true)
  }

  const handleEditSubmit = (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedDesc = description.trim()
    const nameChanged = trimmedName !== (playlist?.name || '')
    const descChanged = trimmedDesc !== (playlist?.description || '')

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
    updateMutation.mutate(payload)
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    )
  }

  if (isError || !playlist) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Playlist not found"
        description={getApiErrorMessage(error, 'Could not load this playlist.')}
        action={
          <Link to="/playlists">
            <Button variant="secondary">Back to Playlists</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link to="/playlists">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            All Playlists
          </Button>
        </Link>
      </div>

      {/* Playlist Header */}
      <div className="flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-950/35 via-zinc-900/80 to-blue-950/30 p-6 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {playlist.name}
          </h1>
          <p className="max-w-2xl text-sm text-zinc-300">
            {playlist.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-400">
            {owner && (
              <Link
                to={`/c/${owner.username}`}
                className="flex items-center gap-2 font-medium text-zinc-200 hover:text-violet-300"
              >
                <Avatar
                  src={owner.avatar?.url}
                  name={owner.fullname || owner.username}
                  size="xs"
                />
                <span>{owner.fullname || `@${owner.username}`}</span>
              </Link>
            )}
            <span>•</span>
            <span>
              {videos.length} video{videos.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {isOwner && (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setAddModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Videos
            </Button>
            <Button variant="secondary" size="sm" onClick={openEdit}>
              <Edit3 className="h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Playlist Videos */}
      {videos.length === 0 ? (
        <EmptyState
          icon={ListVideo}
          title="This playlist is empty"
          description="Add published videos to start building your playlist."
          action={
            isOwner ? (
              <Button onClick={() => setAddModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Videos
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-3">
          {videos.map((video, index) => {
            const vidOwner =
              typeof video.owner === 'object' ? video.owner : null
            return (
              <div
                key={video._id}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-900/50 p-3 transition hover:border-violet-500/35 hover:bg-zinc-900/80 sm:flex-row sm:items-center"
              >
                <span className="hidden w-6 text-center text-xs font-semibold text-zinc-500 sm:inline">
                  {index + 1}
                </span>

                <Link
                  to={`/watch/${video._id}`}
                  className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-zinc-950 sm:w-44"
                >
                  {video.thumbnail?.url && (
                    <img
                      src={video.thumbnail.url}
                      alt={video.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11px] text-white">
                    {formatDuration(video.duration)}
                  </span>
                </Link>

                <div className="min-w-0 flex-1">
                  <Link to={`/watch/${video._id}`}>
                    <h3 className="line-clamp-2 text-base font-semibold text-white hover:text-violet-300">
                      {video.title}
                    </h3>
                  </Link>
                  {vidOwner?.username && (
                    <Link
                      to={`/c/${vidOwner.username}`}
                      className="mt-1 inline-block text-xs text-zinc-400 hover:text-zinc-200"
                    >
                      {vidOwner.fullname || `@${vidOwner.username}`}
                    </Link>
                  )}
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {formatCount(video.views)} views
                  </p>
                </div>

                {isOwner && (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={removingId === video._id}
                    onClick={() => handleRemoveVideo(video._id)}
                    className="self-end text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 sm:self-center"
                  >
                    {removingId === video._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <X className="h-4 w-4" />
                    )}
                    Remove
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Add Videos Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add videos to playlist"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              maxLength={LIMITS.searchQuery.max}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search published videos..."
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 pr-3.5 pl-10 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>

          {browseLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
            </div>
          ) : browseVideos.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              No published videos found.
            </p>
          ) : (
            <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {browseVideos.map((vid) => {
                const alreadyIn = existingIds.has(vid._id)
                return (
                  <div
                    key={vid._id}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-950/60 p-2.5"
                  >
                    <img
                      src={vid.thumbnail?.url}
                      alt={vid.title}
                      className="h-12 w-20 shrink-0 rounded-lg bg-zinc-900 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {vid.title}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {formatDuration(vid.duration)} •{' '}
                        {formatCount(vid.views)} views
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={alreadyIn ? 'secondary' : 'primary'}
                      disabled={alreadyIn || addingId === vid._id}
                      loading={addingId === vid._id}
                      onClick={() => handleAddVideo(vid._id)}
                    >
                      {alreadyIn ? 'Added' : 'Add'}
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit playlist"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Name
            </label>
            <input
              type="text"
              maxLength={LIMITS.playlistName.max}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Description
            </label>
            <textarea
              rows={3}
              maxLength={LIMITS.playlistDescription.max}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={updateMutation.isPending}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
        title="Delete playlist"
        description={`Delete "${playlist.name}"? This cannot be undone.`}
        confirmText="Delete Playlist"
      />
    </div>
  )
}
