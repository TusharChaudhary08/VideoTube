import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { ToastContext } from './contexts'

let toastCounter = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = ++toastCounter
      setToasts((prev) => [...prev.slice(-4), { id, message, type }])
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id)
        }, duration)
      }
      return id
    },
    [removeToast]
  )

  const value = useMemo(
    () => ({
      toast: addToast,
      success: (msg, duration) => addToast(msg, 'success', duration),
      error: (msg, duration) => addToast(msg, 'error', duration),
      info: (msg, duration) => addToast(msg, 'info', duration),
    }),
    [addToast]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pl-4"
      >
        <AnimatePresence>
          {toasts.map((item) => {
            const styles =
              item.type === 'success'
                ? 'border-emerald-500/30 bg-zinc-900/95 text-emerald-100'
                : item.type === 'error'
                  ? 'border-rose-500/35 bg-zinc-900/95 text-rose-100'
                  : 'border-violet-500/30 bg-zinc-900/95 text-zinc-100'

            const Icon =
              item.type === 'success'
                ? CheckCircle2
                : item.type === 'error'
                  ? AlertCircle
                  : Info

            const iconColor =
              item.type === 'success'
                ? 'text-emerald-400'
                : item.type === 'error'
                  ? 'text-rose-400'
                  : 'text-violet-400'

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${styles}`}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
                <p className="flex-1 text-sm font-medium leading-snug">
                  {item.message}
                </p>
                <button
                  type="button"
                  onClick={() => removeToast(item.id)}
                  className="rounded-lg p-0.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
