import { motion } from 'framer-motion'
import { formatBytes } from '../../utils/format'

export function UploadProgressBar({ progress = 0, loaded = 0, total = 0 }) {
  const clamped = Math.min(100, Math.max(0, Math.round(progress)))

  return (
    <div className="rounded-xl border border-violet-500/30 bg-zinc-950/80 p-4">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium text-violet-200">
          {clamped < 100
            ? 'Uploading video to server...'
            : 'Processing on Cloudinary...'}
        </span>
        <span className="font-semibold text-white">{clamped}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.15 }}
        />
      </div>
      {total > 0 && (
        <p className="mt-2 text-[11px] text-zinc-400">
          {formatBytes(loaded)} of {formatBytes(total)}
        </p>
      )}
    </div>
  )
}
