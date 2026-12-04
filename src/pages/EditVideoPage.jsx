import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  ArrowLeft,
  Globe,
  ImagePlus,
  Lock,
  Save,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  deleteVideo,
  getApiErrorMessage,
  getVideoById,
  togglePublishStatus,
  updateVideo,
} from '../api'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Skeleton'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { formatCount, formatDuration } from '../utils/format'
import {
  LIMITS,
  validateImageFile,
  validateVideoDescription,
  validateVideoTitle,
} from '../utils/validation'

function EditVideoForm({ video, totalLikes, totalComment }) {
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [title, setTitle] = useState(video.title || '')
  const [description, setDescription] = useState(video.description || '')
  const [thumbnailFile, setThumbnailFile] = useState(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    return () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview)
    }
  }, [thumbnailPreview])

  const handleThumbChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImageFile(file, 'Thumbnail', false)
    if (err) {
      toast.error(err)
      e.target.value = ''
      return
    }
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview)
    setThumbnailFile(file)
    setThumbnailPreview(URL.createObjectURL(file))
  }

  const updateMutation = useMutation({
    mutationFn: (payload) => updateVideo(video._id, payload),
    onSuccess: () => {
      toast.success('Video updated successfully')
      setThumbnailFile(null)
      queryClient.invalidateQueries({ queryKey: ['video', 'edit', video._id] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update video'))
    },
  })

  const toggleMutation = useMutation({
    mutationFn: () => togglePublishStatus(video._id),
    onSuccess: (res) => {
      const nextPublished = res?.data?.isPublished
      toast.success(nextPublished ? 'Video published' : 'Moved to drafts')
      queryClient.invalidateQueries({ queryKey: ['video', 'edit', video._id] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to change publish status'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteVideo(video._id),
    onSuccess: () => {
      toast.success('Video deleted')
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['videos'] })
      navigate('/studio', { replace: true })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete video'))
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmedTitle = title.trim()
    const trimmedDesc = description.trim()
    const titleChanged = trimmedTitle !== (video.title || '')
    const descChanged = trimmedDesc !== (video.description || '')

    if (!titleChanged && !descChanged && !thumbnailFile) {
      toast.error('Please change at least one field before saving.')
      return
    }

    if (titleChanged) {
      const err = validateVideoTitle(trimmedTitle)
      if (err) {
        toast.error(err)
        return
      }
    }

    if (descChanged) {
      const err = validateVideoDescription(trimmedDesc)
      if (err) {
        toast.error(err)
        return
      }
    }

    if (thumbnailFile) {
      const formData = new FormData()
      if (titleChanged) formData.append('title', trimmedTitle)
      if (descChanged) formData.append('description', trimmedDesc)
      formData.append('thumbnail', thumbnailFile)
      updateMutation.mutate(formData)
    } else {
      const body = {}
      if (titleChanged) body.title = trimmedTitle
      if (descChanged) body.description = trimmedDesc
      updateMutation.mutate(body)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              video.isPublished
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            {video.isPublished ? (
              <Globe className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            {video.isPublished ? 'Published' : 'Draft'}
          </span>
          <span>Duration: {formatDuration(video.duration)}</span>
          <span>•</span>
          <span>{formatCount(video.views)} views</span>
          <span>•</span>
          <span>{formatCount(totalLikes)} likes</span>
          <span>•</span>
          <span>{formatCount(totalComment)} comments</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={toggleMutation.isPending}
            onClick={() => toggleMutation.mutate()}
          >
            {video.isPublished ? 'Unpublish (Draft)' : 'Publish Now'}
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
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-white/10 bg-zinc-900/60 p-6"
      >
        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Thumbnail
          </label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black sm:w-64">
              <img
                src={thumbnailPreview || video.thumbnail?.url}
                alt={video.title}
                className="h-full w-full object-cover"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-zinc-800/70 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-700/80">
              <ImagePlus className="h-4 w-4 text-violet-400" />
              <span>Change Thumbnail</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleThumbChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="edit-title"
              className="text-xs font-medium text-zinc-300"
            >
              Title
            </label>
            <span className="text-xs text-zinc-500">
              {title.length}/{LIMITS.videoTitle.max}
            </span>
          </div>
          <input
            id="edit-title"
            type="text"
            maxLength={LIMITS.videoTitle.max}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="edit-desc"
              className="text-xs font-medium text-zinc-300"
            >
              Description
            </label>
            <span className="text-xs text-zinc-500">
              {description.length}/{LIMITS.videoDescription.max}
            </span>
          </div>
          <textarea
            id="edit-desc"
            rows={5}
            maxLength={LIMITS.videoDescription.max}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-3 text-sm text-white outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
          />
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/studio">
            <Button variant="secondary">Back</Button>
          </Link>
          <Button type="submit" loading={updateMutation.isPending}>
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
        title="Delete video"
        description={`Permanently delete "${video.title}"? This action cannot be undone.`}
        confirmText="Delete Video"
      />
    </div>
  )
}

export function EditVideoPage() {
  const { videoId } = useParams()
  useDocumentTitle('Edit Video — VideoTube')

  // Owner-only GET /videos/:videoId (includes drafts, does not count a view)
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['video', 'edit', videoId],
    queryFn: () => getVideoById(videoId),
    enabled: Boolean(videoId),
    retry: false,
  })

  const video = data?.data?.fetchedVideo
  const totalLikes = data?.data?.totalLikes ?? 0
  const totalComment = data?.data?.totalComment ?? 0

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/studio">
          <Button variant="ghost" size="icon" aria-label="Back to studio">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Edit Video</h1>
          <p className="text-sm text-zinc-400">
            Update details, thumbnail, or visibility.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      ) : isError || !video ? (
        <EmptyState
          icon={AlertTriangle}
          title="Cannot edit video"
          description={getApiErrorMessage(
            error,
            'Video not found or you are not the owner.'
          )}
          action={
            <Link to="/studio">
              <Button variant="secondary">Back to Studio</Button>
            </Link>
          }
        />
      ) : (
        <EditVideoForm
          key={video._id + video.updatedAt}
          video={video}
          totalLikes={totalLikes}
          totalComment={totalComment}
        />
      )}
    </div>
  )
}
