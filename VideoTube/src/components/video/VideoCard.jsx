import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { formatCount, formatDuration, formatRelativeTime } from '../../utils/format'
import { Avatar } from '../ui/Avatar'

export function VideoCard({ video, badge = null, index = 0 }) {
  const owner = typeof video?.owner === 'object' ? video.owner : null
  const channelUsername = owner?.username

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.24) }}
      className="group flex flex-col rounded-2xl border border-white/5 bg-zinc-900/45 p-2.5 transition-all duration-200 hover:border-violet-500/35 hover:bg-zinc-900/80 hover:shadow-xl hover:shadow-violet-950/20"
    >
      <Link
        to={`/watch/${video._id}`}
        className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-950"
      >
        {video.thumbnail?.url ? (
          <img
            src={video.thumbnail.url}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-xs text-zinc-500">
            No thumbnail
          </div>
        )}
        <span className="absolute right-2 bottom-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur-sm">
          {formatDuration(video.duration)}
        </span>
        {badge}
      </Link>

      <div className="mt-3 flex gap-3 px-1 pb-1">
        {channelUsername ? (
          <Link to={`/c/${channelUsername}`} className="shrink-0">
            <Avatar
              src={owner?.avatar?.url}
              name={owner?.fullname || channelUsername}
              size="md"
              className="transition hover:ring-2 hover:ring-violet-500/60"
            />
          </Link>
        ) : (
          <Avatar
            src={owner?.avatar?.url}
            name={owner?.fullname || 'Creator'}
            size="md"
          />
        )}

        <div className="min-w-0 flex-1">
          <Link to={`/watch/${video._id}`}>
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100 transition group-hover:text-violet-300">
              {video.title}
            </h3>
          </Link>

          {channelUsername && (
            <Link
              to={`/c/${channelUsername}`}
              className="mt-1 block truncate text-xs text-zinc-400 transition hover:text-zinc-200"
            >
              {owner?.fullname || `@${channelUsername}`}
            </Link>
          )}

          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
            <span>{formatCount(video.views)} views</span>
            {video.createdAt && (
              <>
                <span>•</span>
                <span>{formatRelativeTime(video.createdAt)}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </motion.article>
  )
}
