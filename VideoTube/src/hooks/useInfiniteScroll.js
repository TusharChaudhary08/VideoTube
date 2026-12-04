import { useEffect, useRef } from 'react'

export function useInfiniteScroll({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  enabled = true,
}) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    if (!enabled || !hasNextPage || isFetchingNextPage) return
    const node = sentinelRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { rootMargin: '250px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, hasNextPage, isFetchingNextPage, fetchNextPage])

  return sentinelRef
}
