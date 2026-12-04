import { useContext } from 'react'
import { LikedVideosContext } from '../context/contexts'

export function useLikedVideos() {
  const ctx = useContext(LikedVideosContext)
  if (!ctx) {
    throw new Error('useLikedVideos must be used within a LikedVideosProvider')
  }
  return ctx
}
