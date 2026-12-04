import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ListPlus, Loader2, Plus } from 'lucide-react'
import {
  addVideoToPlaylist,
  createPlaylist,
  getApiErrorMessage,
  getUserPlaylists,
  removeVideoFromPlaylist,
} from '../../api'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import {
  LIMITS,
  validatePlaylistDescription,
  validatePlaylistName,
} from '../../utils/validation'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

function playlistHasVideo(playlist, videoId) {
  if (!Array.isArray(playlist?.videos)) return false
  return playlist.videos.some((v) =>
    typeof v === 'string' ? v === videoId : v?._id === videoId
  )
}

export function SaveToPlaylistModal({ isOpen, onClose, videoId }) {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const userId = user?._id

  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [togglingId, setTogglingId] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['playlists', 'user', userId],
    queryFn: () => getUserPlaylists(userId),
    enabled: Boolean(isOpen && userId),
  })

  const playlists = Array.isArray(data?.data) ? data.data : []

  const createMutation = useMutation({
    mutationFn: (payload) => createPlaylist(payload),
    onSuccess: async (res) => {
      const created = res?.data
      setName('')
      setDescription('')
      setShowCreate(false)
      if (created?._id && videoId) {
        try {
          await addVideoToPlaylist(videoId, created._id)
          toast.success(`Created "${created.name}" and added video`)
        } catch (err) {
          toast.error(getApiErrorMessage(err, 'Playlist created, failed to add video'))
        }
      } else {
        toast.success('Playlist created')
      }
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', userId] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create playlist'))
    },
  })

  const handleTogglePlaylist = async (playlist) => {
    if (!videoId || togglingId) return
    const exists = playlistHasVideo(playlist, videoId)
    setTogglingId(playlist._id)
    try {
      if (exists) {
        await removeVideoFromPlaylist(videoId, playlist._id)
        toast.success(`Removed from "${playlist.name}"`)
      } else {
        await addVideoToPlaylist(videoId, playlist._id)
        toast.success(`Saved to "${playlist.name}"`)
      }
      queryClient.invalidateQueries({ queryKey: ['playlists', 'user', userId] })
      queryClient.invalidateQueries({ queryKey: ['playlist', playlist._id] })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update playlist'))
    } finally {
      setTogglingId(null)
    }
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Save to playlist"
      maxWidth="max-w-md"
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        </div>
      ) : (
        <div className="space-y-4">
          {playlists.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-4 text-center text-sm text-zinc-400">
              You don&apos;t have any playlists yet.
            </div>
          ) : (
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {playlists.map((playlist) => {
                const checked = playlistHasVideo(playlist, videoId)
                const busy = togglingId === playlist._id
                return (
                  <button
                    key={playlist._id}
                    type="button"
                    disabled={busy}
                    onClick={() => handleTogglePlaylist(playlist)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-950/60 px-3.5 py-2.5 text-left transition hover:border-violet-500/40 hover:bg-zinc-800/70 disabled:opacity-60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {playlist.name}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {playlist.videos?.length || 0} video
                        {(playlist.videos?.length || 0) === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                        checked
                          ? 'border-violet-500 bg-gradient-to-br from-violet-600 to-blue-600 text-white'
                          : 'border-white/25 bg-transparent'
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : checked ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : null}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {showCreate ? (
            <form
              onSubmit={handleCreateSubmit}
              className="space-y-3 rounded-xl border border-white/10 bg-zinc-950/70 p-3.5"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.playlistName.max}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Favorites"
                  className="h-9 w-full rounded-lg border border-white/10 bg-zinc-900 px-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Description <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.playlistDescription.max}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description..."
                  className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-violet-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  loading={createMutation.isPending}
                >
                  <ListPlus className="h-4 w-4" />
                  Create &amp; Save
                </Button>
              </div>
            </form>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setShowCreate(true)}
            >
              <Plus className="h-4 w-4" />
              Create new playlist
            </Button>
          )}
        </div>
      )}
    </Modal>
  )
}
