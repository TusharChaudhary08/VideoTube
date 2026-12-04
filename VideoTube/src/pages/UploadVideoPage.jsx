import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Film, ImagePlus, Upload, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiErrorMessage, publishVideo } from '../api'
import { Button } from '../components/ui/Button'
import { UploadProgressBar } from '../components/video/UploadProgressBar'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { formatBytes } from '../utils/format'
import {
  LIMITS,
  validateImageFile,
  validateVideoDescription,
  validateVideoFile,
  validateVideoTitle,
} from '../utils/validation'

export function UploadVideoPage() {
  useDocumentTitle('Upload Video — VideoTube')
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [videoFile, setVideoFile] = useState(null)
  const [videoPreview, setVideoPreview] = useState('')
  const [thumbnailFile, setThumbnailFile] = useState(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')

  const [uploading, setUploading] = useState(false)
  const [progressInfo, setProgressInfo] = useState({
    percent: 0,
    loaded: 0,
    total: 0,
  })

  useEffect(() => {
    return () => {
      if (videoPreview) URL.revokeObjectURL(videoPreview)
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview)
    }
  }, [videoPreview, thumbnailPreview])

  const handleVideoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateVideoFile(file, true)
    if (err) {
      toast.error(err)
      e.target.value = ''
      return
    }
    if (videoPreview) URL.revokeObjectURL(videoPreview)
    setVideoFile(file)
    setVideoPreview(URL.createObjectURL(file))
  }

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImageFile(file, 'Thumbnail', true)
    if (err) {
      toast.error(err)
      e.target.value = ''
      return
    }
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview)
    setThumbnailFile(file)
    setThumbnailPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()

    const err =
      validateVideoTitle(trimmedTitle) ||
      validateVideoDescription(trimmedDescription) ||
      validateVideoFile(videoFile, true) ||
      validateImageFile(thumbnailFile, 'Thumbnail', true)

    if (err) {
      toast.error(err)
      return
    }

    const formData = new FormData()
    formData.append('title', trimmedTitle)
    formData.append('description', trimmedDescription)
    formData.append('videoFile', videoFile)
    formData.append('thumbnail', thumbnailFile)

    setUploading(true)
    setProgressInfo({ percent: 0, loaded: 0, total: videoFile.size })

    try {
      const res = await publishVideo(formData, (event) => {
        const total = event.total || videoFile.size
        const loaded = event.loaded || 0
        const percent = total > 0 ? Math.round((loaded / total) * 100) : 0
        setProgressInfo({ percent, loaded, total })
      })

      toast.success('Video uploaded and published!')
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['videos'] })

      const createdId = res?.data?._id
      navigate(createdId ? `/watch/${createdId}` : '/studio', {
        replace: true,
      })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to upload video'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/studio">
          <Button variant="ghost" size="icon" aria-label="Back to studio">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Upload Video</h1>
          <p className="text-sm text-zinc-400">
            Publish a new video (MP4, WebM, MOV up to 100 MB).
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-white/10 bg-zinc-900/60 p-6"
      >
        {/* File pickers */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Video File */}
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Video File <span className="text-rose-400">*</span>
            </label>
            {videoPreview ? (
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black">
                <video
                  src={videoPreview}
                  controls
                  className="aspect-video w-full"
                />
                <div className="flex items-center justify-between bg-zinc-950/90 px-3 py-2 text-xs text-zinc-300">
                  <span className="truncate">{videoFile?.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500">
                      {formatBytes(videoFile?.size)}
                    </span>
                    {!uploading && (
                      <button
                        type="button"
                        onClick={() => {
                          URL.revokeObjectURL(videoPreview)
                          setVideoFile(null)
                          setVideoPreview('')
                        }}
                        className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <label className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-zinc-950/60 p-4 text-center transition hover:border-violet-500/50 hover:bg-white/[0.03]">
                <Film className="h-8 w-8 text-violet-400" />
                <p className="text-sm font-medium text-zinc-200">
                  Select video file
                </p>
                <p className="text-xs text-zinc-500">
                  MP4, WebM, or MOV • Max 100 MB
                </p>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleVideoChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Thumbnail */}
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Thumbnail <span className="text-rose-400">*</span>
            </label>
            {thumbnailPreview ? (
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black">
                <img
                  src={thumbnailPreview}
                  alt="Thumbnail preview"
                  className="aspect-video w-full object-cover"
                />
                <div className="flex items-center justify-between bg-zinc-950/90 px-3 py-2 text-xs text-zinc-300">
                  <span className="truncate">{thumbnailFile?.name}</span>
                  {!uploading && (
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(thumbnailPreview)
                        setThumbnailFile(null)
                        setThumbnailPreview('')
                      }}
                      className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <label className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-zinc-950/60 p-4 text-center transition hover:border-blue-500/50 hover:bg-white/[0.03]">
                <ImagePlus className="h-8 w-8 text-blue-400" />
                <p className="text-sm font-medium text-zinc-200">
                  Select thumbnail
                </p>
                <p className="text-xs text-zinc-500">
                  JPEG, PNG, WebP, GIF • Max 100 MB
                </p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleThumbnailChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="upload-title"
              className="text-xs font-medium text-zinc-300"
            >
              Title <span className="text-rose-400">*</span>
            </label>
            <span className="text-xs text-zinc-500">
              {title.length}/{LIMITS.videoTitle.max}
            </span>
          </div>
          <input
            id="upload-title"
            type="text"
            maxLength={LIMITS.videoTitle.max}
            disabled={uploading}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your video a compelling title"
            className="h-11 w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
          />
        </div>

        {/* Description */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="upload-desc"
              className="text-xs font-medium text-zinc-300"
            >
              Description <span className="text-rose-400">*</span>
            </label>
            <span className="text-xs text-zinc-500">
              {description.length}/{LIMITS.videoDescription.max}
            </span>
          </div>
          <textarea
            id="upload-desc"
            rows={5}
            maxLength={LIMITS.videoDescription.max}
            disabled={uploading}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your video..."
            className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
          />
        </div>

        {uploading && (
          <UploadProgressBar
            progress={progressInfo.percent}
            loaded={progressInfo.loaded}
            total={progressInfo.total}
          />
        )}

        <div className="flex justify-end gap-3">
          <Link to="/studio">
            <Button variant="secondary" disabled={uploading}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" loading={uploading}>
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Publish Video'}
          </Button>
        </div>
      </form>
    </div>
  )
}
