export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024 // 100 MB

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime', // MOV
]

export const LIMITS = {
  username: { min: 3, max: 30, pattern: /^[a-z0-9_]+$/ },
  fullname: { min: 1, max: 50 },
  email: { max: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { min: 8, max: 72 },
  videoTitle: { min: 1, max: 100 },
  videoDescription: { min: 1, max: 5000 },
  searchQuery: { max: 100 },
  commentContent: { min: 1, max: 1000 },
  playlistName: { min: 1, max: 100 },
  playlistDescription: { min: 1, max: 500 },
}

export function validateUsername(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Username is required.'
  if (trimmed.length < LIMITS.username.min || trimmed.length > LIMITS.username.max) {
    return `Username must be ${LIMITS.username.min}–${LIMITS.username.max} characters.`
  }
  if (!LIMITS.username.pattern.test(trimmed)) {
    return 'Username may only contain lowercase letters, numbers, and underscores.'
  }
  return null
}

export function validateFullname(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Full name is required.'
  if (trimmed.length > LIMITS.fullname.max) {
    return `Full name must be at most ${LIMITS.fullname.max} characters.`
  }
  return null
}

export function validateEmail(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Email is required.'
  if (trimmed.length > LIMITS.email.max) {
    return `Email must be at most ${LIMITS.email.max} characters.`
  }
  if (!LIMITS.email.pattern.test(trimmed)) {
    return 'Enter a valid email address (e.g. name@site.com).'
  }
  return null
}

export function validatePassword(value, label = 'Password') {
  const str = String(value ?? '')
  if (!str.trim()) return `${label} is required.`
  if (str.length < LIMITS.password.min || str.length > LIMITS.password.max) {
    return `${label} must be ${LIMITS.password.min}–${LIMITS.password.max} characters.`
  }
  return null
}

export function validateVideoTitle(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Title is required.'
  if (trimmed.length > LIMITS.videoTitle.max) {
    return `Title must be at most ${LIMITS.videoTitle.max} characters.`
  }
  return null
}

export function validateVideoDescription(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Description is required.'
  if (trimmed.length > LIMITS.videoDescription.max) {
    return `Description must be at most ${LIMITS.videoDescription.max} characters.`
  }
  return null
}

export function validateCommentContent(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Comment cannot be empty.'
  if (trimmed.length > LIMITS.commentContent.max) {
    return `Comment must be at most ${LIMITS.commentContent.max} characters.`
  }
  return null
}

export function validatePlaylistName(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Playlist name is required.'
  if (trimmed.length > LIMITS.playlistName.max) {
    return `Playlist name must be at most ${LIMITS.playlistName.max} characters.`
  }
  return null
}

export function validatePlaylistDescription(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return 'Playlist description is required.'
  if (trimmed.length > LIMITS.playlistDescription.max) {
    return `Playlist description must be at most ${LIMITS.playlistDescription.max} characters.`
  }
  return null
}

export function validateImageFile(file, label = 'Image', required = true) {
  if (!file) {
    return required ? `${label} is required.` : null
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `${label} must be JPEG, PNG, WebP, or GIF.`
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `${label} must be 100 MB or smaller.`
  }
  return null
}

export function validateVideoFile(file, required = true) {
  if (!file) {
    return required ? 'Video file is required.' : null
  }
  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    return 'Video must be MP4, WebM, or MOV.'
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Video file must be 100 MB or smaller.'
  }
  return null
}
