import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * Resets page scroll position to top on client-side route navigations (PUSH/REPLACE)
 * without disturbing independent modal/sheet scroll containers or Back/Forward (POP) restoration.
 */
export function ScrollToTop() {
  const { pathname, search, hash, key } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType === 'POP' || hash) return

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0

    const mainEl = document.querySelector('main')
    if (mainEl && mainEl.scrollTop > 0) {
      mainEl.scrollTop = 0
    }
  }, [pathname, search, hash, key, navigationType])

  return null
}
